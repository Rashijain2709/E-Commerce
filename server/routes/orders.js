const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const { Product, Order, User } = require('../models');
const { sizes, freeSize, promos, payments, states, maxQuantity, maxAddresses } = require('../config');
const { HttpError, wrap, requireUser } = require('../http');
const { cancelOrder } = require('../stock');

/** Checks cart lines from the browser and joins repeated ones. Only the ids are trusted, never a price. */
const readLines = (input) => {
  if (!Array.isArray(input) || input.length > 50) throw new HttpError(400, 'This cart is not valid');
  const lines = new Map();
  for (const line of input) {
    const { product, size, quantity } = line ?? {};
    if (!Number.isInteger(product) || ![...sizes, freeSize].includes(size) || !Number.isInteger(quantity) || quantity < 1) {
      throw new HttpError(400, 'This cart is not valid');
    }
    const key = `${product}-${size}`;
    const total = Math.min((lines.get(key)?.quantity ?? 0) + quantity, maxQuantity);
    lines.set(key, { product, size, quantity: total });
  }
  return [...lines.values()];
};

/** Adds current names, prices and stock to cart lines, and works out the totals. */
const priceCart = async (lines, promo) => {
  const products = await Product.find({ active: true }).where('number').in(lines.map((l) => l.product));
  const byNumber = new Map(products.map((p) => [p.number, p]));
  const items = lines.filter((l) => byNumber.get(l.product)?.sizes.includes(l.size)).map((l) => {
    const { name, image, price, stock } = byNumber.get(l.product);
    return { ...l, name, image, price, stock };
  });
  const code = typeof promo === 'string' ? promo.trim().toUpperCase() : '';
  const percent = Object.hasOwn(promos, code) ? promos[code] : 0;
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const discount = Math.round((subtotal * percent) / 10000) * 100; // whole rupees
  return { items, subtotal, discount, total: subtotal - discount, promo: percent ? code : undefined, removed: lines.length - items.length };
};

// Works without an account, so guests see real prices too.
router.post('/cart/price', wrap(async (req, res) => {
  const priced = await priceCart(readLines(req.body.items), req.body.promo);
  if (req.body.promo && !priced.promo) priced.promoError = 'This promo code is not valid';
  res.json(priced);
}));

router.get('/cart', requireUser, (req, res) => res.json(req.user.cart));

router.put('/cart', requireUser, wrap(async (req, res) => {
  const cart = readLines(req.body.items);
  await User.updateOne({ _id: req.user._id }, { cart });
  res.json(cart);
}));

const readAddress = (input) => {
  const address = {};
  for (const [field, label, max] of [['name', 'name', 60], ['phone', 'phone number', 20], ['line', 'address', 200], ['city', 'city', 60], ['state', 'state', 60], ['pin', 'PIN code', 7]]) {
    const value = input?.[field];
    if (typeof value !== 'string' || !value.trim() || value.length > max) throw new HttpError(400, `Please enter your ${label}`);
    address[field] = value.trim();
  }
  const phone = address.phone.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');
  if (!/^[6-9]\d{9}$/.test(phone)) throw new HttpError(400, 'Please enter a 10-digit Indian mobile number');
  address.phone = `+91 ${phone}`;
  address.pin = address.pin.replace(/\s/g, '');
  if (!/^[1-9]\d{5}$/.test(address.pin)) throw new HttpError(400, 'Please enter a 6-digit PIN code');
  if (!states.includes(address.state)) throw new HttpError(400, 'Please choose your state');
  return address;
};

router.get('/wishlist', requireUser, (req, res) => res.json(req.user.wishlist));

router.put('/wishlist', requireUser, wrap(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length > 200 || !items.every((n) => Number.isInteger(n) && n > 0)) throw new HttpError(400, 'This wishlist is not valid');
  const wishlist = [...new Set(items)];
  await User.updateOne({ _id: req.user._id }, { wishlist });
  res.json(wishlist);
}));

router.get('/addresses', requireUser, (req, res) => res.json(req.user.addresses));

router.put('/addresses', requireUser, wrap(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items)) throw new HttpError(400, 'These addresses are not valid');
  if (items.length > maxAddresses) throw new HttpError(400, `You can save up to ${maxAddresses} addresses`);
  const addresses = items.map(readAddress);
  await User.updateOne({ _id: req.user._id }, { addresses });
  res.json(addresses);
}));

router.post('/orders', requireUser, wrap(async (req, res) => {
  const { user } = req;
  if (user.role === 'admin') throw new HttpError(403, 'Please use a customer account to place orders');
  const { checkoutId, payment } = req.body;
  if (typeof checkoutId !== 'string' || !/^[\w-]{8,64}$/.test(checkoutId)) throw new HttpError(400, 'This checkout is not valid');
  if (!payments.includes(payment)) throw new HttpError(400, 'Please choose how to pay');
  const address = readAddress(req.body.address);
  const repeat = await Order.findOne({ user: user._id, checkoutId });
  if (repeat) return res.json(repeat); // a double click or a retry

  const priced = await priceCart(readLines(req.body.items), req.body.promo);
  if (!priced.items.length) throw new HttpError(400, 'Your cart is empty');
  if (priced.removed) throw new HttpError(409, 'Something in your cart is no longer sold. Please check your cart.');
  if (req.body.expectedTotal !== priced.total) throw new HttpError(409, 'A price has changed. Please check your cart.');

  // Take the stock first, one product at a time, and give it back if anything fails.
  const needed = new Map();
  for (const i of priced.items) needed.set(i.product, (needed.get(i.product) ?? 0) + i.quantity);
  const taken = [];
  const giveBack = () => Promise.all(taken.map(([number, n]) => Product.updateOne({ number }, { $inc: { stock: n } })));
  try {
    for (const [number, n] of needed) {
      const { name, stock } = priced.items.find((i) => i.product === number);
      // Demo orders check the stock but leave it alone.
      const ok = user.isDemo ? stock >= n : await Product.findOneAndUpdate({ number }, { $inc: { stock: -n } }).where('stock').gte(n);
      if (!ok) throw new HttpError(409, `Not enough stock for "${name}". Please lower the quantity.`);
      if (!user.isDemo) taken.push([number, n]);
    }
    const order = await Order.create({
      user: user._id, checkoutId, address, payment, isDemo: user.isDemo, expiresAt: user.expiresAt,
      items: priced.items, subtotal: priced.subtotal, discount: priced.discount, total: priced.total, promo: priced.promo,
    });
    const known = user.addresses.some((a) => Object.keys(address).every((key) => a[key] === address[key]));
    const addresses = req.body.saveAddress === true && !known ? [address, ...user.addresses].slice(0, maxAddresses) : user.addresses;
    await User.updateOne({ _id: user._id }, { cart: [], addresses });
    res.status(201).json(order);
  } catch (err) {
    await giveBack();
    if (err.code === 11000) return res.json(await Order.findOne({ user: user._id, checkoutId }));
    throw err;
  }
}));

router.get('/orders', requireUser, wrap(async (req, res) => {
  res.json(await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(100));
}));

const ownOrder = async (req) => {
  const order = isValidObjectId(req.params.id) && await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) throw new HttpError(404, 'We could not find this order');
  return order;
};

router.get('/orders/:id', requireUser, wrap(async (req, res) => res.json(await ownOrder(req))));

router.post('/orders/:id/cancel', requireUser, wrap(async (req, res) => res.json(await cancelOrder(await ownOrder(req)))));

module.exports = router;

const router = require('express').Router();
const { isValidObjectId } = require('mongoose');
const { NOT_DEMO, Product, Order, User } = require('../models');
const { HttpError, wrap, requireAdmin } = require('../http');
const { cancelOrder } = require('../stock');

router.use(requireAdmin);

router.get('/summary', wrap(async (_req, res) => {
  const [stats] = await Order.aggregate([
    { $match: { ...NOT_DEMO, status: { $ne: 'cancelled' } } },
    { $group: { _id: null, sales: { $sum: '$total' }, orders: { $sum: 1 } } },
  ]);
  const [products, lowStock, customers] = await Promise.all([
    Product.countDocuments({ active: true }),
    Product.countDocuments({ active: true }).where('stock').lte(5),
    User.countDocuments({ role: 'customer', ...NOT_DEMO }),
  ]);
  res.json({ sales: stats?.sales ?? 0, orders: stats?.orders ?? 0, products, lowStock, customers });
}));

router.get('/products', wrap(async (_req, res) => res.json(await Product.find().sort({ number: 1 }))));

const FIELDS = ['name', 'description', 'category', 'image', 'price', 'oldPrice', 'stock', 'sizes', 'popular', 'active'];
const pickFields = (body) => Object.fromEntries(FIELDS.filter((f) => Object.hasOwn(body, f)).map((f) => [f, body[f]]));

router.post('/products', wrap(async (req, res) => {
  const last = await Product.findOne().sort({ number: -1 });
  res.status(201).json(await Product.create({ ...pickFields(req.body), number: (last?.number ?? 0) + 1 }));
}));

router.patch('/products/:number', wrap(async (req, res) => {
  const product = await Product.findOneAndUpdate(
    { number: Number(req.params.number) || 0 }, { $set: pickFields(req.body) }, { returnDocument: 'after', runValidators: true });
  if (!product) throw new HttpError(404, 'We could not find this product');
  res.json(product);
}));

router.get('/orders', wrap(async (_req, res) => {
  res.json(await Order.find(NOT_DEMO).sort({ createdAt: -1 }).limit(200));
}));

const BEFORE = { shipped: 'placed', delivered: 'shipped' }; // an order moves one step at a time

router.patch('/orders/:id', wrap(async (req, res) => {
  const order = isValidObjectId(req.params.id) && await Order.findById(req.params.id);
  if (!order) throw new HttpError(404, 'We could not find this order');
  const { status } = req.body;
  if (status === 'cancelled') return res.json(await cancelOrder(order));
  if (typeof status !== 'string' || !Object.hasOwn(BEFORE, status)) throw new HttpError(400, 'This status is not valid');
  const updated = await Order.findOneAndUpdate({ _id: order._id, status: BEFORE[status] }, { status }, { returnDocument: 'after' });
  if (!updated) throw new HttpError(409, `An order must be ${BEFORE[status]} before it can be ${status}`);
  res.json(updated);
}));

module.exports = router;

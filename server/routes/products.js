const router = require('express').Router();
const { Product, Review, Order } = require('../models');
const { categories } = require('../config');
const { HttpError, wrap, requireUser } = require('../http');

const SORTS = {
  newest: { createdAt: -1, number: 1 }, 'price-low': { price: 1, number: 1 },
  'price-high': { price: -1, number: 1 }, rating: { rating: -1, number: 1 }, default: { number: 1 },
};
const HIDDEN = '-_id -__v -createdAt -updatedAt -active';
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const findProduct = async (number) => {
  const product = /^\d{1,9}$/.test(number) && await Product.findOne({ number: Number(number), active: true }).select(HIDDEN);
  if (!product) throw new HttpError(404, 'We could not find this product');
  return product;
};

router.get('/', wrap(async (req, res) => {
  const { category, search, sort } = req.query;
  const maxPrice = Number(req.query.max); // rupees
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 48);
  const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 1000);
  const query = Product.find({ active: true });
  if (categories.includes(category)) query.where('category', category);
  if (maxPrice > 0) query.where('price').lte(maxPrice * 100);
  if (typeof search === 'string' && search.trim()) {
    // Every word has to appear in the name, in any order.
    for (const word of search.trim().slice(0, 60).split(/\s+/)) query.and([{ name: new RegExp(escapeRegex(word), 'i') }]);
  }
  const [items, total] = await Promise.all([
    query.clone().select(HIDDEN).sort(Object.hasOwn(SORTS, sort) ? SORTS[sort] : SORTS.default).skip((page - 1) * limit).limit(limit),
    query.clone().countDocuments(),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
}));

router.get('/featured', wrap(async (_req, res) => {
  const [popular, latest] = await Promise.all([
    Product.find({ active: true, popular: true }).select(HIDDEN).sort({ number: 1 }).limit(4),
    Product.find({ active: true, popular: false }).select(HIDDEN).sort(SORTS.newest).limit(8),
  ]);
  res.json({ popular, latest });
}));

router.get('/:number', wrap(async (req, res) => {
  const product = await findProduct(req.params.number);
  const related = await Product.find({ active: true, category: product.category })
    .where('number').ne(product.number).select(HIDDEN).sort({ rating: -1, number: 1 }).limit(4);
  res.json({ product, related });
}));

router.get('/:number/reviews', wrap(async (req, res) => {
  const { number } = await findProduct(req.params.number);
  res.json(await Review.find({ product: number }).select('name rating text createdAt').sort({ createdAt: -1 }).limit(50));
}));

router.post('/:number/reviews', requireUser, wrap(async (req, res) => {
  const { number } = await findProduct(req.params.number);
  if (req.user.isDemo) throw new HttpError(403, 'Demo accounts cannot write reviews');
  const { rating, text } = req.body;
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new HttpError(400, 'Please choose 1 to 5 stars');
  if (typeof text !== 'string' || !text.trim()) throw new HttpError(400, 'Please write a few words');
  const bought = await Order.exists({ user: req.user._id, status: 'delivered', 'items.product': number });
  if (!bought) throw new HttpError(403, 'You can review a product after it has been delivered to you');
  await Review.findOneAndUpdate(
    { product: number, user: req.user._id }, { rating, text, name: req.user.name }, { upsert: true, runValidators: true });
  const [stats] = await Review.aggregate([{ $match: { product: number } }, { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } }]);
  await Product.updateOne({ number }, { rating: Math.round(stats.average * 10) / 10, reviewCount: stats.count });
  res.status(201).json({ message: 'Thank you for your review' });
}));

module.exports = router;

const router = require('express').Router();
const { Product, Review, Order } = require('../models');
const { HttpError, wrap, requireUser } = require('../http');
const { search, suggest, typesOf } = require('../search');

const NEWEST = { createdAt: -1, number: 1 };
const SORTS = {
  newest: (a, b) => b.createdAt - a.createdAt, 'price-low': (a, b) => a.price - b.price,
  'price-high': (a, b) => b.price - a.price, rating: (a, b) => b.rating - a.rating,
};
const HIDDEN = '-_id -__v -createdAt -updatedAt -active';

const findProduct = async (number) => {
  const product = /^\d{1,9}$/.test(number) && await Product.findOne({ number: Number(number), active: true }).select(HIDDEN);
  if (!product) throw new HttpError(404, 'We could not find this product');
  return product;
};

const text = (value, max = 60) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/** Filters set by hand in the address. An empty one ("color=") means the shopper cleared it. */
const readFilters = (query) => {
  const chosen = {};
  for (const name of ['category', 'type', 'color']) {
    if (typeof query[name] === 'string') chosen[name] = query[name].split(',').filter(Boolean).slice(0, 20);
  }
  for (const name of ['min', 'max', 'discount']) {
    if (typeof query[name] === 'string') chosen[name] = Number(query[name]) > 0 ? Number(query[name]) : undefined;
  }
  return chosen;
};

// The whole catalogue is read and filtered here. That is quick for a few thousand products; a bigger shop needs a search index.
const catalogue = () => Product.find({ active: true }).select('-_id -__v -updatedAt -active').sort({ number: 1 }).lean();
const toPublic = ({ createdAt, ...product }) => product;

router.get('/', wrap(async (req, res) => {
  const limit = Math.min(Math.max(Number.parseInt(req.query.limit, 10) || 12, 1), 48);
  const page = Math.min(Math.max(Number.parseInt(req.query.page, 10) || 1, 1), 1000);
  const { hits, applied, ...found } = search(await catalogue(), text(req.query.search), readFilters(req.query));
  const sort = typeof req.query.sort === 'string' ? req.query.sort : applied.sort;
  if (Object.hasOwn(SORTS, sort)) hits.sort(SORTS[sort]);
  res.json({ ...found, applied: { ...applied, sort }, items: hits.slice((page - 1) * limit, page * limit).map(toPublic), total: hits.length, page, pages: Math.ceil(hits.length / limit) });
}));

router.get('/suggest', wrap(async (req, res) => {
  const { searches, products } = suggest(await catalogue(), text(req.query.q));
  res.json({ searches, products: products.map(toPublic) });
}));

router.get('/featured', wrap(async (_req, res) => {
  const [popular, latest, all] = await Promise.all([
    Product.find({ active: true, popular: true }).select(HIDDEN).sort({ number: 1 }).limit(4),
    Product.find({ active: true, popular: false }).select(HIDDEN).sort(NEWEST).limit(8),
    catalogue(),
  ]);
  res.json({ popular, latest, types: typesOf(all) });
}));

/** The products on a wishlist, in the order asked for. */
router.get('/list', wrap(async (req, res) => {
  const numbers = text(req.query.numbers, 1200).split(',').map(Number).filter(Number.isInteger).slice(0, 200);
  const products = await Product.find({ active: true }).where('number').in(numbers).select(HIDDEN);
  res.json(numbers.map((n) => products.find((p) => p.number === n)).filter(Boolean));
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

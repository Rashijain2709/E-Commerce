const { Schema, model } = require('mongoose');
const { sizes, freeSize, categories, payments, maxQuantity } = require('./config');

// Prices are whole paise (₹1 = 100 paise), so totals never pick up rounding errors.
const paise = { type: Number, required: true, min: 0, validate: Number.isInteger };
// Demo data removes itself: MongoDB deletes a document once this time has passed.
const expiresAt = { type: Date, index: { expireAfterSeconds: 0 } };
const quantity = { type: Number, required: true, min: 1, max: maxQuantity, validate: Number.isInteger };
const size = { type: String, enum: [...sizes, freeSize], required: true };
const text = (max) => ({ type: String, required: true, trim: true, maxlength: max });
const address = { name: text(60), phone: text(20), line: text(200), city: text(60), state: text(60), pin: text(6) };

const User = model('User', new Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, select: false }, // a hash; demo accounts have none
  role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
  isDemo: { type: Boolean, default: false },
  cart: [{ _id: false, product: { type: Number, required: true }, size, quantity }],
  wishlist: [Number], // product numbers, newest first
  addresses: [{ _id: false, ...address }],
  expiresAt,
}, { timestamps: true }));

const Product = model('Product', new Schema({
  number: { type: Number, required: true, unique: true }, // the id in /product/12
  name: { type: String, required: true, trim: true, maxlength: 100 },
  description: { type: String, required: true, trim: true, maxlength: 1000 },
  category: { type: String, enum: categories, required: true, index: true },
  image: { type: String, required: true, match: /^(\/products\/|https:\/\/)/ },
  price: paise,
  oldPrice: { type: Number, min: 0, validate: (v) => v == null || Number.isInteger(v) },
  stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
  sizes: { type: [{ type: String, enum: [...sizes, freeSize] }], default: () => [...sizes], validate: (v) => v.length > 0 },
  popular: { type: Boolean, default: false },
  active: { type: Boolean, default: true },
  rating: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
}, { timestamps: true }));

const reviewSchema = new Schema({
  product: { type: Number, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
  text: { type: String, required: true, trim: true, maxlength: 1000 },
}, { timestamps: true });
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
const Review = model('Review', reviewSchema);

const orderSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  checkoutId: { type: String, required: true }, // the same checkout can't create two orders
  // Copied from the product, so an old order keeps the price that was paid.
  items: [{ _id: false, product: Number, name: String, image: String, price: paise, size, quantity }],
  address,
  payment: { type: String, enum: payments, required: true },
  subtotal: paise, discount: paise, total: paise,
  promo: String,
  status: { type: String, enum: ['placed', 'shipped', 'delivered', 'cancelled'], default: 'placed' },
  isDemo: { type: Boolean, default: false },
  isSample: { type: Boolean, default: false }, // made-up orders shown to the demo admin
  expiresAt,
}, { timestamps: true });
orderSchema.index({ user: 1, checkoutId: 1 }, { unique: true });
const Order = model('Order', orderSchema);

const Subscriber = model('Subscriber', new Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
}, { timestamps: true }));

// Remembers one-time changes to the data.
const Setting = model('Setting', new Schema({ _id: String }));

module.exports = { User, Product, Review, Order, Subscriber, Setting };

const express = require('express');
const connectDb = require('./db');
const { Subscriber } = require('./models');
const { HttpError, wrap, isEmail } = require('./http');

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1); // Vercel's proxy tells us the visitor's address
app.use(express.json({ limit: '50kb' }));
app.use((req, _res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) req.body = {};
  next();
});
app.use('/api', wrap(async (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  await connectDb();
  next();
}));

app.get('/api/health', wrap(async (_req, res) => res.json({ ok: true, left: await require('./cleanup').count(), deleted: require('./cleanup').deleted() })));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/admin', require('./routes/admin'));
app.post('/api/newsletter', wrap(async (req, res) => {
  if (!isEmail(req.body.email)) throw new HttpError(400, 'Please enter a complete email address');
  const email = req.body.email.trim().toLowerCase();
  await Subscriber.updateOne({ email }, { email }, { upsert: true });
  res.status(201).json({ message: 'Thank you for subscribing' });
}));
app.use('/api', require('./routes/orders'));
app.use('/api', (_req, _res, next) => next(new HttpError(404, 'Not found')));

// Express recognises an error handler by its four arguments.
app.use((err, _req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ message: err.message });
  if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') return res.status(400).json({ message: 'This request is not valid' });
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    const field = err.errors ? Object.keys(err.errors)[0] : err.path;
    return res.status(400).json({ message: `Please check this field: ${field}` });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'This already exists' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

module.exports = app;

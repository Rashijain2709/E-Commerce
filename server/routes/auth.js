const { randomUUID } = require('crypto');
const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const { User } = require('../models');
const { demoHours } = require('../config');
const { HttpError, wrap, signToken, requireUser, isEmail } = require('../http');

const limit = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-8', legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { message: 'Too many tries. Please wait 15 minutes.' },
});

const publicUser = ({ name, email, role, isDemo }) => ({ name, email, role, isDemo });
const session = (user) => ({ token: signToken(user), user: publicUser(user) });

router.post('/register', limit, wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof name !== 'string' || !name.trim()) throw new HttpError(400, 'Please enter your name');
  if (!isEmail(email)) throw new HttpError(400, 'Please enter a complete email address');
  // bcrypt only reads the first 72 bytes.
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Please choose a password with 8 to 72 characters');
  }
  if (await User.exists({ email: email.trim().toLowerCase() })) throw new HttpError(409, 'This email already has an account. Please log in.');
  const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json(session(user));
}));

router.post('/login', limit, wrap(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') throw new HttpError(400, 'Email and password are required');
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
  if (!user?.password || !(await bcrypt.compare(password, user.password))) throw new HttpError(401, 'Wrong email or password');
  res.json(session(user));
}));

/** Each demo shopper gets a private account that deletes itself; the demo admin is shared and read-only. */
router.post('/demo', limit, wrap(async (req, res) => {
  if (req.body.role === 'admin') {
    const admin = await User.findOne({ role: 'admin', isDemo: true });
    if (!admin) throw new HttpError(404, 'The demo is not set up');
    return res.json(session(admin));
  }
  const user = await User.create({
    name: 'Demo Shopper', email: `${randomUUID()}@demo.example`, isDemo: true,
    expiresAt: new Date(Date.now() + demoHours * 60 * 60 * 1000),
  });
  res.status(201).json(session(user));
}));

router.get('/me', requireUser, (req, res) => res.json(publicUser(req.user)));

module.exports = router;

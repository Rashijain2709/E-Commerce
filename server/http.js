const jwt = require('jsonwebtoken');
const config = require('./config');
const { User } = require('./models');

/** An error whose message is safe to show to the visitor. */
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

/** Sends errors from async handlers to the error handler (Express 4 doesn't do this itself). */
const wrap = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const signToken = (user) => jwt.sign({ id: String(user._id) }, config.jwtSecret(), { expiresIn: '7d' });

const requireUser = wrap(async (req, _res, next) => {
  const [type, token] = (req.headers.authorization ?? '').split(' ');
  if (type !== 'Bearer' || !token) throw new HttpError(401, 'Please log in');
  const secret = config.jwtSecret();
  let id;
  try { ({ id } = jwt.verify(token, secret, { algorithms: ['HS256'] })); } catch {
    throw new HttpError(401, 'Your session has ended. Please log in again.');
  }
  // Read from the database each time, so a removed account or a changed role counts at once.
  req.user = await User.findById(id);
  if (!req.user) throw new HttpError(401, 'Your session has ended. Please log in again.');
  next();
});

/** Admin pages. The demo admin can look at everything but change nothing. */
const requireAdmin = [requireUser, (req, _res, next) => {
  if (req.user.role !== 'admin') return next(new HttpError(403, 'Only the shop admin can do this'));
  if (req.user.isDemo && req.method !== 'GET') return next(new HttpError(403, 'The demo admin is read-only, so changes are not saved.'));
  next();
}];

const isEmail = (v) => typeof v === 'string' && v.length <= 120 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

module.exports = { HttpError, wrap, signToken, requireUser, requireAdmin, isEmail };

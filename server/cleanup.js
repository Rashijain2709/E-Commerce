const { User, Order } = require('./models');

// Exactly what the old demo setup stored: one admin without a password, and four made-up orders.
const ADMIN = { email: 'admin@demo.example', role: 'admin', isDemo: true };
const ORDERS = { isSample: true, checkoutId: { $in: [1, 2, 3, 4].map((n) => `sample-order-${n}`) } };

const count = async () => ({ demoAdmins: await User.countDocuments(ADMIN), sampleOrders: await Order.countDocuments(ORDERS) });
let deleted = null;
const cleanup = async () => {
  const [users, orders] = [await User.deleteMany(ADMIN), await Order.deleteMany(ORDERS)];
  deleted = { demoAdmins: users.deletedCount, sampleOrders: orders.deletedCount };
  console.log('Deleted', deleted);
};

module.exports = { count, cleanup, deleted: () => deleted };

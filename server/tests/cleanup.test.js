const { test } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

test('the cleanup deletes only the old demo admin and sample orders', async () => {
  const mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('cleanup'));
  const { User, Order } = require('../models');
  const { count, cleanup } = require('../cleanup');
  await User.collection.insertMany([{ email: 'admin@demo.example', role: 'admin', isDemo: true }, { email: 'me@test.example', role: 'admin', isDemo: false }, { email: 'c@test.example', role: 'customer' }]);
  await Order.collection.insertMany([...[1, 2, 3, 4].map((n) => ({ checkoutId: `sample-order-${n}`, isSample: true })), { checkoutId: 'real-one', isSample: false }, { checkoutId: 'real-two' }]);
  assert.deepEqual(await count(), { demoAdmins: 1, sampleOrders: 4 });
  await cleanup();
  assert.deepEqual(await count(), { demoAdmins: 0, sampleOrders: 0 });
  assert.deepEqual([(await User.find()).map((u) => u.email), (await Order.find()).map((o) => o.checkoutId)], [['me@test.example', 'c@test.example'], ['real-one', 'real-two']]);
  await mongoose.disconnect(); await mongo.stop();
});

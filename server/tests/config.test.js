const test = require('node:test');
const assert = require('node:assert/strict');
const config = require('../config');

test('the database password can be its own setting', () => {
  const { MONGO_URI, MONGO_PASSWORD } = process.env;
  process.env.MONGO_URI = 'mongodb+srv://shop:<password>@host/shop';
  process.env.MONGO_PASSWORD = ' p@ss/$& ';
  assert.equal(config.mongoUri(), 'mongodb+srv://shop:p%40ss%2F%24%26@host/shop');
  process.env.MONGO_PASSWORD = '';
  assert.throws(() => config.mongoUri(), /MONGO_PASSWORD/);
  process.env.MONGO_URI = 'mongodb://localhost/shop'; // a full link still works alone
  assert.equal(config.mongoUri(), 'mongodb://localhost/shop');
  Object.assign(process.env, { MONGO_URI: MONGO_URI ?? '', MONGO_PASSWORD: MONGO_PASSWORD ?? '' });
});

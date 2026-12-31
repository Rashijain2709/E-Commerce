process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongo, server, base, User, Product, Order;
const address = { name: 'Test Person', phone: '+91 98000 00000', line: '1 Test Road', city: 'Pune', state: 'Maharashtra', pin: '411001' };

const call = async (method, path, { token, body } = {}) => {
  const res = await fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: await res.json() };
};
let n = 0;
const signUp = async () => {
  const email = `person${(n += 1)}@test.example`;
  const { data } = await call('POST', '/auth/register', { body: { name: 'Person', email, password: 'long-enough' } });
  return { token: data.token, email };
};
const makeAdmin = async () => {
  const { token, email } = await signUp();
  await User.updateOne({ email }, { role: 'admin' });
  return token;
};
const order = async (token, items, extra = {}) => {
  const { data } = await call('POST', '/cart/price', { body: { items, promo: extra.promo } });
  return call('POST', '/orders', { token, body: { checkoutId: `checkout-${(n += 1)}`, items, address, payment: 'cod', expectedTotal: data.total, ...extra } });
};
const stockOf = async (number) => (await Product.findOne({ number })).stock;

before(async () => {
  mongo = await MongoMemoryServer.create();
  process.env.MONGO_URI = mongo.getUri('shop-test');
  ({ User, Product, Order } = require('../models'));
  const app = require('../app');
  await require('../db')();
  await require('../seedData').seedShop();
  await new Promise((done) => { server = app.listen(0, done); });
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(async () => { server.closeAllConnections(); server.close(); await mongoose.disconnect(); await mongo.stop(); });

test('seeding twice adds nothing the second time', async () => {
  assert.deepEqual(await require('../seedData').seedShop(), {});
  assert.equal(await Product.countDocuments(), 106);
});

test('products can be filtered, searched, sorted and paged', async () => {
  const women = (await call('GET', '/products?category=women&limit=5&page=3')).data;
  assert.equal(women.total, 34); assert.equal(women.pages, 7); assert.equal(women.items.length, 5);
  const found = (await call('GET', '/products?search=jacket%20navy')).data.items;
  assert.ok(found.length > 1 && found.every((p) => /navy/i.test(p.name) && /jacket/i.test(p.name)));
  const prices = (await call('GET', '/products?sort=price-low&limit=48')).data.items.map((p) => p.price);
  assert.deepEqual(prices, [...prices].sort((a, b) => a - b));
  const cheap = (await call('GET', '/products?max=750&limit=48')).data.items;
  assert.ok(cheap.length && cheap.every((p) => p.price <= 75000));
  assert.equal((await call('GET', '/products?search=.*')).data.total, 0);
  assert.equal((await call('GET', '/products?category[$ne]=men&sort=constructor')).status, 200);
  const one = (await call('GET', '/products/3')).data;
  assert.equal(one.product.number, 3); assert.equal(one.related.length, 4);
  assert.ok(one.related.every((p) => p.category === 'women' && p.number !== 3));
  assert.equal((await call('GET', '/products/9999')).status, 404);
  assert.equal((await call('GET', '/products/abc')).status, 404);
  const featured = (await call('GET', '/products/featured')).data;
  assert.equal(featured.popular.length, 4); assert.equal(featured.latest[0].number, 62);
  assert.ok(featured.types.length === 17 && featured.types.every((t) => t.image && t.from > 0));
});

test('a search is read the way people type it', async () => {
  const find = async (q, more = '') => (await call('GET', `/products?limit=48&search=${encodeURIComponent(q)}${more}`)).data;

  const typo = await find('hoddie for boys');
  assert.equal(typo.corrected, 'hoodie for boys');
  assert.deepEqual([typo.applied.category, typo.applied.type, typo.exact], [['kid'], ['Hoodies'], true]);
  assert.ok(typo.items.every((p) => p.category === 'kid' && /hoodie/i.test(p.name)));

  const price = await find('women tops under 800');
  assert.ok(price.total > 0 && price.items.every((p) => p.category === 'women' && p.price <= 80000));
  assert.equal(price.applied.max, 800);
  assert.equal((await find('Men jaket under 2000')).corrected, 'Men jacket under 2000');

  const ethnic = await find('women etinic dress');
  assert.deepEqual([ethnic.corrected, ethnic.exact, ethnic.applied.category], ['women ethnic dress', true, ['women']]);
  assert.ok(ethnic.total === 13 && ethnic.items.every((p) => p.category === 'women' && /kurta|saree|lehenga/i.test(p.name)));
  assert.ok((await find('dresses')).items.every((p) => /dress|gown/i.test(p.name)));

  // Something the shop does not sell: say so, and still show the part that is known.
  const sandals = await find('men sandals');
  assert.ok(!sandals.exact && sandals.total > 0 && sandals.items.every((p) => p.category === 'men'));
  assert.equal((await find('shoes')).total, 0);

  // A filter set by hand wins over the search, and an empty one switches it off.
  assert.ok((await find('women tops', '&category=men')).items.every((p) => p.category === 'men'));
  assert.equal((await find('women', '&category=')).total, 106);

  // The number beside a filter is what choosing it shows.
  const jackets = await find('jackets');
  for (const { value, count } of jackets.facets.color.filter((f) => f.count)) assert.equal((await find('jackets', `&color=${value}`)).total, count);
  assert.equal((await call('GET', '/products?category[$ne]=men&search[$gt]=&color[]=Red')).data.total, 106);
});

test('a T-shirt is found however it is typed', async () => {
  const find = async (q) => (await call('GET', `/products?limit=48&search=${encodeURIComponent(q)}`)).data;
  const all = await find('t-shirt');
  assert.ok(all.total >= 20 && all.items.every((p) => /t-shirt/i.test(p.name)));
  for (const q of ['Tshirt', 'TSHIRT', 't shirt', '  T   SHIRT ', 'T.Shirt', 't_shirts', 'tee', 'Tee Shirts', 'tshrt', 'T shrit']) {
    const { total, exact } = await find(q);
    assert.deepEqual([q, total, exact], [q, all.total, true]);
  }
  for (const q of ['MEN TSHIRT', "men's t shirt", 'mentshirt', 'tshirts for man']) {
    const { items, exact } = await find(q);
    assert.ok(exact && items.length >= 10 && items.every((p) => p.category === 'men' && /t-shirt/i.test(p.name)), q);
  }
  for (const [q, name] of [['SHIRTS', /[^-]shirt/i], ['jea ns', /jeans/i], ['pants', /trousers/i], ['sweat shirt', /sweatshirt/i]]) {
    const { items, exact } = await find(q);
    assert.ok(exact && items.length && items.every((p) => name.test(p.name)), q);
  }
  assert.equal((await find('T shrit')).corrected, 'tshirt');
  assert.equal((await find('skirt')).total, 0); // not the same as a shirt
});

test('suggestions lead to searches that find something', async () => {
  const { searches, products } = (await call('GET', '/products/suggest?q=wom')).data;
  assert.ok(searches.length > 0 && products.length > 0 && products[0].createdAt === undefined);
  for (const { text, count } of searches) {
    const result = (await call('GET', `/products?limit=48&search=${encodeURIComponent(text)}`)).data;
    assert.deepEqual([result.total, result.exact], [count, true], text);
  }
  assert.deepEqual((await call('GET', '/products/suggest?q=')).data, { searches: [], products: [] });
});

test('accounts: sign up, log in and refuse bad details', async () => {
  const { email, token } = await signUp();
  assert.equal((await call('GET', '/auth/me', { token })).data.email, email);
  const login = await call('POST', '/auth/login', { body: { email: email.toUpperCase(), password: 'long-enough' } });
  assert.equal(login.status, 200);
  assert.ok(!JSON.stringify(login.data).includes('$2'));
  assert.equal((await call('POST', '/auth/login', { body: { email, password: 'wrong' } })).status, 401);
  assert.equal((await call('POST', '/auth/login', { body: { email: { $ne: null }, password: { $ne: null } } })).status, 400);
  assert.equal((await call('POST', '/auth/register', { body: { name: 'A', email, password: 'long-enough' } })).status, 409);
  assert.equal((await call('POST', '/auth/register', { body: { name: 'A', email: 'new@test.example', password: 'short' } })).status, 400);
  const sneaky = await call('POST', '/auth/register', { body: { name: 'A', email: 'sneaky@test.example', password: 'long-enough', role: 'admin' } });
  assert.equal(sneaky.data.user.role, 'customer');
  assert.equal((await call('GET', '/auth/me', { token: jwt.sign({ id: 'x' }, 'other') })).status, 401);
  assert.equal((await call('GET', '/orders')).status, 401);
});

test('the cart is saved to the account and repeated lines are joined', async () => {
  const { token } = await signUp();
  const items = [{ product: 1, size: 'M', quantity: 2 }, { product: 1, size: 'M', quantity: 1 }, { product: 1, size: 'L', quantity: 1 }];
  await call('PUT', '/cart', { token, body: { items } });
  assert.deepEqual((await call('GET', '/cart', { token })).data, [{ product: 1, size: 'M', quantity: 3 }, { product: 1, size: 'L', quantity: 1 }]);
  for (const bad of [[{ product: 1, size: 'XS', quantity: 1 }], [{ product: 1, size: 'M', quantity: -5 }], [{ product: 1, size: 'M', quantity: 1.5 }], 'x', [null]]) {
    assert.equal((await call('PUT', '/cart', { token, body: { items: bad } })).status, 400);
  }
});

test('an order uses the shop price, takes stock and empties the cart', async () => {
  const { token } = await signUp();
  const stock = await stockOf(2);
  await call('PUT', '/cart', { token, body: { items: [{ product: 2, size: 'M', quantity: 2 }] } });
  const res = await order(token, [{ product: 2, size: 'M', quantity: 2, price: 1 }], { promo: 'welcome10' });
  assert.equal(res.status, 201);
  assert.equal(res.data.subtotal, 139800); assert.equal(res.data.discount, 14000); assert.equal(res.data.total, 125800);
  assert.equal(await stockOf(2), stock - 2);
  assert.deepEqual((await call('GET', '/cart', { token })).data, []);
  assert.equal((await order(token, [{ product: 2, size: 'M', quantity: 1 }], { expectedTotal: 1 })).status, 409);
  assert.equal((await order(token, [{ product: 2, size: 'M', quantity: 1 }], { address: { ...address, city: '' } })).status, 400);
  for (const wrong of [{ pin: '011001' }, { pin: '4110' }, { pin: '4110012' }, { pin: '41100a' }, { phone: '12345 67890' }, { phone: '01234 56789' }, { phone: '98000 0000' }, { phone: '98000 000001' }, { state: 'Texas' }]) {
    assert.equal((await order(token, [{ product: 2, size: 'M', quantity: 1 }], { address: { ...address, ...wrong } })).status, 400);
  }
  assert.equal(res.data.address.phone, '+91 9800000000');
  assert.equal((await order(token, [])).status, 400);
  assert.equal(await stockOf(2), stock - 2);
});

test('sending the same checkout many times makes one order', async () => {
  const { token } = await signUp();
  const stock = await stockOf(6);
  const items = [{ product: 6, size: 'S', quantity: 1 }];
  const results = await Promise.all(Array.from({ length: 5 }, () => order(token, items, { checkoutId: 'same-checkout' })));
  assert.equal(new Set(results.map((r) => r.data._id)).size, 1);
  assert.equal(await stockOf(6), stock - 1);
});

test('the last item is sold once, and a failed order gives stock back', async () => {
  await Product.updateOne({ number: 7 }, { stock: 1 });
  const people = await Promise.all([signUp(), signUp(), signUp()]);
  const before8 = await stockOf(8);
  const results = await Promise.all(people.map((p) => order(p.token, [{ product: 8, size: 'M', quantity: 1 }, { product: 7, size: 'M', quantity: 1 }])));
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 409, 409]);
  assert.equal(await stockOf(7), 0);
  assert.equal(await stockOf(8), before8 - 1);
});

test('orders are private and can be cancelled once', async () => {
  const [a, b] = [await signUp(), await signUp()];
  const stock = await stockOf(10);
  const id = (await order(a.token, [{ product: 10, size: 'M', quantity: 3 }])).data._id;
  assert.equal((await call('GET', `/orders/${id}`, { token: b.token })).status, 404);
  assert.equal((await call('POST', `/orders/${id}/cancel`, { token: b.token })).status, 404);
  assert.equal((await call('GET', '/orders', { token: b.token })).data.length, 0);
  const tries = await Promise.all([1, 2, 3].map(() => call('POST', `/orders/${id}/cancel`, { token: a.token })));
  assert.deepEqual(tries.map((r) => r.status).sort(), [200, 409, 409]);
  assert.equal(await stockOf(10), stock);
});

test('the admin moves an order forward, then the customer can review it', async () => {
  const [admin, buyer, other] = [await makeAdmin(), await signUp(), await signUp()];
  const id = (await order(buyer.token, [{ product: 12, size: 'M', quantity: 1 }])).data._id;
  const review = (token, body) => call('POST', '/products/12/reviews', { token, body });
  assert.equal((await review(buyer.token, { rating: 5, text: 'Lovely' })).status, 403);
  const move = (status) => call('PATCH', `/admin/orders/${id}`, { token: admin, body: { status } });
  assert.equal((await move('delivered')).status, 409);
  assert.equal((await move('shipped')).status, 200);
  assert.equal((await move('cancelled')).status, 409);
  assert.equal((await move('delivered')).status, 200);
  assert.equal((await review(buyer.token, { rating: 9, text: 'Lovely' })).status, 400);
  assert.equal((await review(buyer.token, { rating: 5, text: 'Lovely' })).status, 201);
  assert.equal((await review(buyer.token, { rating: 3, text: 'Changed my mind' })).status, 201);
  assert.equal((await review(other.token, { rating: 1, text: 'Never bought it' })).status, 403);
  const { product } = (await call('GET', '/products/12')).data;
  assert.equal(product.rating, 3); assert.equal(product.reviewCount, 1);
});

test('the admin can add, edit and hide products; customers cannot', async () => {
  const admin = await makeAdmin();
  const { token } = await signUp();
  const body = { name: 'New Shirt', description: 'A shirt', category: 'men', image: '/products/13.png', price: 2000, stock: 5 };
  assert.equal((await call('POST', '/admin/products', { token, body })).status, 403);
  const made = await call('POST', '/admin/products', { token: admin, body });
  assert.equal(made.status, 201); assert.equal(made.data.number, 107);
  assert.equal((await call('POST', '/admin/products', { token: admin, body: { ...body, price: -1 } })).status, 400);
  assert.equal((await call('POST', '/admin/products', { token: admin, body: { ...body, image: 'javascript:alert(1)' } })).status, 400);
  assert.equal((await call('PATCH', '/admin/products/37', { token: admin, body: { active: false, number: 1 } })).data.number, 37);
  assert.equal((await call('GET', '/products/37')).status, 404);
  assert.equal((await call('GET', '/admin/summary', { token: admin })).status, 200);
});

test('demo accounts and made-up orders from before no longer work or show', async () => {
  for (const role of ['admin', 'customer']) assert.equal((await call('POST', '/auth/demo', { body: { role } })).status, 404);
  // Stored directly, the way the old shop left them.
  const { insertedId } = await User.collection.insertOne({ name: 'Demo Admin', email: 'admin@demo.example', role: 'admin', isDemo: true });
  const token = jwt.sign({ id: String(insertedId) }, process.env.JWT_SECRET, { expiresIn: '7d' });
  for (const path of ['/auth/me', '/admin/orders', '/admin/summary']) assert.equal((await call('GET', path, { token })).status, 401);
  assert.equal((await call('PATCH', '/admin/products/1', { token, body: { price: 1 } })).status, 401);
  const admin = await makeAdmin();
  const before = [(await call('GET', '/admin/orders', { token: admin })).data.length, (await call('GET', '/admin/summary', { token: admin })).data];
  await Order.collection.insertMany([{ checkoutId: 's1', isSample: true, status: 'placed', total: 100, items: [] }, { checkoutId: 's2', isDemo: true, status: 'placed', total: 100, items: [] }]);
  assert.deepEqual([(await call('GET', '/admin/orders', { token: admin })).data.length, (await call('GET', '/admin/summary', { token: admin })).data], before);
});

test('newsletter and unknown pages', async () => {
  assert.equal((await call('POST', '/newsletter', { body: { email: 'a@b.example' } })).status, 201);
  assert.equal((await call('POST', '/newsletter', { body: { email: 'nope' } })).status, 400);
  assert.equal((await call('GET', '/nothing')).status, 404);
  assert.deepEqual((await call('GET', '/health')).data, { ok: true });
});

test('the wishlist belongs to the account and keeps its order', async () => {
  const { token } = await signUp();
  assert.deepEqual((await call('PUT', '/wishlist', { token, body: { items: [5, 2, 5] } })).data, [5, 2]);
  assert.deepEqual((await call('GET', '/wishlist', { token })).data, [5, 2]);
  assert.deepEqual((await call('GET', '/products/list?numbers=5,2,9999,x')).data.map((p) => p.number), [5, 2]);
  for (const items of ['5', [{}], ['5'], [-1]]) assert.equal((await call('PUT', '/wishlist', { token, body: { items } })).status, 400);
  assert.equal((await call('GET', '/wishlist')).status, 401);
});

test('an address is saved only when asked, once, and checked', async () => {
  const { token } = await signUp();
  const lines = [{ product: 12, size: 'M', quantity: 1 }];
  assert.equal((await order(token, lines)).status, 201);
  assert.deepEqual((await call('GET', '/addresses', { token })).data, []);
  await order(token, lines, { saveAddress: true });
  await order(token, lines, { saveAddress: true });
  const { data } = await call('GET', '/addresses', { token });
  assert.equal(data.length, 1); assert.equal(data[0].city, 'Pune');
  assert.equal((await call('PUT', '/addresses', { token, body: { items: [{ ...address, pin: '12' }] } })).status, 400);
  assert.equal((await call('PUT', '/addresses', { token, body: { items: Array(6).fill(address) } })).status, 400);
  assert.deepEqual((await call('PUT', '/addresses', { token, body: { items: [] } })).data, []);
});

test('a saree comes in one size only', async () => {
  const { number, sizes } = (await call('GET', '/products?search=saree')).data.items[0];
  assert.deepEqual(sizes, ['Free size']);
  const { token } = await signUp();
  assert.equal((await order(token, [{ product: number, size: 'Free size', quantity: 1 }])).status, 201);
  assert.equal((await call('POST', '/cart/price', { body: { items: [{ product: number, size: 'M', quantity: 1 }] } })).data.removed, 1);
});

test('a running shop gets the new products once, after its own', async () => {
  const { Setting } = require('../models');
  const { upgrade } = require('../seedData');
  await Product.deleteMany({ image: /unsplash/ });
  await Setting.deleteMany();
  const own = await Product.create({ number: 37, name: 'My own shirt', description: 'Mine', category: 'men', image: '/products/1.png', price: 100, stock: 1 });
  const count = await Product.countDocuments();
  await Promise.all([upgrade(), upgrade()]);
  await upgrade();
  assert.equal(await Product.countDocuments(), count + 70);
  assert.equal((await Product.findOne({ number: 37 })).name, own.name);
});

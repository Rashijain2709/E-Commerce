const { User, Product, Order, Setting } = require('./models');
const { freeSize } = require('./config');

// number, category, name, price, MRP (rupees), description
const PRODUCTS = [
  [1, 'women', 'Navy Faux Fur Jacket', 2799, 4999, 'A soft, thick faux fur jacket with a high collar and a full zip, made for cold days.'],
  [2, 'women', 'Pink Square Neck Top', 699, 1199, 'A fitted ribbed top with a square neck and short sleeves.'],
  [3, 'women', 'Colourblock Sports Crop Top', 799, 1499, 'A sleeveless crop top in brown and rust with a white band at the waist.'],
  [4, 'women', 'Rust Dotted Wrap Blouse', 1099, 1999, 'A light wrap blouse with wide sleeves and a small dotted pattern.'],
  [5, 'women', 'Mauve Puff Sleeve Top', 899, 1699, 'A cropped V-neck top with a soft shine and full puff sleeves.'],
  [6, 'women', 'Burnt Orange Knit Sweater', 1299, 2299, 'A warm knitted sweater with long sleeves that goes well with skirts and jeans.'],
  [7, 'women', 'White Ribbed Turtleneck', 749, 1299, 'A close-fitting ribbed turtleneck that works alone or under a jacket.'],
  [8, 'women', 'Black Floral Blouse', 849, 1499, 'A light V-neck blouse with short puff sleeves and a small floral print.'],
  [9, 'women', 'Red Floral Tie Top', 999, 1899, 'A flowing long-sleeved top with a floral print and a tie at the front.'],
  [10, 'women', 'Maroon Cropped Hoodie', 1049, 1899, 'A relaxed cropped hoodie with balloon sleeves and a drawstring hood.'],
  [11, 'women', 'Black Crop Camisole', 449, 799, 'A simple camisole with thin straps, easy to wear under an open shirt.'],
  [12, 'women', 'Navy Long Sleeve Top', 649, 1099, 'A smooth, fitted round-neck top with long sleeves.'],
  [13, 'men', 'Green Training Hoodie', 1499, 2499, 'A light training hoodie with a drawstring hood and a front pocket.'],
  [14, 'men', 'White and Navy Puffer Jacket', 2499, 4499, 'A padded jacket in white and navy with thin red lines on the shoulders.'],
  [15, 'men', 'Black Printed Bomber Jacket', 1999, 3499, 'A zip bomber jacket with an abstract black and white print.'],
  [16, 'men', 'Red Colourblock Windbreaker', 2199, 3999, 'A hooded windbreaker in red, navy and yellow for windy days.'],
  [17, 'men', 'Classic Denim Jacket', 1899, 3299, 'A blue denim jacket with chest pockets and metal buttons.'],
  [18, 'men', 'Light Grey Zip Jacket', 1599, 2799, 'A light jacket with a high collar and zipped pockets.'],
  [19, 'men', 'White Hooded Sports Jacket', 1799, 2999, 'A hooded sports jacket with a dark line across the chest.'],
  [20, 'men', 'Navy Zip Sweatshirt', 1399, 2299, 'A plain zip sweatshirt with a high collar and side pockets.'],
  [21, 'men', 'Mint and Red Rain Jacket', 2299, 3999, 'A hooded rain jacket in mint, red and dark green.'],
  [22, 'men', 'White Hooded Jacket', 1999, 3499, 'A clean white jacket with a drawstring hood and a full zip.'],
  [23, 'men', 'Teal Coach Jacket', 1849, 3199, 'A loose coach jacket with a folded collar, good over a hoodie.'],
  [24, 'men', 'Black Biker Jacket', 3999, 6999, 'A biker jacket with an angled zip, wide collar and stitched sleeves.'],
  [25, 'kid', 'Blue Lemon Hoodie', 799, 1399, 'A bright blue hoodie with a big lemon print on the back.'],
  [26, 'kid', 'Black Football Hoodie', 849, 1499, 'A black hoodie with a football player print on the front.'],
  [27, 'kid', 'Striped Colourblock Hoodie', 799, 1399, 'A soft hoodie with navy, white and mustard stripes.'],
  [28, 'kid', 'Green Sweatshirt', 599, 999, 'A comfortable round-neck sweatshirt for every day.'],
  [29, 'kid', 'Green and Navy Track Jacket', 949, 1699, 'A zip track jacket in green and navy with a yellow stripe.'],
  [30, 'kid', 'Olive Quilted Jacket', 1499, 2499, 'A warm quilted jacket with a checked lining and a hood.'],
  [31, 'kid', 'Denim Bomber Jacket', 1199, 1999, 'A light denim bomber jacket with patches on the chest.'],
  [32, 'kid', 'Blue Sweatshirt', 649, 1099, 'A bright blue sweatshirt that is easy to move and play in.'],
  [33, 'kid', 'Navy Graphic Sweatshirt', 699, 1199, 'A navy sweatshirt with a small print on the front.'],
  [34, 'kid', 'Navy Zip Jacket', 1099, 1899, 'A plain navy jacket with a high collar and a full zip.'],
  [35, 'kid', 'Black and Orange Track Jacket', 999, 1799, 'A black track jacket with orange stripes along the shoulders.'],
  [36, 'kid', 'Black Casual Jacket', 1149, 1999, 'A black jacket with a white band across the chest.'],
];

const photo = (id) => `https://images.unsplash.com/photo-${id}?w=700&h=836&fit=crop&q=75&auto=format`;
// Added later: ethnic wear and dresses. The last value is the picture.
const ETHNIC = [
  ['women', 'White Floral Kurta Set', 1799, 3299, 'A long white kurta with block-printed flowers and matching trousers.', '1745313452052-0e4e341f326c'],
  ['women', 'Red Embroidered Kurta with Dupatta', 1599, 2899, 'A straight red kurta with white embroidery at the neck and a printed dupatta.', '1759840278862-ef629e9b0f64'],
  ['women', 'Green Floral Kurta Set', 1699, 2999, 'A short kurta and loose trousers in one green floral print.', '1767785829347-cc13bd969514'],
  ['women', 'Navy Embroidered Kurta Set', 2199, 3999, 'A long navy kurta with silver embroidery, worn with a beige dupatta.', '1773439878067-4cdadc0b1124'],
  ['women', 'Pink Embroidered Kurta Set', 2199, 3999, 'A bright pink kurta with fine embroidery and a light green dupatta.', '1773439878124-62c684385ab4'],
  ['women', 'Green Silk Saree', 2999, 5499, 'A deep green silk-look saree with a woven gold border.', '1770838447151-05a876cdee3d'],
  ['women', 'Purple Saree with Gold Border', 3499, 6499, 'A rich purple saree with a wide gold border for weddings and festivals.', '1610030469983-98e550d6193c'],
  ['women', 'Teal Woven Saree', 2499, 4499, 'A teal saree with silver leaf motifs and a narrow violet edge.', '1610030469245-ab65c4583802'],
  ['women', 'Navy Chiffon Saree', 1999, 3699, 'A light, flowing navy saree that is easy to drape.', '1615886753866-79396abc446e'],
  ['women', 'Maroon Flared Lehenga', 4499, 7999, 'A full, flowing maroon lehenga with an embroidered blouse.', '1668371679302-a8ec781e876e'],
  ['women', 'Orange Embroidered Lehenga', 5999, 9999, 'A heavily embroidered orange lehenga with a maroon dupatta.', '1767955694884-d4bf352c23c2'],
  ['women', 'Pink Embroidered Lehenga', 5499, 9499, 'A soft pink lehenga covered in fine embroidery, with a matching veil.', '1794893552686-6dcb717f20df'],
  ['women', 'Yellow Lehenga with Dupatta', 3999, 6999, 'A plain yellow lehenga skirt with a white blouse and a pale pink dupatta.', '1574847872646-abff244bbd87'],
  ['women', 'Red Long Sleeve Gown', 3299, 5999, 'A fitted red evening gown with long sleeves and a trailing skirt.', '1612336307429-8a898d10e223'],
  ['women', 'Yellow Button Dress', 1299, 2299, 'A sleeveless yellow dress with buttons down the front and a tie waist.', '1789111161016-795db6925e99'],
  ['women', 'Rust Tie Waist Dress', 1399, 2499, 'A short-sleeved rust dress with buttons and a big pocket.', '1789110853872-f416085557fa'],
  ['women', 'White Linen Dress', 1199, 2199, 'A short white linen dress with a braided rope belt.', '1789110520302-3df8ce0410f0'],
  ['men', 'Mint Printed Kurta', 1299, 2299, 'A light mint kurta with a small all-over print.', '1727835523545-70ee992b5763'],
  ['men', 'Black Cotton Kurta', 1099, 1999, 'A plain black kurta with a short collar.', '1744551358303-46edae8b374b'],
  ['men', 'Blue Kurta Set', 1499, 2699, 'A bright blue kurta with matching trousers.', '1770359993283-a2c2f386584e'],
  ['men', 'White Classic Kurta', 999, 1799, 'A simple white kurta for festivals and warm days.', '1734418038517-ffc3a6a6751f'],
  ['men', 'Navy Sherwani with Gold Collar', 5999, 10999, 'A shiny navy sherwani with gold buttons and an embroidered collar.', '1534217466718-ef4950786e24'],
  ['men', 'Floral Printed Sherwani', 6499, 11999, 'A cream sherwani with a bright orange and pink floral print.', '1610047402714-307d99a677db'],
  ['kid', 'Red and Yellow Lehenga Set', 1499, 2699, 'A red lehenga with small mirror dots and a yellow dupatta.', '1597294151491-1d22b38698d6'],
  ['kid', 'Purple and Gold Lehenga Set', 1599, 2799, 'A purple printed blouse with a soft gold skirt.', '1785393153500-f7be1fc84271'],
];
const ethnicFrom = (first) => ETHNIC.map(([category, name, price, oldPrice, description, id], i) => ({
  number: first + i, category, name, description, price: price * 100, oldPrice: oldPrice * 100, image: photo(id),
  stock: 8 + ((i * 5) % 17), createdAt: new Date(Date.now() - i * 1000),
  ...(/saree/i.test(name) && { sizes: [freeSize] }),
}));

const POPULAR = [2, 5, 9, 10];
const LATEST = [1, 24, 30, 14, 7, 17, 27, 31]; // shown as new collections, first one newest

const sampleOrder = (n, status, daysAgo, name, city, state, lines) => {
  const items = lines.map(([number, size, quantity]) => {
    const [, , productName, price] = PRODUCTS[number - 1];
    return { product: number, name: productName, image: `/products/${number}.png`, price: price * 100, size, quantity };
  });
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  return {
    checkoutId: `sample-order-${n}`, isSample: true, status, payment: n % 2 ? 'cod' : 'test-upi', items, subtotal, discount: 0, total: subtotal,
    address: { name, phone: '+91 00000 00000', line: `${n} Example Street`, city, state, pin: '000000' },
    createdAt: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
  };
};

const ETHNIC_ADDED = { _id: 'ethnic-products' };

/** Brings a shop that is already running up to date, once. The admin's own products and changes stay as they are. */
const upgrade = async () => {
  if (await Setting.exists(ETHNIC_ADDED)) return;
  const last = await Product.findOne().sort({ number: -1 });
  if (!last) return; // a new shop gets everything from the seed
  // Two servers starting together pick the same numbers, so the unique number keeps out the second copy.
  await Product.insertMany(ethnicFrom(last.number + 1), { ordered: false }).catch((err) => { if (err.code !== 11000) throw err; });
  await Setting.updateOne(ETHNIC_ADDED, {}, { upsert: true });
};

/** Adds the products, the demo admin and made-up orders. Leaves anything that already exists alone. */
const seedShop = async () => {
  await Promise.all([User.init(), Product.init(), Order.init()]);
  const added = {};
  if (!(await Product.exists({}))) {
    const now = Date.now();
    await Product.insertMany(PRODUCTS.map(([number, category, name, price, oldPrice, description]) => ({
      number, category, name, description, price: price * 100, oldPrice: oldPrice * 100, image: `/products/${number}.png`,
      stock: 12 + ((number * 7) % 29), popular: POPULAR.includes(number),
      createdAt: new Date(now - (LATEST.includes(number) ? LATEST.indexOf(number) : 100 + number) * 60 * 1000),
    })));
    await upgrade();
    added.products = PRODUCTS.length + ETHNIC.length;
  }
  if (!(await User.exists({ role: 'admin', isDemo: true }))) {
    await User.create({ name: 'Demo Admin', email: 'admin@demo.example', role: 'admin', isDemo: true });
    added.demoAdmin = 1;
  }
  if (!(await Order.exists({ isSample: true }))) {
    await Order.insertMany([
      sampleOrder(1, 'placed', 0, 'Anya Sample', 'Jaipur', 'Rajasthan', [[24, 'L', 1], [13, 'M', 1]]),
      sampleOrder(2, 'shipped', 2, 'Dev Sample', 'Pune', 'Maharashtra', [[5, 'S', 2]]),
      sampleOrder(3, 'delivered', 6, 'Mira Sample', 'Kochi', 'Kerala', [[30, 'M', 1], [27, 'S', 1], [9, 'M', 1]]),
      sampleOrder(4, 'cancelled', 9, 'Kabir Sample', 'Jaipur', 'Rajasthan', [[17, 'XL', 1]]),
    ]);
    added.sampleOrders = 4;
  }
  return added;
};

module.exports = { seedShop, upgrade };

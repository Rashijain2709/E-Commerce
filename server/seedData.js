const { User, Product, Order } = require('./models');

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

/** Adds the products, the demo admin and made-up orders. Leaves anything that already exists alone. */
module.exports = async () => {
  await Promise.all([User.init(), Product.init(), Order.init()]);
  const added = {};
  if (!(await Product.exists({}))) {
    const now = Date.now();
    await Product.insertMany(PRODUCTS.map(([number, category, name, price, oldPrice, description]) => ({
      number, category, name, description, price: price * 100, oldPrice: oldPrice * 100, image: `/products/${number}.png`,
      stock: 12 + ((number * 7) % 29), popular: POPULAR.includes(number),
      createdAt: new Date(now - (LATEST.includes(number) ? LATEST.indexOf(number) : 100 + number) * 60 * 1000),
    })));
    added.products = PRODUCTS.length;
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

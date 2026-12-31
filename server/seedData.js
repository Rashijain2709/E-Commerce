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
// Added later: everyday clothes, mostly for men and boys. The first ones are shown as new on the home page.
const EVERYDAY = [
  ['men', 'White Round Neck T-Shirt', 499, 999, 'A plain white cotton T-shirt with a round neck, made for every day.', '1661181475147-bbd20ef65781'],
  ['men', 'Blue Slim Fit Jeans', 1499, 2799, 'Mid-blue slim jeans with a little stretch and a soft faded look.', '1555689502-c4b22d76c56f'],
  ['kid', 'Blue Checked Shirt', 699, 1299, 'A blue and white checked shirt with long sleeves for boys.', '1586537182864-75d5ea8a0e3d'],
  ['men', 'Light Blue Formal Shirt', 1199, 2199, 'A light blue shirt with a neat collar, right for the office and for interviews.', '1624835567150-0c530a20d8cc'],
  ['men', 'Yellow Cotton T-Shirt', 549, 1099, 'A bright yellow T-shirt in soft cotton.', '1605949405965-d49ada3f9189'],
  ['women', 'Black Printed T-Shirt', 599, 1199, 'A loose black T-shirt with a small line of print on the front.', '1583744946564-b52ac1c389c8'],
  ['men', 'Navy Polo T-Shirt', 899, 1699, 'A navy polo T-shirt with a folded collar and short sleeves.', '1604006853105-d44ea6e146ef'],
  ['kid', 'Black Graphic T-Shirt', 449, 899, 'A black T-shirt with a printed front for boys.', '1725438125766-372c0990835a'],
  ['men', 'Black Printed T-Shirt', 599, 1199, 'A relaxed black T-shirt with a small print on the chest.', '1627225925683-1da7021732ea'],
  ['men', 'White Printed T-Shirt', 599, 1199, 'A relaxed white T-shirt with a small print on the chest.', '1627225924765-552d49cf47ad'],
  ['men', 'Red Crew Neck T-Shirt', 549, 1099, 'A red T-shirt with a close neck and a small print.', '1624373607006-348f61ea2d76'],
  ['men', 'Black Owl Graphic T-Shirt', 649, 1299, 'A black T-shirt with a big owl drawing on the front.', '1590999659195-e64a988eaf4f'],
  ['men', 'Grey Everyday T-Shirt', 499, 999, 'A soft grey T-shirt that goes with everything.', '1600466519238-7ee2895f24fd'],
  ['men', 'Cream Relaxed T-Shirt', 699, 1299, 'A thick cream T-shirt with a loose, easy fit.', '1788500304851-698886835fe8'],
  ['men', 'Lavender Polo T-Shirt', 899, 1699, 'A pale lavender polo T-shirt with short buttons at the neck.', '1775816364124-b305f2b06ce7'],
  ['men', 'Brown Knit Polo T-Shirt', 1099, 1999, 'A light brown knitted polo T-shirt with an open collar.', '1761956255479-484d7d4fe68a'],
  ['men', 'Black Polo T-Shirt', 899, 1699, 'A plain black polo T-shirt with a clean collar.', '1788500304857-256ab412295c'],
  ['men', 'White Cotton Shirt', 999, 1899, 'A white cotton shirt with sleeves that roll up well.', '1793415604060-7cc69c412ccd'],
  ['men', 'Teal Checked Shirt', 1099, 1999, 'A teal and white checked shirt, good open over a T-shirt.', '1603305392663-cd0b9e608a04'],
  ['men', 'Black and Grey Checked Shirt', 1299, 2299, 'A thick checked shirt with two chest pockets for cool days.', '1611312449412-6cefac5dc3e4'],
  ['men', 'Navy Straight Fit Jeans', 1599, 2899, 'Dark jeans with a straight leg and five pockets.', '1754555009601-498e9873197e'],
  ['men', 'Black Ripped Jeans', 1699, 3199, 'Dark, close-fitting jeans with worn patches at the knee.', '1511196044526-5cb3bcb7071b'],
  ['men', 'Khaki Chino Trousers', 1399, 2499, 'Khaki chinos with a narrow leg for work or weekends.', '1473966968600-fa801b869a1a'],
  ['men', 'Beige Slim Fit Trousers', 1499, 2699, 'Smart beige trousers with a slim leg.', '1625178494269-c91109fcc711'],
  ['men', 'Black Slim Fit Trousers', 1499, 2699, 'Black trousers that work with a shirt or a T-shirt.', '1584865288642-42078afe6942'],
  ['men', 'Khaki Cargo Shorts', 899, 1699, 'Knee-length shorts with big side pockets.', '1740512922260-543b1b83c986'],
  ['men', 'Black Sports Shorts', 599, 1099, 'Light black shorts for the gym and for running.', '1785355146214-271c6b6eba58'],
  ['men', 'Light Grey Suit', 7999, 14999, 'A light grey suit jacket and waistcoat for weddings and parties.', '1766763845529-c60617bcbe72'],
  ['men', 'Blue Checked Suit', 8499, 15999, 'A blue suit with a fine check, with a jacket and trousers.', '1783785685049-d7e4adbaa9f8'],
  ['men', 'Brown Checked Suit', 7499, 13999, 'A dark brown checked suit with straight trousers.', '1789141744917-49c628a6c10d'],
  ['kid', 'White Cotton T-Shirt', 349, 699, 'A plain white cotton T-shirt that is soft on the skin.', '1622290291468-a28f7a7dc6a8'],
  ['kid', 'Orange Printed T-Shirt', 399, 799, 'A bright orange T-shirt with a fun print.', '1563773617060-f29607ce70a1'],
  ['kid', 'Beige Striped T-Shirt', 399, 799, 'A light T-shirt with thin stripes for little boys.', '1627639679690-db4d401aae84'],
  ['kid', 'Red and White Striped T-Shirt', 499, 999, 'A T-shirt with wide red and white stripes for older boys.', '1625488134180-7e16a4fe6e12'],
  ['kid', 'Navy Dotted Shirt', 649, 1199, 'A short-sleeved navy shirt with small dots for boys.', '1725071287951-b12b67bd3dd9'],
  ['kid', 'Red Checked Shirt', 649, 1199, 'A short-sleeved red checked shirt for boys.', '1660842132962-8fed0a4ac122'],
  ['kid', 'White Floral Shirt', 699, 1299, 'A white shirt with blue flowers for older boys.', '1665251117419-31b511ce2be3'],
  ['kid', 'Black Printed Shirt', 649, 1199, 'A short-sleeved black shirt with a fine white print for boys.', '1529776292731-c2246c65df5a'],
  ['kid', 'Blue Denim Shorts', 699, 1299, 'Loose denim shorts with a stitched pattern on the legs.', '1783434423906-c1a5f94db0b6'],
  ['kid', 'Green Cotton Shorts', 499, 899, 'Soft green shorts with an easy waist for little boys.', '1627639678232-1d3bcbcc1042'],
  ['kid', 'Blue Party Suit', 2999, 5499, 'A blue jacket, waistcoat and trousers for boys, for weddings and parties.', '1760328249114-9010f6065b33'],
  ['women', 'Red Crew Neck T-Shirt', 499, 999, 'A fitted red T-shirt with short sleeves.', '1791188211598-ee5fdb5e9d59'],
  ['women', 'White Relaxed T-Shirt', 499, 999, 'A plain white T-shirt with a loose fit.', '1525828024186-5294af6c926d'],
  ['women', 'Navy High Waist Jeans', 1599, 2899, 'Dark jeans with a high waist and a slim leg.', '1516313570236-85371711ee13'],
  ['women', 'Light Blue Wide Leg Jeans', 1699, 3199, 'Pale blue jeans with a wide, flowing leg.', '1789498835802-8e1ce36ff56b'],
];
const productsFrom = (list, first) => list.map(([category, name, price, oldPrice, description, id], i) => ({
  number: first + i, category, name, description, price: price * 100, oldPrice: oldPrice * 100, image: photo(id),
  stock: 8 + ((i * 5) % 17), createdAt: new Date(Date.now() - i * 1000),
  ...(/saree/i.test(name) && { sizes: [freeSize] }),
}));

const POPULAR = [2, 5, 9, 10];
const LATEST = [1, 24, 30, 14, 7, 17, 27, 31]; // shown as new collections, first one newest

// Each group is added to a running shop once. Its name is stored, so it must never change.
const ADDED_LATER = [['ethnic-products', ETHNIC], ['everyday-products', EVERYDAY]];

/** Brings a shop that is already running up to date. The admin's own products and changes stay as they are. */
const upgrade = async () => {
  for (const [_id, list] of ADDED_LATER) {
    if (await Setting.exists({ _id })) continue;
    if (!(await Product.exists({}))) return; // a new shop gets everything from the seed
    // Several servers can start together. Only the one that stores the name adds the products.
    try { await Setting.create({ _id }); } catch (err) { if (err.code === 11000) continue; throw err; }
    try {
      const last = await Product.findOne().sort({ number: -1 });
      await Product.insertMany(productsFrom(list, last.number + 1));
    } catch (err) {
      await Setting.deleteOne({ _id }); // so the next start tries again
      throw err;
    }
  }
};

/** Adds the products, unless the shop already has some. */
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
    added.products = PRODUCTS.length + ETHNIC.length + EVERYDAY.length;
  }
  return added;
};

module.exports = { seedShop, upgrade };

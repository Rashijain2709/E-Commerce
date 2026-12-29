const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDb = require('./db');
const { seedShop } = require('./seedData');
const { User } = require('./models');

(async () => {
  await connectDb();
  console.log('Added:', await seedShop());
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_EMAIL && ADMIN_PASSWORD) {
    if (await User.exists({ email: ADMIN_EMAIL.toLowerCase() })) console.log('The admin account already exists.');
    else {
      await User.create({ name: 'Admin', email: ADMIN_EMAIL, role: 'admin', password: await bcrypt.hash(ADMIN_PASSWORD, 10) });
      console.log('Admin account created.');
    }
  }
  await mongoose.disconnect();
})().catch((err) => { console.error(err.message); process.exit(1); });

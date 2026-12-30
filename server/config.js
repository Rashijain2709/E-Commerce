require('dotenv').config({ quiet: true });

const required = (name) => {
  const value = process.env[name]?.trim(); // pasted values often carry a stray space
  if (!value) throw new Error(`Environment variable ${name} is missing or empty`);
  return value;
};

module.exports = {
  // The password can be its own setting, so nobody has to paste it into the middle of the link.
  mongoUri: () => required('MONGO_URI').replace('<password>', () => encodeURIComponent(required('MONGO_PASSWORD'))),
  jwtSecret: () => required('JWT_SECRET'),
  port: Number(process.env.PORT) || 5002,
  sizes: ['S', 'M', 'L', 'XL', 'XXL'],
  freeSize: 'Free size', // one size for everyone, such as a saree
  categories: ['women', 'men', 'kid'],
  promos: { WELCOME10: 10 }, // code: percent off
  payments: ['cod', 'test-upi', 'test-card'],
  states: [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
    'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha',
    'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
    'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
    'Ladakh', 'Lakshadweep', 'Puducherry',
  ],
  maxQuantity: 10,
  maxAddresses: 5,
};

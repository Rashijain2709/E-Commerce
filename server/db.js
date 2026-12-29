const mongoose = require('mongoose');
const config = require('./config');
const { upgrade } = require('./seedData');
const { cleanup } = require('./cleanup');

let connection = null;

/** Reuses one connection, so serverless functions don't open a new one per request. */
module.exports = () => {
  connection ??= mongoose.connect(config.mongoUri(), { serverSelectionTimeoutMS: 8000 })
    .then(() => upgrade().catch((err) => console.error('Could not add the new products', err))) // the shop still opens
    .then(() => cleanup().catch((err) => console.error('Could not clean up', err)))
    .catch((err) => {
    connection = null;
    throw err;
  });
  return connection;
};

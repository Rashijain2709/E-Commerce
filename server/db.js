const mongoose = require('mongoose');
const config = require('./config');

let connection = null;

/** Reuses one connection, so serverless functions don't open a new one per request. */
module.exports = () => {
  connection ??= mongoose.connect(config.mongoUri(), { serverSelectionTimeoutMS: 8000 }).catch((err) => {
    connection = null;
    throw err;
  });
  return connection;
};

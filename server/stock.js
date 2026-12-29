const { Order, Product } = require('./models');
const { HttpError } = require('./http');

/** Cancels an order that hasn't been sent, and puts its items back in stock once. */
exports.cancelOrder = async (order) => {
  const cancelled = await Order.findOneAndUpdate({ _id: order._id, status: 'placed' }, { status: 'cancelled' }, { returnDocument: 'after' });
  if (!cancelled) throw new HttpError(409, 'This order can no longer be cancelled');
  if (!cancelled.isDemo && !cancelled.isSample) {
    await Promise.all(cancelled.items.map((i) => Product.updateOne({ number: i.product }, { $inc: { stock: i.quantity } })));
  }
  return cancelled;
};

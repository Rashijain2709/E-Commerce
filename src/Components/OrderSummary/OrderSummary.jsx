import { money } from '../../api';

/** The totals of a cart or an order. */
const OrderSummary = ({ order }) => (
  <dl className="totals">
    <div><dt>Subtotal</dt><dd>{money(order.subtotal)}</dd></div>
    {order.discount > 0 && <div><dt>Discount ({order.promo})</dt><dd>−{money(order.discount)}</dd></div>}
    <div><dt>Delivery</dt><dd>Free</dd></div>
    <div className="totals-final"><dt>Total</dt><dd>{money(order.total)}</dd></div>
  </dl>
);

export default OrderSummary;

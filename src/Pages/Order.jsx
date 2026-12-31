import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api, date, money } from '../api';
import OrderSummary from '../Components/OrderSummary/OrderSummary';
import useLoad from '../useLoad';
import NotFound from './NotFound';
import './Orders.scss';

export const PAYMENTS = { cod: 'Cash on delivery', 'test-upi': 'Test UPI payment', 'test-card': 'Test card payment' };

const Order = () => {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { data: order, error, reload } = useLoad(`/orders/${encodeURIComponent(id)}`);
  const [asking, setAsking] = useState(false);
  const [problem, setProblem] = useState('');

  if (error?.status === 404) return <NotFound what="order" />;
  if (error) return <p className="message error">{error.message}</p>;
  if (!order) return <p className="message">Loading…</p>;

  const cancel = async () => {
    setAsking(false);
    try { await api(`/orders/${id}/cancel`, { method: 'POST' }); setProblem(''); } catch (err) { setProblem(err.message); }
    reload();
  };
  const { address } = order;

  return (
    <div className="page">
      <div>
        <h1>{params.get('new') && order.status === 'placed' ? 'Thank you, your order is placed' : `Order ${order._id.slice(-6).toUpperCase()}`}</h1>
        <p>{date(order.createdAt)} <span className={`status status-${order.status}`}>{order.status}</span></p>
      </div>
      <ul className="orders">
        {order.items.map((i) => (
          <li key={`${i.product}-${i.size}`}>
            <img src={i.image} alt="" width="60" height="72" />
            <div><Link to={`/product/${i.product}`}>{i.name}</Link><p className="quiet">Size {i.size}, {i.quantity} × {money(i.price)}</p></div>
          </li>
        ))}
      </ul>
      <div className="form-pair">
        <div>
          <h2>Delivery</h2>
          <p>{address.name}<br />{address.line}<br />{address.city}, {address.state} {address.pin}<br />{address.phone}</p>
          <p className="quiet">{PAYMENTS[order.payment]}</p>
        </div>
        <div><h2>Total</h2><OrderSummary order={order} /></div>
      </div>
      <div>
        <p role="alert" className="error">{problem}</p>
        <div className="order-actions">
          {asking && order.status === 'placed' ? (
            <>
              <strong>Cancel this order?</strong>
              <button type="button" className="button danger" onClick={cancel}>Yes, cancel it</button>
              <button type="button" className="button outline" onClick={() => setAsking(false)}>No, keep it</button>
            </>
          ) : (
            <>
              <Link className="button" to="/orders">All my orders</Link>
              {order.status === 'placed' && <button type="button" className="button outline danger" onClick={() => setAsking(true)}>Cancel order</button>}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Order;

import { Link } from 'react-router-dom';
import { date, money } from '../api';
import useLoad from '../useLoad';
import './Orders.scss';

const Orders = () => {
  const { data: orders, error } = useLoad('/orders');
  if (error) return <p className="message error">{error.message}</p>;
  if (!orders) return <p className="message">Loading…</p>;
  if (!orders.length) return <div className="message"><h1>You have no orders yet</h1><Link className="button" to="/search">See all products</Link></div>;
  return (
    <div className="page">
      <h1>My orders</h1>
      <ul className="orders">
        {orders.map((o) => (
          <li key={o._id}>
            <div className="orders-images">{o.items.slice(0, 3).map((i) => <img key={`${i.product}-${i.size}`} src={i.image} alt="" width="50" height="60" />)}</div>
            <div>
              <Link to={`/orders/${o._id}`}>Order {o._id.slice(-6).toUpperCase()}</Link>
              <p className="quiet">{date(o.createdAt)}, {money(o.total)}</p>
            </div>
            <span className={`status status-${o.status}`}>{o.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Orders;

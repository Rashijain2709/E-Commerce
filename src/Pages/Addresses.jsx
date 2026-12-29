import { Link } from 'react-router-dom';
import { api } from '../api';
import { useShop } from '../Context/ShopContext';
import useLoad from '../useLoad';
import './Orders.scss';

const Addresses = () => {
  const { say } = useShop();
  const { data: addresses, error, reload } = useLoad('/addresses');
  if (error) return <p className="message error">{error.message}</p>;
  if (!addresses) return <p className="message">Loading…</p>;
  if (!addresses.length) return <div className="message"><h1>You have no saved addresses</h1><p>Tick “Save this address” when you check out, and it appears here.</p><Link className="button" to="/search">See all products</Link></div>;

  const remove = async (index) => {
    try { await api('/addresses', { method: 'PUT', body: { items: addresses.filter((_, i) => i !== index) } }); say('Address removed'); } catch (err) { say(err.message); }
    reload();
  };

  return (
    <div className="page">
      <h1>Saved addresses</h1>
      <ul className="orders">
        {addresses.map((a, i) => (
          <li key={`${a.line}-${a.pin}-${a.name}`}>
            <div><strong>{a.name}</strong><p>{a.line}, {a.city}, {a.state} {a.pin}</p><p className="quiet">{a.phone}</p></div>
            <button type="button" className="button outline orders-end" aria-label={`Remove the address of ${a.name}, ${a.line}`} onClick={() => remove(i)}>Remove</button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Addresses;

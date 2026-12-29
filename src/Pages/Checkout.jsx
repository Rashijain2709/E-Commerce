import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, money } from '../api';
import Dropdown from '../Components/Dropdown/Dropdown';
import OrderSummary from '../Components/OrderSummary/OrderSummary';
import { useShop } from '../Context/ShopContext';
import useCartPrice from '../useCartPrice';
import useLoad from '../useLoad';
import { STATES } from '../states';
import { PAYMENTS } from './Order';
import './Checkout.scss';

const FIELDS = [['name', 'Full name', 'name', 60], ['phone', 'Mobile number (+91)', 'tel', 20], ['line', 'Address', 'street-address', 200], ['city', 'City', 'address-level2', 60], ['pin', 'PIN code', 'postal-code', 7]];

const NO_STATE = 'Please choose your state';

const Checkout = () => {
  const { user, cart, promo, emptyCart } = useShop();
  const { priced, error: priceError, refresh } = useCartPrice();
  const [address, setAddress] = useState({ name: user.isDemo ? '' : user.name, phone: '', line: '', city: '', pin: '', state: '' });
  const { data: saved } = useLoad(user.role === 'admin' ? null : '/addresses');
  const [saveAddress, setSaveAddress] = useState(true);
  const [payment, setPayment] = useState('cod');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const checkoutId = useRef(crypto.randomUUID()); // lets the shop spot a repeated order
  const navigate = useNavigate();

  if (user.role === 'admin') return <p className="message">Please use a customer account to place orders.</p>;
  if (!cart.length) return <div className="message"><h1>Your cart is empty</h1><Link className="button" to="/search">See all products</Link></div>;
  if (priceError) return <p className="message error">{priceError.message}</p>;
  if (!priced) return <p className="message">Loading…</p>;

  const submit = async (e) => {
    e.preventDefault();
    if (!address.state) return setError(NO_STATE);
    setBusy(true);
    setError('');
    try {
      const order = await api('/orders', {
        method: 'POST',
        body: { checkoutId: checkoutId.current, items: cart, promo: promo || undefined, address, saveAddress, payment, expectedTotal: priced.total },
      });
      navigate(`/orders/${order._id}?new=1`, { replace: true });
      emptyCart();
    } catch (err) {
      setError(err.message);
      setBusy(false);
      refresh();
    }
  };

  return (
    <div className="page checkout">
      <h1>Checkout</h1>
      <form className="form" onSubmit={submit}>
        <fieldset>
          <legend>Where should it go?</legend>
          {user.isDemo && <p className="quiet">This is a demo, so please use a made-up address.</p>}
          {saved?.length > 0 && (
            <Dropdown
              label="Use a saved address" placeholder="Choose an address" value={saved.findIndex((a) => Object.keys(a).every((key) => a[key] === address[key]))}
              options={saved.map((a, i) => [i, `${a.name}, ${a.line}, ${a.city} ${a.pin}`])} onChange={(i) => { setAddress(saved[i]); setError(''); }}
            />
          )}
          <div className="form-pair">
            {FIELDS.map(([name, label, autoComplete, maxLength]) => (
              <label key={name}>{label}
                <input required name={name} autoComplete={autoComplete} maxLength={maxLength} type={name === 'phone' ? 'tel' : 'text'} inputMode={name === 'pin' ? 'numeric' : undefined} value={address[name]} onChange={(e) => setAddress({ ...address, [name]: e.target.value })} />
              </label>
            ))}
            <Dropdown label="State" placeholder="Choose your state" value={address.state} options={STATES.map((s) => [s, s])} invalid={!address.state && error === NO_STATE} onChange={(state) => { setAddress({ ...address, state }); setError(''); }} />
          </div>
          <label className="check"><input type="checkbox" checked={saveAddress} onChange={(e) => setSaveAddress(e.target.checked)} />Save this address for next time</label>
        </fieldset>
        <fieldset>
          <legend>How would you like to pay?</legend>
          {Object.entries(PAYMENTS).map(([key, name]) => (
            <label key={key} className="check"><input type="radio" name="payment" checked={payment === key} onChange={() => setPayment(key)} />{name}</label>
          ))}
          <p className="quiet">This is a portfolio project. No money is taken and nothing is delivered.</p>
        </fieldset>
        <p role="alert" className="error">{error}</p>
        <button className="button" disabled={busy}>{busy ? 'Placing your order…' : `Place order, ${money(priced.total)}`}</button>
      </form>
      <aside>
        <h2>Your order</h2>
        <ul>
          {priced.items.map((i) => (
            <li key={`${i.product}-${i.size}`}><span>{i.quantity} × {i.name} ({i.size})</span><span>{money(i.price * i.quantity)}</span></li>
          ))}
        </ul>
        <OrderSummary order={priced} />
        <Link to="/cart">Change my cart</Link>
      </aside>
    </div>
  );
};

export default Checkout;

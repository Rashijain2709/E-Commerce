import { useState } from 'react';
import { Link } from 'react-router-dom';
import { money } from '../../api';
import { MAX_QUANTITY, useShop } from '../../Context/ShopContext';
import * as checks from '../../checks';
import useCartPrice from '../../useCartPrice';
import useChecks from '../../useChecks';
import Field from '../Field/Field';
import OrderSummary from '../OrderSummary/OrderSummary';
import './CartItems.scss';

const CartItems = () => {
  const { cart, setQuantity, removeFromCart, setPromo } = useShop();
  const { priced, error } = useCartPrice();
  const [code, setCode] = useState('');
  const { passes, errorOf } = useChecks({ code: checks.filled(code, 'Please enter a promo code first') });

  if (!cart.length) return <div className="message"><h1>Your cart is empty</h1><Link className="button" to="/search">See all products</Link></div>;
  if (error) return <p className="message error">{error.message}</p>;
  if (!priced) return <p className="message">Loading your cart…</p>;

  // Quantities come from the cart itself, so the buttons react at once.
  const items = priced.items.map((i) => ({ ...i, quantity: cart.find((l) => l.product === i.product && l.size === i.size)?.quantity })).filter((i) => i.quantity);
  const wanted = (number) => cart.filter((l) => l.product === number).reduce((sum, l) => sum + l.quantity, 0);
  const tooMany = items.some((i) => wanted(i.product) > i.stock);
  const gone = cart.filter((l) => !priced.items.some((i) => i.product === l.product));

  return (
    <div className="cartitems">
      <h1>Your cart</h1>
      <ul className="cartitems-list">
        {items.map((i) => (
          <li key={`${i.product}-${i.size}`}>
            <img src={i.image} alt="" width="70" height="84" />
            <div className="cartitems-name">
              <Link to={`/product/${i.product}`}>{i.name}</Link>
              <span className="quiet">Size {i.size}, {money(i.price)} each</span>
              {wanted(i.product) > i.stock && <span className="error">{i.stock ? `Only ${i.stock} left` : 'Sold out'}</span>}
            </div>
            <div className="cartitems-quantity">
              <button type="button" aria-label={`One less ${i.name}`} disabled={i.quantity <= 1} onClick={() => setQuantity(i, i.quantity - 1)}>−</button>
              <span>{i.quantity}</span>
              <button type="button" aria-label={`One more ${i.name}`} disabled={i.quantity >= MAX_QUANTITY || wanted(i.product) >= i.stock} onClick={() => setQuantity(i, i.quantity + 1)}>+</button>
            </div>
            <strong>{money(i.price * i.quantity)}</strong>
            <button type="button" className="link cartitems-remove" aria-label={`Remove ${i.name}`} onClick={() => removeFromCart(i)}>Remove</button>
          </li>
        ))}
      </ul>
      {gone.length > 0 && (
        <p className="error">Something in your cart is no longer sold. <button type="button" className="link" onClick={() => gone.forEach(removeFromCart)}>Remove it</button></p>
      )}
      <div className="cartitems-down">
        <form noValidate onSubmit={(e) => { e.preventDefault(); if (passes(e.currentTarget)) setPromo(code.trim()); }}>
          <div className="cartitems-promo">
            <Field label="Promo code (optional)" required={false} name="code" maxLength="20" error={errorOf('code')} value={code} onChange={(e) => setCode(e.target.value)} />
            <button className="button outline">Use code</button>
          </div>
          <p role="status" className={priced.promoError ? 'error' : 'success'}>{priced.promoError ?? (priced.promo && `${priced.promo} is applied`)}</p>
        </form>
        <div>
          <h2>Cart total</h2>
          <OrderSummary order={priced} />
          {tooMany || gone.length
            ? <button type="button" className="button" disabled>Go to checkout</button>
            : <Link className="button" to="/checkout">Go to checkout</Link>}
        </div>
      </div>
    </div>
  );
};

export default CartItems;

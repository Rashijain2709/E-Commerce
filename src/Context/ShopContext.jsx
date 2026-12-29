import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, TOKEN_KEY } from '../api';

export const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

const CART_KEY = 'retail-rush-cart';
export const MAX_QUANTITY = 10;

const savedCart = () => {
  try {
    const cart = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(cart) ? cart : [];
  } catch { return []; }
};

const sameLine = (a, b) => a.product === b.product && a.size === b.size;

const addLine = (cart, line) => {
  const quantity = Math.min((cart.find((l) => sameLine(l, line))?.quantity ?? 0) + line.quantity, MAX_QUANTITY);
  const next = { ...line, quantity };
  return cart.some((l) => sameLine(l, line)) ? cart.map((l) => (sameLine(l, line) ? next : l)) : [...cart, next];
};

const ShopContextProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(!localStorage.getItem(TOKEN_KEY)); // false while a saved login is checked
  const [cart, setCart] = useState(savedCart);
  const [promo, setPromo] = useState('');
  const [notice, setNotice] = useState(null);
  const timer = useRef();

  const say = useCallback((text) => {
    clearTimeout(timer.current);
    setNotice(text);
    timer.current = setTimeout(() => setNotice(null), 3500);
  }, []);

  const forget = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
    setCart([]);
    setPromo('');
  }, []);

  // A returning visitor: the account's own cart wins.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    Promise.all([api('/auth/me'), api('/cart')])
      .then(([me, items]) => { setCart(items); setUser(me); })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    const ended = () => { forget(); say('Your session has ended. Please log in again.'); };
    window.addEventListener('retail-rush-logged-out', ended);
    return () => window.removeEventListener('retail-rush-logged-out', ended);
  }, [forget, say]);

  // Keep the cart in this browser, and in the account when logged in.
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    if (!user) return undefined;
    const wait = setTimeout(() => api('/cart', { method: 'PUT', body: { items: cart } }).catch(() => {}), 400);
    return () => clearTimeout(wait);
  }, [cart, user]);

  const value = useMemo(() => {
    /** `kind` is login, register or demo. Things added before logging in stay in the cart. */
    const enter = async (kind, body) => {
      const session = await api(`/auth/${kind}`, { method: 'POST', body });
      localStorage.setItem(TOKEN_KEY, session.token);
      const saved = await api('/cart');
      setCart((guest) => guest.reduce(addLine, saved));
      setUser(session.user);
      return session.user;
    };
    return {
      user, ready, cart, promo, notice, say, setPromo, enter,
      logout: () => { forget(); say('You are logged out'); },
      addToCart: (line) => setCart((c) => addLine(c, line)),
      setQuantity: (line, quantity) => setCart((c) => c.map((l) => (sameLine(l, line) ? { ...l, quantity } : l))),
      removeFromCart: (line) => setCart((c) => c.filter((l) => !sameLine(l, line))),
      emptyCart: () => { setCart([]); setPromo(''); },
      cartCount: cart.reduce((sum, l) => sum + l.quantity, 0),
    };
  }, [user, ready, cart, promo, notice, say, forget]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;

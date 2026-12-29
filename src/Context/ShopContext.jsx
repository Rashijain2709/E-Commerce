import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { api, TOKEN_KEY } from '../api';

export const ShopContext = createContext(null);
export const useShop = () => useContext(ShopContext);

const CART_KEY = 'retail-rush-cart';
const KNOWN_KEY = 'retail-rush-has-account';
const WISHLIST_KEY = 'retail-rush-wishlist';
/** True once somebody has logged in on this browser. */
export const hasAccount = () => Boolean(localStorage.getItem(KNOWN_KEY));
export const MAX_QUANTITY = 10;

const savedList = (key) => {
  try {
    const list = JSON.parse(localStorage.getItem(key));
    return Array.isArray(list) ? list : [];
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
  const [cart, setCart] = useState(() => savedList(CART_KEY));
  const [wishlist, setWishlist] = useState(() => savedList(WISHLIST_KEY)); // product numbers, newest first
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
    setWishlist([]);
    setPromo('');
  }, []);

  // A returning visitor: the account's own cart and wishlist win.
  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    Promise.all([api('/auth/me'), api('/cart'), api('/wishlist')])
      .then(([me, items, wished]) => { setCart(items); setWishlist(wished); setUser(me); localStorage.setItem(KNOWN_KEY, '1'); })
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

  useEffect(() => {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    if (!user) return undefined;
    const wait = setTimeout(() => api('/wishlist', { method: 'PUT', body: { items: wishlist } }).catch(() => {}), 400);
    return () => clearTimeout(wait);
  }, [wishlist, user]);

  const value = useMemo(() => {
    /** `kind` is login or register. Things added before logging in stay in the cart. */
    const enter = async (kind, body) => {
      const session = await api(`/auth/${kind}`, { method: 'POST', body });
      localStorage.setItem(TOKEN_KEY, session.token);
      localStorage.setItem(KNOWN_KEY, '1');
      const [saved, wished] = await Promise.all([api('/cart'), api('/wishlist')]);
      setCart((guest) => guest.reduce(addLine, saved));
      setWishlist((guest) => [...new Set([...guest, ...wished])].slice(0, 200));
      setUser(session.user);
      return session.user;
    };
    return {
      user, ready, cart, wishlist, promo, notice, say, setPromo, enter,
      logout: () => { forget(); say('You are logged out'); },
      addToCart: (line) => setCart((c) => addLine(c, line)),
      setQuantity: (line, quantity) => setCart((c) => c.map((l) => (sameLine(l, line) ? { ...l, quantity } : l))),
      removeFromCart: (line) => setCart((c) => c.filter((l) => !sameLine(l, line))),
      toggleWish: (number) => setWishlist((w) => (w.includes(number) ? w.filter((n) => n !== number) : [number, ...w].slice(0, 200))),
      emptyCart: () => { setCart([]); setPromo(''); },
      cartCount: cart.reduce((sum, l) => sum + l.quantity, 0),
    };
  }, [user, ready, cart, wishlist, promo, notice, say, forget]);

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};

export default ShopContextProvider;

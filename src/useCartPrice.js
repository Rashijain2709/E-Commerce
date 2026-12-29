import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { useShop } from './Context/ShopContext';

/** Asks the shop for today's names, prices and stock of everything in the cart. */
const useCartPrice = () => {
  const { cart, promo } = useShop();
  const [state, setState] = useState({ priced: null, error: null });
  const [round, setRound] = useState(0);
  useEffect(() => {
    const stop = new AbortController();
    api('/cart/price', { method: 'POST', body: { items: cart, promo: promo || undefined }, signal: stop.signal })
      .then((priced) => setState({ priced, error: null }))
      .catch((error) => { if (error.name !== 'AbortError') setState((s) => ({ ...s, error })); });
    return () => stop.abort();
  }, [cart, promo, round]);
  const refresh = useCallback(() => setRound((r) => r + 1), []);
  return { ...state, refresh };
};

export default useCartPrice;

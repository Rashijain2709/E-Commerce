import { useShop } from '../../Context/ShopContext';
import './Heart.scss';

/** Adds a product to the wishlist, or takes it out. With `text` it is a full button. */
const Heart = ({ product, text = false }) => {
  const { wishlist, toggleWish, say } = useShop();
  const wished = wishlist.includes(product.number);
  const toggle = () => {
    toggleWish(product.number);
    say(wished ? `${product.name} is off your wishlist` : `${product.name} is on your wishlist`);
  };
  return (
    <button type="button" className={text ? 'button outline heart-button' : 'heart'} aria-pressed={wished} aria-label={text ? undefined : `Wishlist: ${product.name}`} onClick={toggle}>
      <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20Z" /></svg>
      {text && (wished ? 'On your wishlist' : 'Add to wishlist')}
    </button>
  );
};

export default Heart;

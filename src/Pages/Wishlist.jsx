import { Link } from 'react-router-dom';
import Item from '../Components/Item/Item';
import '../Components/ProductGrid/ProductGrid.scss';
import { useShop } from '../Context/ShopContext';
import useLoad from '../useLoad';

const Wishlist = () => {
  const { ready, user, wishlist } = useShop();
  const { data: products, error } = useLoad(ready && wishlist.length ? `/products/list?numbers=${wishlist.join(',')}` : null);
  if (!ready) return <p className="message">Loading…</p>;
  if (!wishlist.length) return <div className="message"><h1>Your wishlist is empty</h1><p>Tap the heart on a product to keep it here.</p><Link className="button" to="/search">See all products</Link></div>;
  if (error) return <p className="message error">{error.message}</p>;
  return (
    <div className="page">
      <h1>My wishlist</h1>
      {!user && <p>This list is kept on this device only. <Link to="/login?next=/wishlist">Log in</Link> to see it everywhere.</p>}
      <div className="product-grid">
        {products ? products.map((p) => <Item key={p.number} product={p} />) : wishlist.slice(0, 8).map((n) => <div key={n} className="product-placeholder" />)}
      </div>
    </div>
  );
};

export default Wishlist;

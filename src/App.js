import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './Components/Navbar/Navbar';
import Footer from './Components/Footer/Footer';
import Shop from './Pages/Shop';
import ShopCategory from './Pages/ShopCategory';
import Product from './Pages/Product';
import Cart from './Pages/Cart';
import Checkout from './Pages/Checkout';
import LoginSignup from './Pages/LoginSignup';
import Orders from './Pages/Orders';
import Order from './Pages/Order';
import Admin from './Pages/Admin';
import Wishlist from './Pages/Wishlist';
import Coupons from './Pages/Coupons';
import Help from './Pages/Help';
import Addresses from './Pages/Addresses';
import NotFound from './Pages/NotFound';
import { useShop } from './Context/ShopContext';

/** Sends visitors to the login page, and brings them back afterwards. */
const Private = ({ admin, children }) => {
  const { user, ready } = useShop();
  const { pathname } = useLocation();
  if (!ready) return <p className="message">Loading…</p>;
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(pathname)}`} replace />;
  if (admin && user.role !== 'admin') return <Navigate to="/" replace />;
  return children;
};

const App = () => {
  const { pathname } = useLocation();
  const { notice, user } = useShop();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <>
      {user?.isDemo && (
        <p className="demo-bar">
          {user.role === 'admin' ? 'You are looking around as the demo admin. Changes are not saved.' : 'You are using a demo account. It deletes itself after 24 hours.'}
        </p>
      )}
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Shop />} />
          <Route path="/mens" element={<ShopCategory key="men" category="men" title="Men" />} />
          <Route path="/womens" element={<ShopCategory key="women" category="women" title="Women" />} />
          <Route path="/kids" element={<ShopCategory key="kid" category="kid" title="Kids" />} />
          <Route path="/search" element={<ShopCategory key="search" title="All products" />} />
          <Route path="/product/:productID" element={<Product />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<LoginSignup />} />
          <Route path="/checkout" element={<Private><Checkout /></Private>} />
          <Route path="/orders" element={<Private><Orders /></Private>} />
          <Route path="/orders/:id" element={<Private><Order /></Private>} />
          <Route path="/admin" element={<Private admin><Admin /></Private>} />
          <Route path="/wishlist" element={<Wishlist />} />
          <Route path="/help" element={<Help />} />
          <Route path="/coupons" element={<Coupons />} />
          <Route path="/addresses" element={<Private><Addresses /></Private>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
      <div className="notice" role="status">{notice && <p>{notice}</p>}</div>
    </>
  );
};

export default App;

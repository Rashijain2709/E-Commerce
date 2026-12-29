import { Link, NavLink } from 'react-router-dom';
import { useShop } from '../../Context/ShopContext';
import Logo from '../Logo/Logo';
import ProfileMenu from '../ProfileMenu/ProfileMenu';
import SearchBar from '../SearchBar/SearchBar';
import './Navbar.scss';

const LINKS = [['/womens', 'Women'], ['/mens', 'Men'], ['/kids', 'Kids'], ['/search', 'All']];

const Navbar = () => {
  const { cartCount, wishlist } = useShop();
  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link className="nav-logo" to="/"><Logo /></Link>
        <nav aria-label="Main">
          {LINKS.map(([to, name]) => <NavLink key={to} to={to} end>{name}</NavLink>)}
        </nav>
        <SearchBar />
        <div className="nav-actions">
          <ProfileMenu />
          <NavLink className="nav-action" to="/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M12 20S4 15 4 9.3A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 8 2.3C20 15 12 20 12 20Z" /></svg>
            Wishlist{wishlist.length > 0 && <span>{wishlist.length}</span>}
          </NavLink>
          <NavLink className="nav-action" to="/cart" aria-label={`Cart, ${cartCount} items`}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M4 8h16l-1 13H5zM8 10V7a4 4 0 0 1 8 0v3" /></svg>
            Cart{cartCount > 0 && <span>{cartCount}</span>}
          </NavLink>
        </div>
      </div>
    </header>
  );
};

export default Navbar;

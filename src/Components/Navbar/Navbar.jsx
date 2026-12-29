import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useShop } from '../../Context/ShopContext';
import Logo from '../Logo/Logo';
import SearchBar from '../SearchBar/SearchBar';
import './Navbar.scss';

const LINKS = [['/', 'Home'], ['/womens', 'Women'], ['/mens', 'Men'], ['/kids', 'Kids'], ['/search', 'All']];

const Navbar = () => {
  const { user, cartCount, logout } = useShop();
  const navigate = useNavigate();

  return (
    <header className="navbar">
      <Link className="nav-logo" to="/"><Logo /></Link>
      <SearchBar />
      <div className="nav-account">
        {user ? (
          <>
            {user.role === 'admin' ? <NavLink to="/admin">Admin</NavLink> : <NavLink to="/orders">My orders</NavLink>}
            <button type="button" className="link" onClick={() => { logout(); navigate('/'); }}>Log out</button>
          </>
        ) : <NavLink to="/login">Log in</NavLink>}
        <Link className="nav-cart" to="/cart" aria-label={`Cart, ${cartCount} items`}>
          <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M4 8h16l-1 13H5zM8 10V7a4 4 0 0 1 8 0v3" /></svg>
          <span>{cartCount}</span>
        </Link>
      </div>
      <nav aria-label="Main">
        {LINKS.map(([to, name]) => <NavLink key={to} to={to} end>{name}</NavLink>)}
      </nav>
    </header>
  );
};

export default Navbar;

import { Link } from 'react-router-dom';
import Logo from '../Logo/Logo';
import './Footer.scss';

const Footer = () => (
  <footer className="footer">
    <div>
      <Logo name />
      <nav aria-label="Footer">
        <Link to="/womens">Women</Link>
        <Link to="/mens">Men</Link>
        <Link to="/kids">Kids</Link>
        <Link to="/orders">My orders</Link>
        <Link to="/wishlist">Wishlist</Link>
        <Link to="/coupons">Coupons</Link>
      </nav>
      <p>
        A portfolio project by <a href="https://rashi-jain-portfolio.vercel.app/">Rashi Jain</a>. Nothing here is really sold.{' '}
        <a href="https://github.com/Rashijain2709/E-Commerce">View the code</a>
      </p>
    </div>
  </footer>
);

export default Footer;

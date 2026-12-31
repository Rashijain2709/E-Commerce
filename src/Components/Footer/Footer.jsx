import { Link } from 'react-router-dom';
import './Footer.scss';

const SHOP = [['Women', '/womens'], ['Men', '/mens'], ['Kids', '/kids'], ['New in', '/search?sort=newest'], ['All products', '/search']];
const HELP = [['Contact us', '/help#contact'], ['Track orders', '/orders'], ['Delivery', '/help#delivery'], ['Payment', '/help#payment'], ['Cancellation', '/help#cancellation'], ['Privacy', '/help#privacy']];
const ACCOUNT = [['Wishlist', '/wishlist'], ['Cart', '/cart'], ['Coupons', '/coupons'], ['Saved addresses', '/addresses']];
const SEARCHES = [
  'T-shirts for men', 'Shirts for men', 'Jeans for men', 'Boys T-shirts', 'Boys shirts', 'Suits', 'Sarees', 'Kurtas for women', 'Kurtas for men', 'Lehengas', 'Sherwanis', 'Dresses', 'Ethnic wear', 'Kids ethnic wear', 'Hoodies', 'Men jackets', 'Women tops', 'Blouses',
  'Sweatshirts', 'Winter wear', 'Black jackets', 'Navy kurta', 'Pink lehenga', 'Tops under 1000', 'Ethnic wear under 2000', 'Kids jackets',
];

const Links = ({ title, items }) => (
  <nav aria-label={title}>
    <h2>{title}</h2>
    <ul>{items.map(([name, to]) => <li key={to}><Link to={to}>{name}</Link></li>)}</ul>
  </nav>
);

const Footer = () => (
  <footer className="footer">
    <div>
      <div className="footer-top">
        <Links title="Online shopping" items={SHOP} />
        <Links title="Help" items={HELP} />
        <Links title="Your account" items={ACCOUNT} />
        <div>
          <h2>Keep in touch</h2>
          <p className="footer-social">
            <a href="https://www.linkedin.com/in/rjrashi2709/" aria-label="Rashi Jain on LinkedIn"><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" aria-hidden="true"><path fillRule="evenodd" d="M4 2h16a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Zm1.5 7.5v9h3v-9Zm1.5-4.5a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4ZM10 9.5v9h3v-4.7c0-1.3.6-2 1.7-2s1.5.8 1.5 2.1v4.6h3v-5.2c0-2.6-1.3-4-3.4-4-1.3 0-2.2.6-2.8 1.5V9.5Z" /></svg></a>
            <a href="https://github.com/Rashijain2709" aria-label="Rashi Jain on GitHub"><svg viewBox="0 0 16 16" width="28" height="28" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" /></svg></a>
          </p>
        </div>
        <ul className="footer-promises">
          <li><svg viewBox="0 0 48 48" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" aria-hidden="true"><path d="M3 12h26v22H3zM29 20h9l7 7v7H29z" /><circle cx="13" cy="36" r="4" fill="#fff" /><circle cx="36" cy="36" r="4" fill="#fff" /></svg><p><strong>Free delivery</strong> on every order, with no minimum</p></li>
          <li><svg viewBox="0 0 48 48" width="46" height="46" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M41 24A17 17 0 1 1 35 11M36 4v8h-8M18 18l12 12M30 18 18 30" /></svg><p><strong>Cancel for free</strong> any time before your order is shipped</p></li>
        </ul>
      </div>

      <section className="footer-searches">
        <h2>Popular searches</h2>
        <ul>{SEARCHES.map((q) => <li key={q}><Link to={`/search?q=${encodeURIComponent(q.toLowerCase())}`}>{q}</Link></li>)}</ul>
      </section>

      <div className="footer-end">
        <p>Need help? <Link to="/help#contact"><strong>Contact us</strong></Link></p>
        <p>© {new Date().getFullYear()} Retail Rush. All rights reserved.</p>
        <p className="quiet">Portfolio project by <a href="https://rashi-jain-portfolio.vercel.app/">Rashi Jain</a>, no real orders. <a href="https://github.com/Rashijain2709/E-Commerce">View the code</a></p>
      </div>
    </div>
  </footer>
);

export default Footer;

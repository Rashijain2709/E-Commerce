import { Link } from 'react-router-dom';
import './Hero.scss';

const DOORS = [['Women', '/womens', 5], ['Men', '/mens', 24], ['Kids', '/kids', 27]];

const Hero = () => (
  <section className="hero">
    <div className="hero-inner">
      <div className="hero-text">
        <h1>Clothes for the whole family</h1>
        <p>Jackets, tops and hoodies, with free delivery and cash on delivery across India.</p>
        <Link className="button marigold" to="/search?sort=newest">See what is new</Link>
      </div>
      <div className="hero-doors">
        {DOORS.map(([name, to, image]) => (
          <Link key={to} to={to}><span><img src={`/products/${image}.png`} alt="" width="350" height="418" /></span>{name}</Link>
        ))}
      </div>
    </div>
  </section>
);

export default Hero;

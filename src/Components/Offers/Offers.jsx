import { Link } from 'react-router-dom';
import './Offers.scss';

const Offers = () => (
  <section className="offers">
    <div>
      <h2>Shop by budget</h2>
      <p>Pick an amount and see everything that fits it.</p>
    </div>
    <ul>
      {['750', '1,000', '1,500', '2,000'].map((amount) => (
        <li key={amount}><Link to={`/search?max=${amount.replace(',', '')}`}>Up to <strong>₹{amount}</strong></Link></li>
      ))}
    </ul>
  </section>
);

export default Offers;

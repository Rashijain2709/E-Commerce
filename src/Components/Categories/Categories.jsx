import { Link } from 'react-router-dom';
import { money } from '../../api';
import './Categories.scss';

const Categories = ({ types }) => (
  <section className="categories">
    <h2>Shop by category</h2>
    <ul>
      {types
        ? <>{types.map(({ name, image, from }) => (
          <li key={name}><Link to={`/search?type=${name}`}><img src={image} alt="" width="350" height="418" loading="lazy" /><strong>{name}</strong><span>From {money(from)}</span></Link></li>
        ))}<li><Link className="categories-all" to="/search">See all products</Link></li></>
        : Array.from({ length: 12 }, (_, i) => <li key={i} className="categories-empty" />)}
    </ul>
  </section>
);

export default Categories;

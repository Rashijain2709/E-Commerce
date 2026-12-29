import { Link } from 'react-router-dom';
import Item from '../Item/Item';
import './ProductGrid.scss';

/** A titled row of products. With no products yet, it holds the space so the page doesn't jump. */
const ProductGrid = ({ title, more, products, count = 4 }) => (
  <section className="product-section">
    <div className="product-section-head"><h2>{title}</h2>{more && <Link to={more}>See all</Link>}</div>
    <div className="product-grid">
      {products
        ? products.map((p) => <Item key={p.number} product={p} />)
        : Array.from({ length: count }, (_, i) => <div key={i} className="product-placeholder" />)}
    </div>
  </section>
);

export default ProductGrid;

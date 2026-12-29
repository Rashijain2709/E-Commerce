import { Link } from 'react-router-dom';
import Heart from '../Heart/Heart';
import Price from '../Price/Price';
import './Item.scss';

const Item = ({ product }) => (
  <div className="item">
    <Link to={`/product/${product.number}`}>
      <span className="item-image"><img src={product.image} alt="" width="350" height="418" loading="lazy" /></span>
      <span className="item-name">{product.name}</span>
      <Price product={product} />
      {product.stock === 0 && <span className="item-sold-out">Sold out</span>}
    </Link>
    <Heart product={product} />
  </div>
);

export default Item;

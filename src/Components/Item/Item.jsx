import { Link } from 'react-router-dom';
import Price from '../Price/Price';
import './Item.scss';

const Item = ({ product }) => (
  <Link className="item" to={`/product/${product.number}`}>
    <span className="item-image"><img src={product.image} alt="" width="350" height="418" loading="lazy" /></span>
    <span className="item-name">{product.name}</span>
    <Price product={product} />
    {product.stock === 0 && <span className="item-sold-out">Sold out</span>}
  </Link>
);

export default Item;

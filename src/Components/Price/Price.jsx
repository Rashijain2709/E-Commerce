import { money } from '../../api';

/** Price, MRP and how much is saved. */
const Price = ({ product: { price, oldPrice } }) => (
  <span className="price">
    <strong>{money(price)}</strong>
    {oldPrice > price && <><span className="price-mrp">MRP <s>{money(oldPrice)}</s></span><span className="price-off">{Math.floor((1 - price / oldPrice) * 100)}% off</span></>}
  </span>
);

export default Price;

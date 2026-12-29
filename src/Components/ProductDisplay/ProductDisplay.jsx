import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MAX_QUANTITY, useShop } from '../../Context/ShopContext';
import { FieldError, Star } from '../Field/Field';
import Heart from '../Heart/Heart';
import Price from '../Price/Price';
import Stars from '../Stars/Stars';
import './ProductDisplay.scss';

const ProductDisplay = ({ product }) => {
  const { addToCart, cart, say } = useShop();
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : null);
  const [error, setError] = useState('');
  const inCart = cart.filter((l) => l.product === product.number).reduce((sum, l) => sum + l.quantity, 0);

  const add = () => {
    if (!size) return setError('Please choose a size first');
    const line = cart.find((l) => l.product === product.number && l.size === size);
    if (inCart >= product.stock || line?.quantity >= MAX_QUANTITY) return setError('You already have all we can offer in your cart');
    setError('');
    addToCart({ product: product.number, size, quantity: 1 });
    return say(`${product.name} (${size}) is in your cart`);
  };

  return (
    <section className="product-display">
      <img className="product-display-image" src={product.image} alt={product.name} width="350" height="418" />
      <div className="product-display-info">
        <h1>{product.name}</h1>
        <p className="product-display-rating">
          {product.reviewCount ? <><Stars rating={product.rating} /> {product.rating} ({product.reviewCount})</> : 'No reviews yet'}
        </p>
        <div className="product-display-price"><Price product={product} /><p className="quiet">Includes all taxes. Free delivery.</p></div>
        <p>{product.description}</p>
        <fieldset>
          <legend>{product.sizes.length === 1 ? 'Size' : <>Choose a size<Star /></>}</legend>
          {product.sizes.map((s) => (
            <label key={s}>
              <input type="radio" name="size" value={s} checked={size === s} onChange={() => { setSize(s); setError(''); }} />
              <span>{s}</span>
            </label>
          ))}
        </fieldset>
        <div role="alert">{error && <FieldError>{error}</FieldError>}</div>
        <div className="product-display-actions">
          <button type="button" className="button marigold" disabled={!product.stock} onClick={add}>{product.stock ? 'Add to cart' : 'Sold out'}</button>
          <Heart product={product} text />
          {inCart > 0 && <Link to="/cart">Go to cart ({inCart})</Link>}
        </div>
        {product.stock > 0 && product.stock <= 5 && <p>Only {product.stock} left</p>}
      </div>
    </section>
  );
};

export default ProductDisplay;

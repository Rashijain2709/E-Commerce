import { useShop } from '../../Context/ShopContext';
import COUPONS from '../../coupons';
import './CouponStrip.scss';

/** One coupon. The button puts it on the cart, so nobody has to remember the code. */
const CouponStrip = ({ coupon: { code, title, text } = COUPONS[0] }) => {
  const { promo, setPromo, say } = useShop();
  const used = promo === code;
  return (
    <section className="coupon" aria-label={`Coupon ${code}`}>
      <span className="coupon-code">{code}</span>
      <div><strong>{title}</strong><p>{text}</p></div>
      <button type="button" className="button" disabled={used} onClick={() => { setPromo(code); say(`${code} will be used in your cart`); }}>{used ? 'Added to your cart' : 'Use this coupon'}</button>
    </section>
  );
};

export default CouponStrip;

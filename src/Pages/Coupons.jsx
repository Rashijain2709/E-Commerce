import CouponStrip from '../Components/CouponStrip/CouponStrip';
import COUPONS from '../coupons';

const Coupons = () => (
  <div className="page">
    <h1>Coupons</h1>
    {COUPONS.map((coupon) => <CouponStrip key={coupon.code} coupon={coupon} />)}
  </div>
);

export default Coupons;

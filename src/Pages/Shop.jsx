import Categories from '../Components/Categories/Categories';
import CouponStrip from '../Components/CouponStrip/CouponStrip';
import Hero from '../Components/Hero/Hero';
import NewsLetter from '../Components/NewsLetter/NewsLetter';
import Offers from '../Components/Offers/Offers';
import ProductGrid from '../Components/ProductGrid/ProductGrid';
import useLoad from '../useLoad';

const Shop = () => {
  const { data, error } = useLoad('/products/featured');
  return (
    <>
      <Hero />
      <CouponStrip />
      {!error && <Categories types={data?.types} />}
      {error ? <p className="message error">{error.message}</p> : <ProductGrid title="New in" more="/search?sort=newest" products={data?.latest} count={8} />}
      <Offers />
      {!error && <ProductGrid title="Popular tops for women" more="/womens" products={data?.popular} />}
      <NewsLetter />
    </>
  );
};

export default Shop;

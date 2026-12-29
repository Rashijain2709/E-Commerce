import { useParams } from 'react-router-dom';
import BreadCrum from '../Components/BreadCrums/BreadCrum';
import DescriptionBox from '../Components/DescriptionBox/DescriptionBox';
import ProductDisplay from '../Components/ProductDisplay/ProductDisplay';
import ProductGrid from '../Components/ProductGrid/ProductGrid';
import useLoad from '../useLoad';
import NotFound from './NotFound';

const Product = () => {
  const { productID } = useParams();
  const { data, error, loading, reload } = useLoad(`/products/${encodeURIComponent(productID)}`);
  if (loading) return <p className="message">Loading…</p>;
  if (error?.status === 404) return <NotFound what="product" />;
  if (error) return <p className="message error">{error.message}</p>;
  return (
    <div key={data.product.number}>
      <BreadCrum product={data.product} />
      <ProductDisplay product={data.product} />
      <DescriptionBox product={data.product} onReviewed={reload} />
      <ProductGrid title="Related products" products={data.related} />
    </div>
  );
};

export default Product;

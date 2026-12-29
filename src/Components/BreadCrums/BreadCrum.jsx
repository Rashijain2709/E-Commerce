import { Link } from 'react-router-dom';

const CATEGORIES = { men: ['Men', '/mens'], women: ['Women', '/womens'], kid: ['Kids', '/kids'] };

const BreadCrum = ({ product }) => {
  const [name, path] = CATEGORIES[product.category];
  return (
    <nav className="breadcrum" aria-label="Breadcrumb">
      <Link to="/">Home</Link> /{' '}
      <Link to={path}>{name}</Link> /{' '}
      <span>{product.name}</span>
    </nav>
  );
};

export default BreadCrum;

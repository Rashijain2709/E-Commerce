import { Link } from 'react-router-dom';

const NotFound = ({ what = 'page' }) => (
  <div className="message">
    <h1>We could not find this {what}</h1>
    <Link className="button" to="/search">See all products</Link>
  </div>
);

export default NotFound;

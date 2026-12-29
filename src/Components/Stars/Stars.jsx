/** Shows a rating such as 4.5 as filled stars. */
const Stars = ({ rating }) => (
  <span className="stars" role="img" aria-label={`${rating} out of 5 stars`} style={{ '--fill': `${(rating / 5) * 100}%` }}>★★★★★</span>
);

export default Stars;

/** The ribbon R. It stands alone in the header, and next to the name where there is room. */
const Logo = ({ name = false }) => (
  <span className="logo"><img src="/logo.svg" alt={name ? '' : 'Retail Rush'} width="44" height="44" />{name && 'Retail Rush'}</span>
);

export default Logo;

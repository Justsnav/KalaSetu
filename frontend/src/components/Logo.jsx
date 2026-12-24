/** Wordmark: brush "Kala" running into a poster "SETU". Size it with text-*. */
const Logo = ({ className = "", accent = "text-(--bar-accent)" }) => (
  <span role="img" aria-label="KalaSetu" className={`inline-flex items-baseline whitespace-nowrap ${className}`}>
    <span aria-hidden="true" className={`-mr-[0.06em] -rotate-6 font-brush text-[1.05em] ${accent}`}>Kala</span>
    <span aria-hidden="true" className="font-display">Setu</span>
  </span>
);

export default Logo;

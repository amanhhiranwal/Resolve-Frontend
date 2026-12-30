import s from './Brand.module.css';

// The Makerspace Masters wordmark, set in type, with the brand's three dots.
export default function Brand({ large }) {
  return (
    <div className={`${s.brand} ${large ? s.large : ''}`} role="img" aria-label="Makerspace Masters">
      <span className={s.name}>Makerspace</span>
      <span className={s.sub}>Masters<i /><i /><i /></span>
    </div>
  );
}

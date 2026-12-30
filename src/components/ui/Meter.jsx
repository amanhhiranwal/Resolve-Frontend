import s from './Meter.module.css';

// A thin progress bar with its percentage, for rows and cards.
export default function Meter({ percent, label = 'Progress' }) {
  if (percent == null) return <span className={s.none}>No steps yet</span>;
  return (
    <span className={s.meter} role="img" aria-label={`${label}: ${percent}%`}>
      <span className={s.track}><span className={percent === 100 ? s.full : s.fill} style={{ width: `${percent}%` }} /></span>
      <span className={s.value}>{percent}%</span>
    </span>
  );
}

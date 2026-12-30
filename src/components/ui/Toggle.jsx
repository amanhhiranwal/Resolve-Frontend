import s from './Toggle.module.css';

// Reusable on/off switch.
export default function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`${s.toggle} ${checked ? s.on : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span className={s.knob} />
    </button>
  );
}

import s from './ColorSwatches.module.css';
import Icon from './Icon.jsx';
import { brand } from '../../colors.js';

// A row of brand colours. `none` adds a leading "no colour" choice (value ''),
// labelled with the given text; `noneColor` shows the colour it falls back to.
export default function ColorSwatches({ value, colors, onChange, label = 'Colour', none, noneColor }) {
  const v = brand(value);
  return (
    <div className={s.row} role="group" aria-label={label}>
      {none && (
        <button type="button" className={`${s.none} ${!v ? s.noneOn : ''}`} aria-pressed={!v} onClick={() => onChange('')}>
          {noneColor && <span className={s.dot} style={{ background: brand(noneColor) }} />}{none}
        </button>
      )}
      {colors.map((c) => (
        <button key={c.hex} type="button" className={s.swatch} style={{ background: c.hex, color: window.RLBlocks?.inkFor(c.hex) }}
          aria-label={`${label}: ${c.name}`} aria-pressed={v === c.hex} title={c.name} onClick={() => onChange(c.hex)}>
          {v === c.hex && <Icon name="check" size={18} strokeWidth={3} />}
        </button>
      ))}
    </div>
  );
}

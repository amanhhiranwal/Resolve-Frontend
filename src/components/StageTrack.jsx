import s from './StageTrack.module.css';
import Icon from './ui/Icon.jsx';
import { ROLE_LABELS } from '../format.js';

const STATE_TEXT = { done: 'finished', now: 'happening now', next: 'still to come' };

// A project's whole route through the workflow, with the current step marked.
export default function StageTrack({ track }) {
  return (
    <ol className={s.track}>
      {track.map((stage) => (
        <li key={stage.id} className={s[stage.state]} aria-current={stage.state === 'now' ? 'step' : undefined}>
          <span className={s.mark}>{stage.state === 'done' && <Icon name="check" size={13} strokeWidth={3.4} />}</span>
          <span className={s.name}>{stage.name}<small>{ROLE_LABELS[stage.role]}<span className={s.hidden}>, {STATE_TEXT[stage.state]}</span></small></span>
        </li>
      ))}
    </ol>
  );
}

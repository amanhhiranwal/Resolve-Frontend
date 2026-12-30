import s from './Status.module.css';
import { ROLE_LABELS } from '../../format.js';

// Where a project is in the workflow: a dot, the step's name and whose step it is.
export default function Status({ stage, role = true }) {
  return (
    <span className={s.status}>
      <i className={stage.isFinal ? s.done : s.active} />
      {stage.name}{role && !stage.isFinal && ` (${ROLE_LABELS[stage.role]})`}
    </span>
  );
}

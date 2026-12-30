import s from './Bars.module.css';
import { ROLE_LABELS, count, formatDay } from '../../format.js';

// How many projects are in each step, in workflow order.
export function StageBars({ stages }) {
  const most = Math.max(1, ...stages.map((stage) => stage.count));
  return (
    <ul className={s.rows}>
      {stages.map((stage) => (
        <li key={stage.id}>
          <span className={s.name}>{stage.name}{!stage.isFinal && <small>{ROLE_LABELS[stage.role]}</small>}</span>
          <span className={s.lane}>
            <span className={stage.isFinal ? s.doneBar : s.bar} style={{ width: `${(stage.count / most) * 100}%` }} />
            <span className={s.number}>{stage.count}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

// Steps finished in each week, oldest first.
export function WeekColumns({ weeks }) {
  const most = Math.max(1, ...weeks.map((w) => w.done));
  return (
    <ol className={s.weeks}>
      {weeks.map((week, i) => (
        <li key={week.start} title={`Week of ${formatDay(week.start)}: ${count(week.done, 'step')} finished`}>
          <span className={s.number}>{week.done}</span>
          <span className={s.column} style={{ height: `${(week.done / most) * 130}px` }} />
          <span className={s.week}>{i === weeks.length - 1 ? 'This week' : formatDay(week.start)}</span>
        </li>
      ))}
    </ol>
  );
}

import s from './DueDate.module.css';
import { formatDay } from '../format.js';

export default function DueDate({ day, overdue }) {
  if (!day) return null;
  return overdue ? <strong className={s.late}>Overdue, was due {formatDay(day)}</strong> : <span>Due {formatDay(day)}</span>;
}

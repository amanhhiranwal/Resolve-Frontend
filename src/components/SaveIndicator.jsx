import s from './SaveIndicator.module.css';
import { useCourse } from '../state/CourseContext.jsx';

const TEXT = { idle: 'All changes saved', saving: 'Saving…', saved: 'All changes saved', error: 'Not saved yet. Trying again…' };

export default function SaveIndicator() {
  const { saveStatus } = useCourse();
  if (!TEXT[saveStatus]) return null; // the page shows a full message instead
  return <span role="status" className={`${s.ind} ${saveStatus === 'error' ? s.error : ''}`}>{TEXT[saveStatus]}</span>;
}

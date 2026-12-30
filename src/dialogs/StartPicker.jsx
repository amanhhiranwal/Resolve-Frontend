import { useEffect, useState } from 'react';
import s from './StartPicker.module.css';
import Cover from '../components/ui/Cover.jsx';
import { listCourseTemplates } from '../api.js';

const EMPTY = [
  { id: 'course', name: 'Empty course', about: 'Several lessons, with a cover and an outline.' },
  { id: 'microlearning', name: 'Empty microlearning', about: 'One lesson on one page, for a single idea.' }
];
const GROUPS = [['course', 'Course templates'], ['microlearning', 'Microlearning templates']];

function outline({ lessons, size }) {
  if (size === 'microlearning') return 'One lesson';
  const quizzes = lessons.filter((l) => l.kind === 'quiz').length;
  return `${lessons.length - quizzes} lessons${quizzes ? ' and a test' : ''}`;
}

// The first step of a new project: what to start from. Calls onPick({ id, name }).
export default function StartPicker({ onPick }) {
  const [templates, setTemplates] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { listCourseTemplates().then(setTemplates).catch((err) => setError(err.message)); }, []);

  return (
    <div>
      <div className={s.empties}>
        {EMPTY.map((start) => (
          <button key={start.id} type="button" className={s.empty} onClick={() => onPick(start)}>
            <strong>{start.name}</strong><span>{start.about}</span>
          </button>
        ))}
      </div>
      {error && <div className="rl-error" role="alert">Couldn’t load the templates. {error}</div>}
      {templates && GROUPS.map(([size, title]) => (
        <section key={size}>
          <h3 className={s.group}>{title}</h3>
          <div className={s.grid}>
            {templates.filter((t) => t.size === size).map((t) => (
              <button key={t.id} type="button" className={s.card} onClick={() => onPick(t)}>
                <Cover className={s.art} seed={t.name} color={t.settings.accent} />
                <strong>{t.name}</strong>
                <span>{t.about}</span>
                <small>{outline(t)}</small>
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

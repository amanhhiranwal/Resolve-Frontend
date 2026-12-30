import { useEffect, useState } from 'react';
import s from './MyWork.module.css';
import { getMyWork } from '../api.js';
import Gauge from '../components/charts/Gauge.jsx';
import DueDate from '../components/DueDate.jsx';
import Cover from '../components/ui/Cover.jsx';
import { count, formatWait, joinNames, ROLE_LABELS } from '../format.js';
import { Link } from '../router.jsx';

const whoHasIt = (p) => (p.people.length ? joinNames(p.people) : `the ${ROLE_LABELS[p.role]} role, with nobody on the team yet`);

function NowRow({ project: p, isFirst }) {
  return (
    <li className={isFirst ? s.first : undefined}>
      {isFirst && <span className={s.start}>Start here</span>}
      <Link to={'/projects/' + p.id} className={s.now}>
        <Cover className={s.cover} seed={p.id} color={p.color} />
        <span className={s.what}>
          <strong>{p.name}</strong>
          <span>{p.stage}, waiting {formatWait(p.waitingDays)}</span>
          <DueDate day={p.dueDate} overdue={p.overdue} />
        </span>
        {p.lastMove?.note && (
          <span className={`${s.note} ${p.lastMove.direction === 'back' ? s.changes : ''}`}>
            <b>{p.lastMove.by}{p.lastMove.direction === 'back' && ' asked for changes'}</b>{p.lastMove.note}
          </span>
        )}
      </Link>
    </li>
  );
}

// Home for everyone who does steps in the workflow: what needs them now, what is coming,
// and how much of their share is done.
export default function MyWork() {
  const [work, setWork] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { getMyWork().then(setWork).catch((err) => setError(err.message)); }, []);

  if (error) return <main className="rl-page"><div className="rl-error" role="alert">{error}</div></main>;
  if (!work) return <div className="rl-loading">Loading…</div>;
  const { summary, now, later, finished } = work;

  return (
    <main className={`rl-page ${s.page}`}>
      <div className={s.lists}>
        <h1>{now.length ? `${count(now.length, 'project')} ${now.length === 1 ? 'needs' : 'need'} you now` : 'Nothing needs you right now'}</h1>
        {now.length > 0
          ? <ul className={s.list}>{now.map((p, i) => <NowRow key={p.id} project={p} isFirst={i === 0 && now.length > 1} />)}</ul>
          : <p className={s.calm}>{later.length ? 'Projects appear here when they reach your step.' : 'New work is given out automatically and appears here.'}</p>}

        {now.length > 1 && <p className={s.order}>In order: what is due soonest, then what has waited longest.</p>}

        {later.length > 0 && (
          <section>
            <h2>Coming to you later</h2>
            <ul className={s.plain}>
              {later.map((p) => (
                <li key={p.id}>
                  <Link to={'/projects/' + p.id}>{p.name}</Link>
                  <span>{count(p.stepsBefore, 'step')} before yours. Now with {whoHasIt(p)}.</span>
                </li>
              ))}
            </ul>
          </section>
        )}
        {finished.length > 0 && (
          <section>
            <h2>Your part is done</h2>
            <ul className={s.plain}>
              {finished.map((p) => (
                <li key={p.id}><Link to={'/projects/' + p.id}>{p.name}</Link><span>{p.isFinal ? p.stage : `Now with ${whoHasIt(p)}`}</span></li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <aside className={s.progress}>
        <Gauge percent={summary.percent} title="Your steps finished" detail={`${summary.done} done, ${summary.left} left`} />
        <Link to="/reports">See your full report</Link>
      </aside>
    </main>
  );
}

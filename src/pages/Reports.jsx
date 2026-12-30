import { useCallback, useEffect, useMemo, useState } from 'react';
import s from './Reports.module.css';
import { getReport } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import { StageBars, WeekColumns } from '../components/charts/Bars.jsx';
import Gauge from '../components/charts/Gauge.jsx';
import { ROLE_LABELS, count, formatDuration } from '../format.js';
import Activity from './reports/Activity.jsx';
import { holdUp } from './reports/filters.js';
import People from './reports/People.jsx';
import Projects from './reports/Projects.jsx';
import t from './reports/reports.module.css';

const TABS = [['overview', 'Overview'], ['projects', 'Projects'], ['people', 'People'], ['activity', 'Activity']];

// How the work is going: for everyone (Super Admin) or for one person.
export default function Reports() {
  const { user } = useAuth();
  const isAdmin = user.role === 'superAdmin';
  const [personId, setPersonId] = useState('');
  const [tab, setTab] = useState('overview');
  const [filters, setFilters] = useState(Projects.NO_FILTERS); // of the projects, kept between tabs
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true; // ignore an answer that arrives after another person was chosen
    setError('');
    getReport(personId).then((r) => current && setReport(r)).catch((err) => current && setError(err.message));
    return () => { current = false; };
  }, [personId]);

  const openPerson = useCallback((id) => { setPersonId(id); setTab('overview'); window.scrollTo(0, 0); }, []);

  const onTime = useMemo(() => {
    const dated = report?.projects.filter((p) => p.dueDate && !p.isFinal) || [];
    const late = dated.filter((p) => p.overdue).length;
    return { percent: dated.length ? Math.round(((dated.length - late) / dated.length) * 100) : null, late, dated: dated.length };
  }, [report]);

  if (error) return <main className="rl-page"><div className="rl-error" role="alert">{error}</div></main>;
  if (!report) return <div className="rl-loading">Loading…</div>;

  const { summary, totals, person } = report;
  const isMe = person?.id === user.id;
  const tabs = TABS.filter(([id]) => id !== 'people' || report.people.length > 0);
  const open = tabs.some(([id]) => id === tab) ? tab : 'overview';
  const show = (state) => { setFilters({ ...Projects.NO_FILTERS, state }); setTab('projects'); };
  const attention = report.projects.filter((p) => holdUp(p)).length;
  const facts = [
    [person ? 'Waiting now' : 'Projects in progress', summary.now],
    ['Steps left', summary.left],
    ['Times sent back', summary.sentBack],
    ['Average time per step', formatDuration(summary.averageDays)]
  ];

  return (
    <main className="rl-page">
      <div className="rl-page-head">
        <h1>{!person ? 'Reports' : isMe ? 'Your report' : person.name}</h1>
        <div className={s.controls}>
          {isAdmin && (
            <select className="rl-field" aria-label="Whose report" value={personId} onChange={(e) => setPersonId(e.target.value)}>
              <option value="">Everyone</option>
              {report.choices.map((p) => <option key={p.id} value={p.id}>{p.name} ({ROLE_LABELS[p.role]})</option>)}
            </select>
          )}
        </div>
      </div>
      <div className={t.tabs} role="tablist">
        {tabs.map(([id, name]) => <button key={id} type="button" role="tab" aria-selected={open === id} onClick={() => setTab(id)}>{name}</button>)}
      </div>

      {open === 'projects' && <Projects report={report} filters={filters} onFilter={setFilters} />}
      {open === 'people' && <People people={report.people} uncredited={summary.uncredited} onOpen={openPerson} />}
      {open === 'activity' && <Activity personId={isAdmin ? personId : ''} />}
      {open === 'overview' && <>
      <section className={s.gauges} aria-label="Summary">
        <Gauge percent={summary.percent} title={person ? 'Steps finished' : 'Work finished'} detail={`${count(summary.done, 'step')} done, ${summary.left} left`} />
        <Gauge percent={totals.percentCompleted} title="Courses completed" detail={`${totals.completed} of ${totals.projects}`} />
        <Gauge percent={onTime.percent} title="On schedule" detail={onTime.dated ? `${onTime.late} of ${onTime.dated} with a due date ${onTime.late === 1 ? 'is' : 'are'} late` : 'No open project has a due date'} />
      </section>
      <dl className={s.facts}>
        {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
      {attention > 0 && <p className={s.attention}><strong>{count(attention, 'project')} {attention === 1 ? 'needs' : 'need'} attention.</strong> <button type="button" className={t.link} onClick={() => show('held')}>See which</button></p>}

      <div className={s.charts}>
        <section>
          <h2>{isMe ? 'Where your projects are' : 'Where projects are'}</h2>
          <StageBars stages={report.stages} />
        </section>
        <section>
          <h2>Steps finished each week</h2>
          <WeekColumns weeks={report.weeks} />
        </section>
      </div>
      </>}
    </main>
  );
}

import { useMemo } from 'react';
import s from './reports.module.css';
import DueDate from '../../components/DueDate.jsx';
import Button from '../../components/ui/Button.jsx';
import Meter from '../../components/ui/Meter.jsx';
import { downloadCsv } from '../../download.js';
import { ROLE_LABELS, count, formatDay, formatDuration, formatTime, joinNames } from '../../format.js';
import { Link } from '../../router.jsx';
import DataTable from './DataTable.jsx';
import { STATES, filterProjects, holdUp } from './filters.js';

const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-CA') : null);
const teamOf = (p, role) => p.team.filter((t) => t.role === role).map((t) => t.name).join(', ');
const COLUMNS = [
  { label: 'Project', value: (p) => p.name, cell: (p) => <><Link to={'/projects/' + p.id} className={s.project}>{p.name}</Link><small>{p.module}</small></> },
  { label: 'Module', value: (p) => p.module, csvOnly: true },
  { label: 'Progress', value: (p) => p.percent, cell: (p) => <div className={s.meter}><Meter percent={p.percent} label={`Progress of ${p.name}`} /></div> },
  { label: 'Step', value: (p) => p.stage },
  { label: 'With', value: (p) => (p.isFinal ? '' : p.people.join(', ') || 'Nobody'), cell: (p) => (p.isFinal ? '' : p.people.length ? joinNames(p.people) : 'Nobody') },
  ...['SME', 'QA', 'ID_CC'].map((role) => ({ label: ROLE_LABELS[role], value: (p) => teamOf(p, role), csvOnly: true })),
  { label: 'Days at this step', num: true, value: (p) => (p.isFinal ? null : p.waitingDays) },
  { label: 'Sent back', num: true, value: (p) => p.sentBack },
  { label: 'Steps done', value: (p) => p.done, csvOnly: true },
  { label: 'Steps left', value: (p) => p.left, csvOnly: true },
  { label: 'Created', value: (p) => day(p.createdAt), cell: (p) => formatDay(day(p.createdAt)) },
  { label: 'Due', value: (p) => p.dueDate, cell: (p) => (p.isFinal ? p.dueDate && formatDay(p.dueDate) : <DueDate day={p.dueDate} overdue={p.overdue} />) },
  { label: 'Completed', value: (p) => day(p.completedAt), csvOnly: true },
  { label: 'Needs attention', value: holdUp, cell: (p) => holdUp(p) && !p.overdue && <strong className={s.flag}>{holdUp(p)}</strong> }
];
// Projects that are held up come first, then the longest waiting. Finished ones go last.
const heldUpFirst = (a, b) => a.isFinal - b.isFinal || !!holdUp(b) - !!holdUp(a) || b.waitingDays - a.waitingDays;

// Every step the project went through: who did it, how long it took, and what they wrote.
function History({ project: p }) {
  return (
    <ol className={s.history}>
      <li><b>Created</b><span>{formatTime(p.createdAt)}</span></li>
      {p.log.map((step, i) => (
        <li key={i} className={step.direction === 'back' ? s.back : undefined}>
          <b>{step.step} {step.direction === 'back' ? '← sent back to' : '→'} {step.to}</b>
          <span>{step.by || 'Someone'}, {formatTime(step.at)}. {step.days < 1 / 24 ? 'Took under 1 hour' : `Took ${formatDuration(step.days)}`}.</span>
          {step.note && <q>{step.note}</q>}
        </li>
      ))}
      {!p.isFinal && <li><b>Now at {p.stage}</b><span>With {p.people.length ? joinNames(p.people) : 'nobody yet'}, {p.waitingDays < 1 ? 'since today' : `for ${count(p.waitingDays, 'day')}`}.</span></li>}
    </ol>
  );
}

const NO_FILTERS = { search: '', state: '', stage: '', module: '', from: '', to: '' };

export default function Projects({ report, filters, onFilter }) {
  const { projects, stages } = report;
  const set = (changes) => onFilter({ ...filters, ...changes });
  const found = useMemo(() => filterProjects(projects, filters), [projects, filters]);
  const modules = useMemo(() => [...new Set(projects.map((p) => p.module))].sort(), [projects]);
  const isFiltering = Object.values(filters).some(Boolean);
  const select = (key, label, options) => (
    <select className="rl-field" aria-label={label} value={filters[key]} onChange={(e) => set({ [key]: e.target.value })}>
      {options.map(([value, name]) => <option key={value} value={value}>{name}</option>)}
    </select>
  );
  return (
    <section>
      <div className={s.filters}>
        <input type="search" className={`rl-field ${s.search}`} aria-label="Search projects" placeholder="Search by project, module, person or note" value={filters.search} onChange={(e) => set({ search: e.target.value })} />
        {select('state', 'State', STATES)}
        {select('stage', 'Step', [['', 'Any step'], ...stages.map((stage) => [stage.name, stage.name])])}
        {select('module', 'Module', [['', 'Any module'], ...modules.map((name) => [name, name])])}
        <label>Created from <input type="date" className="rl-field" value={filters.from} onChange={(e) => set({ from: e.target.value })} /></label>
        <label>to <input type="date" className="rl-field" value={filters.to} onChange={(e) => set({ to: e.target.value })} /></label>
      </div>
      <div className={s.found}>
        <span role="status">{isFiltering ? `${found.length} of ${count(projects.length, 'project')}` : count(projects.length, 'project')}</span>
        {isFiltering && <button type="button" className={s.link} onClick={() => onFilter(NO_FILTERS)}>Clear filters</button>}
        <Button disabled={!found.length} onClick={() => downloadCsv(`projects-${day(new Date())}.csv`, COLUMNS, found)}>Download these</Button>
      </div>
      {found.length ? <DataTable columns={COLUMNS} rows={found} start={heldUpFirst} detail={(p) => <History project={p} />} />
        : <p className={s.footnote}>{projects.length ? 'No projects match. Try fewer words or clear the filters.' : 'No projects yet.'}</p>}
    </section>
  );
}
Projects.NO_FILTERS = NO_FILTERS;

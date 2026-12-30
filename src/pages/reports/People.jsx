import { useMemo, useState } from 'react';
import s from './reports.module.css';
import Button from '../../components/ui/Button.jsx';
import Meter from '../../components/ui/Meter.jsx';
import { downloadCsv } from '../../download.js';
import { ROLE_LABELS, count, formatDuration, formatTime } from '../../format.js';
import DataTable from './DataTable.jsx';
import { matchesWords } from './filters.js';

// What everyone has done and has to do. Opens on the busiest person, which is also who the
// automatic assignment passes over.
export default function People({ people, uncredited, onOpen }) {
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const columns = useMemo(() => [
    { label: 'Person', value: (p) => p.name, cell: (p) => <button type="button" className={`${s.link} ${s.project}`} onClick={() => onOpen(p.id)}>{p.name}</button> },
    { label: 'Role', value: (p) => ROLE_LABELS[p.role] },
    { label: 'Waiting now', num: true, value: (p) => p.now },
    { label: 'Overdue', num: true, value: (p) => p.late },
    { label: 'Steps left', num: true, value: (p) => p.left },
    { label: 'Steps done', num: true, value: (p) => p.done },
    { label: 'Progress %', value: (p) => p.percent, cell: (p) => <div className={s.meter}><Meter percent={p.percent} label={`Progress of ${p.name}`} /></div> },
    { label: 'Sent back', num: true, value: (p) => p.sentBack },
    { label: 'Average days per step', num: true, value: (p) => (p.averageDays == null ? null : Number(p.averageDays.toFixed(2))), cell: (p) => (p.averageDays == null ? '–' : formatDuration(p.averageDays)) },
    { label: 'Last finished a step', value: (p) => p.lastFinished, cell: (p) => (p.lastFinished ? formatTime(p.lastFinished) : '–') }
  ], [onOpen]);
  const found = people.filter((p) => (!role || p.role === role) && matchesWords(search, p.name, ROLE_LABELS[p.role]));
  const busiestFirst = (a, b) => b.now - a.now || b.left - a.left;
  return (
    <section>
      <div className={s.filters}>
        <input type="search" className={`rl-field ${s.search}`} aria-label="Search people" placeholder="Search by name or role" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className="rl-field" aria-label="Role" value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Any role</option>
          {[...new Set(people.map((p) => p.role))].map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
        </select>
      </div>
      <div className={s.found}>
        <span role="status">{count(found.length, 'person').replace('persons', 'people')}</span>
        <Button disabled={!found.length} onClick={() => downloadCsv(`people-${new Date().toLocaleDateString('en-CA')}.csv`, columns, found)}>Download these</Button>
      </div>
      {found.length ? <DataTable columns={columns} rows={found} start={busiestFirst} /> : <p className={s.footnote}>Nobody matches.</p>}
      {uncredited > 0 && (
        <p className={s.footnote}>{count(uncredited, 'finished step')} can’t be credited to a person, because the work was done before this workflow was set up or by someone whose account was deleted.</p>
      )}
    </section>
  );
}

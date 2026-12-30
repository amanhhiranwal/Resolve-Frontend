import { useEffect, useState } from 'react';
import s from './reports.module.css';
import { searchActivity } from '../../api.js';
import Button from '../../components/ui/Button.jsx';
import { useToast } from '../../components/ui/Toast.jsx';
import { downloadCsv } from '../../download.js';
import { ROLE_LABELS, count, formatTime } from '../../format.js';
import { Link } from '../../router.jsx';

const PAGE = 50;
const MOST = 5000; // what the server gives at once
const KINDS = [
  ['', 'Everything'], ['forward', 'Sent on'], ['back', 'Sent back'], ['assigned', 'Given out automatically'],
  ['comment', 'Comments'], ['created', 'Projects created'], ['exported', 'Downloads'], ['moved', 'Moved by a workflow change']
];
function describe(e) {
  if (e.type === 'status') return `${e.direction === 'back' ? 'Sent back' : e.direction === 'moved' ? 'Moved by a workflow change' : 'Sent on'}: ${e.from} → ${e.to}`;
  if (e.type === 'assigned') return `Got it automatically: ${e.message}`;
  return { created: 'Created the project', comment: 'Commented', exported: 'Downloaded the course' }[e.type] || e.type;
}
const noteOf = (e) => (e.type === 'assigned' ? '' : e.message);
const COLUMNS = [
  { label: 'When', value: (e) => new Date(e.at).toLocaleString('sv-SE') }, { label: 'Person', value: (e) => e.by }, { label: 'Role', value: (e) => ROLE_LABELS[e.role] },
  { label: 'What happened', value: describe }, { label: 'Project', value: (e) => e.project }, { label: 'Module', value: (e) => e.module }, { label: 'Note', value: noteOf }
];

// Everything that happened, searched on the server because it only ever grows.
export default function Activity({ personId }) {
  const toast = useToast();
  const [filters, setFilters] = useState({ search: '', kind: '', from: '', to: '' });
  const [result, setResult] = useState(null); // { total, entries }
  const [error, setError] = useState('');
  const set = (changes) => setFilters({ ...filters, ...changes });

  // Waits for a pause in the typing, and ignores answers to an earlier question.
  useEffect(() => {
    let current = true;
    const timer = setTimeout(() => searchActivity({ ...filters, person: personId, limit: PAGE })
      .then((r) => { if (current) { setResult(r); setError(''); } })
      .catch((err) => current && setError(err.message)), 250);
    return () => { current = false; clearTimeout(timer); };
  }, [filters, personId]);

  const more = () => searchActivity({ ...filters, person: personId, limit: PAGE, offset: result.entries.length })
    .then((next) => setResult((now) => {
      const known = new Set(now.entries.map((e) => e.id)); // something new may have pushed the list down
      return { total: next.total, entries: [...now.entries, ...next.entries.filter((e) => !known.has(e.id))] };
    })).catch((err) => toast(err.message, { error: true }));
  const download = () => searchActivity({ ...filters, person: personId, limit: MOST })
    .then(({ entries, total }) => {
      downloadCsv(`activity-${new Date().toLocaleDateString('en-CA')}.csv`, COLUMNS, entries);
      if (total > MOST) toast(`Only the newest ${MOST} of ${total} were downloaded. Choose fewer days to get the rest.`);
    }).catch((err) => toast(err.message, { error: true }));

  return (
    <section>
      <div className={s.filters}>
        <input type="search" className={`rl-field ${s.search}`} aria-label="Search activity" placeholder="Search by project, person, step or note" maxLength={200} value={filters.search} onChange={(e) => set({ search: e.target.value })} />
        <select className="rl-field" aria-label="What happened" value={filters.kind} onChange={(e) => set({ kind: e.target.value })}>
          {KINDS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <label>From <input type="date" className="rl-field" value={filters.from} onChange={(e) => set({ from: e.target.value })} /></label>
        <label>to <input type="date" className="rl-field" value={filters.to} onChange={(e) => set({ to: e.target.value })} /></label>
      </div>
      {error && <div className="rl-error" role="alert">{error}</div>}
      {result && (
        <>
          <div className={s.found}>
            <span role="status">{count(result.total, 'entry').replace('entrys', 'entries')}</span>
            <Button disabled={!result.total} onClick={download}>Download these</Button>
          </div>
          {result.entries.length ? (
            <div className="rl-scroll">
              <table className="rl-table">
                <thead><tr><th>When</th><th>Person</th><th>What happened</th><th>Project</th><th>Note</th></tr></thead>
                <tbody>
                  {result.entries.map((e) => (
                    <tr key={e.id}>
                      <td className={s.when}>{formatTime(e.at)}</td>
                      <td>{e.by}<small>{ROLE_LABELS[e.role]}</small></td>
                      <td className={e.direction === 'back' ? s.back : undefined}>{describe(e)}</td>
                      <td><Link to={'/projects/' + e.projectId} className={s.project}>{e.project}</Link><small>{e.module}</small></td>
                      <td className={s.noteCell}>{noteOf(e)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className={s.footnote}>Nothing found. Try fewer words or other days.</p>}
          {result.entries.length < result.total && <p><Button onClick={more}>Show more</Button></p>}
        </>
      )}
    </section>
  );
}

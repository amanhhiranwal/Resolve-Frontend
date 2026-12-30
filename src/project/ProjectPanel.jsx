import { useEffect, useState } from 'react';
import s from './ProjectPanel.module.css';
import { addComment, addToTeam, listPeopleChoices, removeFromTeam } from '../api.js';
import StageTrack from '../components/StageTrack.jsx';
import Button, { IconButton } from '../components/ui/Button.jsx';
import { Drawer } from '../components/ui/Modal.jsx';
import { ROLE_LABELS, formatDay, formatTime, joinNames } from '../format.js';

function describe(entry) {
  if (entry.type === 'status') {
    if (entry.direction === 'moved') return `changed the workflow, which moved this from “${entry.from}” to “${entry.to}”`;
    return `${entry.direction === 'back' ? 'sent this back' : 'moved this'} from “${entry.from}” to “${entry.to}”`;
  }
  if (entry.type === 'assigned') return `got this automatically for “${entry.message}”, having the least work`;
  return { created: 'created the project', exported: 'downloaded the course', comment: 'commented' }[entry.type];
}

function Team({ project, busy, run }) {
  const [people, setPeople] = useState([]);
  const canManage = project.can.manage;
  useEffect(() => { if (canManage) listPeopleChoices().then(setPeople).catch(() => {}); }, [canManage]);

  const rolesWhere = (automatic) => project.openRoles.filter((r) => r.automatic === automatic).map((r) => ROLE_LABELS[r.role]);
  const missing = rolesWhere(false);
  const later = rolesWhere(true);
  const addable = people.filter((p) => !project.team.some((t) => t.id === p.id));
  return (
    <section className={s.section}>
      <h3 className={s.sectionTitle}>Team</h3>
      {missing.length > 0 && (
        <div className="rl-error">
          There is nobody with the {joinNames(missing)} role on this team, so the project will stop at their step.
        </div>
      )}
      {later.length > 0 && <p className={s.due}>{joinNames(later)}: picked automatically when it gets there, by who has the least work.</p>}
      <ul className={s.members}>
        {project.team.map((m) => (
          <li key={m.id} className={s.member}>
            <span><strong>{m.name}</strong><small>{ROLE_LABELS[m.role]}</small></span>
            {canManage && <IconButton icon="close" label={`Take ${m.name} off the team`} disabled={busy} onClick={() => run(() => removeFromTeam(project.id, m.id))} />}
          </li>
        ))}
      </ul>
      {canManage && addable.length > 0 && (
        <select className="rl-field" aria-label="Add someone to the team" value="" disabled={busy} onChange={(e) => run(() => addToTeam(project.id, e.target.value))}>
          <option value="">Add someone to the team</option>
          {addable.map((p) => <option key={p.id} value={p.id}>{p.name} ({ROLE_LABELS[p.role]})</option>)}
        </select>
      )}
    </section>
  );
}

// Everything around the course: where it is, who's on it, and what has happened.
export default function ProjectPanel({ project, onChange, onClose }) {
  const [comment, setComment] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  // Runs a request that answers with the updated project.
  const run = async (action) => {
    setBusy(true);
    setError('');
    try {
      onChange(await action());
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };
  const submitComment = async (e) => {
    e.preventDefault();
    if (await run(() => addComment(project.id, comment))) setComment('');
  };

  return (
    <Drawer title={project.name} onClose={onClose}>
      <div className={s.sections}>
        {error && <div className="rl-error" role="alert">{error}</div>}
        <section className={s.section}>
          <StageTrack track={project.track} />
          {project.dueDate && <p className={s.due}>Due {formatDay(project.dueDate)}</p>}
          {project.description && <p className={s.notes}>{project.description}</p>}
        </section>

        <Team project={project} busy={busy} run={run} />

        <section className={s.section}>
          <h3 className={s.sectionTitle}>Comments and history</h3>
          <form onSubmit={submitComment} className={s.comment}>
            <textarea className="rl-field" rows={2} maxLength={2000} aria-label="Comment" placeholder="Write a comment for the team" value={comment} onChange={(e) => setComment(e.target.value)} />
            <Button type="submit" disabled={busy || !comment.trim()}>Comment</Button>
          </form>
          <ul className={s.activity}>
            {project.activity.map((a) => (
              <li key={a.id}>
                <strong>{a.by}</strong> {describe(a)}
                {a.message && a.type !== 'assigned' && <p className={a.direction === 'back' ? s.changes : ''}>{a.message}</p>}
                <small>{formatTime(a.at)}</small>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Drawer>
  );
}

import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { moveProject } from '../api.js';
import { ROLE_LABELS, joinNames } from '../format.js';
import { navigate } from '../router.jsx';
import fs from '../dialogs/FormBits.module.css';

// `project` is how it is after the move, so it names whoever was picked.
function outcome(move, project) {
  if (move.to.isFinal) return 'Course completed.';
  const people = project.team.filter((person) => person.role === move.to.role).map((person) => person.name);
  const receiver = people.length ? `${joinNames(people)} (${ROLE_LABELS[move.to.role]})` : ROLE_LABELS[move.to.role];
  return `${move.kind === 'back' ? 'Sent back to' : 'Sent to'} ${receiver}.`;
}

// What the signed-in person can do with a project at its current step. Each button hands
// the project to the next (or a previous) step, with a note for whoever gets it.
// `before` runs first, for example to save the course.
export default function MoveButtons({ project, before }) {
  const [move, setMove] = useState(null); // the move being confirmed
  const moves = [...project.can.moves].sort((a, b) => a.kind.localeCompare(b.kind)); // the main action goes last
  return (
    <>
      {moves.map((m) => (
        <Button key={m.id} variant={m.kind === 'forward' ? 'primary' : 'default'} onClick={() => setMove(m)}>{m.label}</Button>
      ))}
      {move && <MoveModal project={project} move={move} before={before} onClose={() => setMove(null)} />}
    </>
  );
}

function MoveModal({ project, move, before, onClose }) {
  const toast = useToast();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const { to } = move;
  const isBack = move.kind === 'back';

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await before?.();
      const moved = await moveProject(project.id, move.id, note.trim());
      toast(outcome(move, moved));
      navigate('/');
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const receivers = to.people.length ? joinNames(to.people) : null;
  return (
    <Modal title={move.label} onClose={onClose}>
      <form onSubmit={submit} className={fs.form}>
        <p className={fs.lead}>
          {to.isFinal ? <><strong>{project.name}</strong> will be marked “{to.name}” and can be downloaded for your LMS.</>
            : receivers ? <><strong>{receivers}</strong> will find this in My work, at the step “{to.name}”.</>
              : to.role === 'superAdmin' ? <>A Super Admin does the next step, “{to.name}”.</>
                : to.automatic ? <>The next step is “{to.name}”. It goes to the {ROLE_LABELS[to.role]} person with the least work.</>
                  : <>The next step, “{to.name}”, is for {ROLE_LABELS[to.role]}, and nobody has that role yet. It waits there until someone does.</>}
        </p>
        <label className={fs.field}>
          <span>{isBack ? 'What needs to change?' : 'Note (optional)'}</span>
          <textarea className="rl-field" rows={4} maxLength={2000} required={isBack} value={note} onChange={(e) => setNote(e.target.value)}
            placeholder={isBack ? 'Be specific, so it only has to come back once' : 'Anything they should know'} />
        </label>
        {error && <div className="rl-error" role="alert">{error}</div>}
        <div className={fs.actions}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy}>{busy ? 'Sending…' : move.label}</Button>
        </div>
      </form>
    </Modal>
  );
}

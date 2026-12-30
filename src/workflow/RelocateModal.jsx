import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { count } from '../format.js';
import fs from '../dialogs/FormBits.module.css';

// Asks where projects should go when their step was deleted.
export default function RelocateModal({ deleted, stages, onSave, onClose }) {
  const [choices, setChoices] = useState(() => Object.fromEntries(deleted.map((d) => [d.id, stages[0].id])));
  const submit = (e) => { e.preventDefault(); onSave(choices); };
  return (
    <Modal title="Where should these projects go?" onClose={onClose}>
      <form onSubmit={submit} className={fs.form}>
        <p className={fs.lead}>You deleted {deleted.length === 1 ? 'a step' : 'steps'} with projects in. Choose the step they continue from.</p>
        {deleted.map((d) => (
          <label key={d.id} className={fs.field}>
            <span>{count(d.count, 'project')} in “{d.name}”</span>
            <select className="rl-field" value={choices[d.id]} onChange={(e) => setChoices({ ...choices, [d.id]: e.target.value })}>
              {stages.map((stage) => <option key={stage.id} value={stage.id}>{stage.name}</option>)}
            </select>
          </label>
        ))}
        <div className={fs.actions}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit">Move them and save</Button>
        </div>
      </form>
    </Modal>
  );
}

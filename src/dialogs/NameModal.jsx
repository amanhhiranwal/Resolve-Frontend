import { useState } from 'react';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import ColorSwatches from '../components/ui/ColorSwatches.jsx';
import { ACCENTS } from '../colors.js';
import fs from './FormBits.module.css';

// Names a module or sub-module, new or existing. Passing `color` also offers a colour.
export default function NameModal({ title, name: oldName = '', color: oldColor, submitLabel = 'Save', onSave, onClose }) {
  const hasColor = oldColor !== undefined;
  const [name, setName] = useState(oldName);
  const [color, setColor] = useState(oldColor || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSave(hasColor ? { name, color } : name);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form onSubmit={submit} className={fs.form}>
        <label className={fs.field}>
          <span>Name</span>
          <input className="rl-field" maxLength={200} value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        {hasColor && (
          <div className={fs.field}>
            <span>Colour</span>
            <ColorSwatches label="Module colour" none="None" value={color} colors={ACCENTS} onChange={setColor} />
            <small className={fs.hint}>Its courses use this colour unless they have their own.</small>
          </div>
        )}
        {error && <div className="rl-error" role="alert">{error}</div>}
        <div className={fs.actions}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}

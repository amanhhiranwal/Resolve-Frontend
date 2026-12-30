import { useState } from 'react';
import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import fs from './FormBits.module.css';

// Asks before deleting something that can't be brought back. `onConfirm` may return a
// promise; if it fails, the reason is shown here and the dialog stays open.
export default function ConfirmModal({ title, message, confirmLabel = 'Delete', onConfirm, onClose }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };
  return (
    <Modal title={title} onClose={onClose}>
      <div className={fs.form}>
        <p className={fs.lead}>{message}</p>
        {error && <div className="rl-error" role="alert">{error}</div>}
        <div className={fs.actions}>
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button variant="dangerSolid" onClick={confirm} disabled={busy}>{busy ? 'Deleting…' : confirmLabel}</Button>
        </div>
      </div>
    </Modal>
  );
}

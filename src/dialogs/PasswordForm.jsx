import { useState } from 'react';
import Button from '../components/ui/Button.jsx';
import { changePassword } from '../api.js';
import fs from './FormBits.module.css';

const MIN_LENGTH = 10;

// Changes the signed-in person's password. `children` are extra buttons beside the main one.
export default function PasswordForm({ onDone, submitLabel, children }) {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onDone(await changePassword(current, next));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={fs.form}>
      <label className={fs.field}>
        <span>Current password</span>
        <input type="password" autoComplete="current-password" className="rl-field" value={current} onChange={(e) => setCurrent(e.target.value)} required />
      </label>
      <label className={fs.field}>
        <span>New password, at least {MIN_LENGTH} characters</span>
        <input type="password" autoComplete="new-password" minLength={MIN_LENGTH} className="rl-field" value={next} onChange={(e) => setNext(e.target.value)} required />
      </label>
      {error && <div className="rl-error" role="alert">{error}</div>}
      <div className={fs.actions}>
        {children}
        <Button variant="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : submitLabel}</Button>
      </div>
    </form>
  );
}

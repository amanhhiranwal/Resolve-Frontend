import { useEffect, useState } from 'react';
import s from './People.module.css';
import { createPerson, deletePerson, listPeople, resetPassword, updatePerson } from '../api.js';
import { useAuth } from '../auth/AuthContext.jsx';
import Button, { IconButton } from '../components/ui/Button.jsx';
import Modal from '../components/ui/Modal.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import ConfirmModal from '../dialogs/ConfirmModal.jsx';
import { ROLES, ROLE_LABELS } from '../format.js';
import fs from '../dialogs/FormBits.module.css';

// A temporary password that is easy to read out: no letters that look like digits.
function temporaryPassword() {
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789';
  const random = crypto.getRandomValues(new Uint32Array(12));
  return [...random].map((n) => letters[n % letters.length]).join('').replace(/(.{4})(?=.)/g, '$1-');
}

const RoleOptions = () => ROLES.map((role) => <option key={role} value={role}>{ROLE_LABELS[role]}</option>);

// Adds someone (`person` is null) or gives an existing person a new temporary password.
function PersonModal({ person, onSaved, onClose }) {
  const [form, setForm] = useState({ name: '', email: '', role: 'SME', password: temporaryPassword() });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const field = (name) => ({ value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await (person ? resetPassword(person.id, form.password) : createPerson(form));
      onSaved(person ? `New password set for ${person.name}.` : `Added ${form.name}.`);
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <Modal title={person ? `New password for ${person.name}` : 'Add a person'} onClose={onClose}>
      <form onSubmit={submit} className={fs.form}>
        {!person && (
          <>
            <label className={fs.field}><span>Name</span><input className="rl-field" maxLength={100} autoComplete="off" {...field('name')} required /></label>
            <label className={fs.field}><span>Email</span><input className="rl-field" type="email" autoComplete="off" {...field('email')} required /></label>
            <label className={fs.field}><span>Role</span><select className="rl-field" {...field('role')}><RoleOptions /></select></label>
          </>
        )}
        <label className={fs.field}>
          <span>Temporary password</span>
          <input className="rl-field" minLength={10} autoComplete="off" spellCheck={false} {...field('password')} required />
          <small className={fs.hint}>Copy it now and give it to them yourself. They choose their own when they sign in.</small>
        </label>
        {error && <div className="rl-error" role="alert">{error}</div>}
        <div className={fs.actions}>
          <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : person ? 'Set password' : 'Add person'}</Button>
        </div>
      </form>
    </Modal>
  );
}

// Accounts and roles. Super Admin only.
export default function People() {
  const { user } = useAuth();
  const toast = useToast();
  const [people, setPeople] = useState(null);
  const [error, setError] = useState('');
  const [dialog, setDialog] = useState(null);
  const closeDialog = () => setDialog(null);

  const reload = () => listPeople().then(setPeople).catch((err) => setError(err.message));
  useEffect(() => { reload(); }, []);

  const saved = (message) => { reload(); toast(message); };
  const changeRole = async (person, role) => {
    try {
      await updatePerson(person.id, { role });
      saved(`${person.name} is now ${ROLE_LABELS[role]}.`);
    } catch (err) {
      toast(err.message, { error: true });
    }
  };
  const remove = (person) => setDialog(
    <ConfirmModal title={`Delete ${person.name}`} onClose={closeDialog}
      message="They will be signed out and taken off every team. Projects they created and their history are kept."
      onConfirm={() => deletePerson(person.id).then(() => saved(`Deleted ${person.name}.`))} />);

  if (error) return <main className="rl-page"><div className="rl-error" role="alert">{error}</div></main>;
  if (!people) return <div className="rl-loading">Loading…</div>;

  return (
    <main className="rl-page">
      <div className="rl-page-head">
        <h1>People</h1>
        <Button variant="primary" onClick={() => setDialog(<PersonModal onSaved={saved} onClose={closeDialog} />)}>Add person</Button>
      </div>
      <div className="rl-scroll">
        <table className="rl-table">
          <thead><tr><th>Name</th><th>Email</th><th>Role</th><th aria-label="Actions" /></tr></thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id}>
                <td><strong className={s.name}>{p.name}</strong>{p.mustChangePassword && <small>Has a temporary password</small>}</td>
                <td className={s.email}>{p.email}</td>
                <td>
                  {p.id === user.id ? ROLE_LABELS[p.role] : (
                    <select className={`rl-field ${s.role}`} aria-label={`Role of ${p.name}`} value={p.role} onChange={(e) => changeRole(p, e.target.value)}><RoleOptions /></select>
                  )}
                </td>
                <td className={s.actions}>
                  {p.id !== user.id && (
                    <>
                      <Button variant="ghost" onClick={() => setDialog(<PersonModal person={p} onSaved={saved} onClose={closeDialog} />)}>New password</Button>
                      <IconButton icon="trash" variant="danger" label={`Delete ${p.name}`} onClick={() => remove(p)} />
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {dialog}
    </main>
  );
}

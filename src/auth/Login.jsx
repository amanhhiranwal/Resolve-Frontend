import { useState } from 'react';
import s from './Login.module.css';
import { useAuth } from './AuthContext.jsx';
import Button from '../components/ui/Button.jsx';
import Brand from '../components/ui/Brand.jsx';
import Cover from '../components/ui/Cover.jsx';
import Modal from '../components/ui/Modal.jsx';
import { TextInput } from '../components/ui/Field.jsx';

// The email and password form. With `email` set, only the password is asked for.
function SignInForm({ email: knownEmail, children }) {
  const { login } = useAuth();
  const [email, setEmail] = useState(knownEmail || '');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className={s.fields}>
      {children}
      <label className={s.field} hidden={!!knownEmail}>
        <span>Email</span>
        <TextInput type="email" autoComplete="username" autoFocus={!knownEmail} value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className={s.field}>
        <span>Password</span>
        <TextInput type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      </label>
      {error && <div className="rl-error" role="alert">{error}</div>}
      <Button variant="primary" type="submit" className={s.submit} disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
    </form>
  );
}

export default function Login() {
  return (
    <div className={s.screen}>
      <div className={s.form}>
        <Brand large />
        <SignInForm>
          <div>
            <h1 className={s.title}>Course studio</h1>
            <p className={s.sub}>Build, review and publish courses for your labs.</p>
          </div>
        </SignInForm>
      </div>
      <Cover className={s.art} seed="studio-5" />
    </div>
  );
}

// Shown over the current screen when the session has ended.
export function SignInAgain() {
  const { user, logout } = useAuth();
  return (
    <Modal title="Sign in again" onClose={() => {}} closable={false}>
      <SignInForm email={user.email}>
        <p className={s.again}>Your session ended. What you were doing is still here, {user.name}.</p>
      </SignInForm>
      <Button variant="ghost" className={s.submit} onClick={logout}>Use another account</Button>
    </Modal>
  );
}

import s from './Login.module.css';
import { useAuth } from './AuthContext.jsx';
import Brand from '../components/ui/Brand.jsx';
import Button from '../components/ui/Button.jsx';
import Cover from '../components/ui/Cover.jsx';
import PasswordForm from '../dialogs/PasswordForm.jsx';

// The first screen after signing in with a temporary or too-short password.
export default function NewPassword() {
  const { user, setUser, logout } = useAuth();
  return (
    <div className={s.screen}>
      <div className={s.form}>
        <Brand large />
        <h1 className={s.title}>Choose a new password</h1>
        <p className={s.sub}>Hello {user.name}. Pick a password only you know before you carry on.</p>
        <PasswordForm onDone={setUser} submitLabel="Save and continue">
          <Button variant="ghost" type="button" onClick={logout}>Sign out</Button>
        </PasswordForm>
      </div>
      <Cover className={s.art} seed="studio-5" />
    </div>
  );
}

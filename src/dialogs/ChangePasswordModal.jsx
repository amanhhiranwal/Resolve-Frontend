import Modal from '../components/ui/Modal.jsx';
import Button from '../components/ui/Button.jsx';
import { useToast } from '../components/ui/Toast.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import PasswordForm from './PasswordForm.jsx';

export default function ChangePasswordModal({ onClose }) {
  const { setUser } = useAuth();
  const toast = useToast();
  const done = (user) => {
    setUser(user);
    toast('Password changed. Other devices have been signed out.');
    onClose();
  };
  return (
    <Modal title="Change password" onClose={onClose}>
      <PasswordForm onDone={done} submitLabel="Change password">
        <Button variant="ghost" type="button" onClick={onClose}>Cancel</Button>
      </PasswordForm>
    </Modal>
  );
}

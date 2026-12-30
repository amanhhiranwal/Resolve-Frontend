import s from './Modal.module.css';
import { IconButton } from './Button.jsx';
import { useDialog } from './useDialog.js';

// A centred dialog for one short task.
export default function Modal({ title, onClose, children, width = 460, closable = true }) {
  const dialog = useDialog(onClose, closable);
  return (
    <dialog {...dialog} className={s.modal} style={{ width }} aria-label={title}>
      <div className={s.frame}>
        <header className={s.head}>
          <h2 className={s.title}>{title}</h2>
          {closable && <IconButton icon="close" label="Close" onClick={onClose} />}
        </header>
        <div className={s.body} data-dialog-body>{children}</div>
      </div>
    </dialog>
  );
}

// A panel along the right edge, for settings and details beside the page.
export function Drawer({ title, onClose, children }) {
  const dialog = useDialog(onClose);
  return (
    <dialog {...dialog} className={s.drawer} aria-label={title}>
      <div className={s.frame}>
        <header className={s.head}>
          <h2 className={s.title}>{title}</h2>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </header>
        <div className={s.body}>{children}</div>
      </div>
    </dialog>
  );
}

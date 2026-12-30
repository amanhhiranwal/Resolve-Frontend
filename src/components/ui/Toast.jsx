import { createContext, useCallback, useContext, useRef, useState } from 'react';
import s from './Toast.module.css';
import { IconButton } from './Button.jsx';

const ToastContext = createContext(() => {});
const SHOWN_MS = 7000;

// A short message at the bottom of the screen that confirms what just happened.
//   toast('Block deleted.', { action: { label: 'Undo', run: undo } })
//   toast('Upload failed.', { error: true })
export function ToastProvider({ children }) {
  const [message, setMessage] = useState(null); // { text, action, error }
  const timer = useRef(null);

  const toast = useCallback((text, options = {}) => {
    clearTimeout(timer.current);
    setMessage({ text, ...options });
    timer.current = setTimeout(() => setMessage(null), SHOWN_MS);
  }, []);
  const close = () => setMessage(null);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className={s.region} role="status" aria-live="polite">
        {message && (
          <div className={`${s.toast} ${message.error ? s.error : ''}`}>
            <span>{message.text}</span>
            {message.action && (
              <button type="button" className={s.action} onClick={() => { message.action.run(); close(); }}>{message.action.label}</button>
            )}
            <IconButton icon="close" label="Dismiss" onClick={close} />
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

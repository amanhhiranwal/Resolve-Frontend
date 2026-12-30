import { useEffect, useRef } from 'react';

// Opens a <dialog> while the component is on screen. The browser then keeps the keyboard
// inside it, closes it on Escape, and puts the focus back afterwards.
export function useDialog(onClose, closable = true) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    dialog.querySelector('[data-dialog-body] :is(input, select, textarea):not([type=checkbox], [hidden] *)')?.focus();
    return () => dialog.close();
  }, []);

  const close = () => { if (closable) onClose(); };
  return {
    ref,
    onCancel: (e) => { e.preventDefault(); close(); },
    onKeyDown: (e) => e.stopPropagation(),
    // Only a press that starts on the backdrop closes it, not a text selection that ends there.
    onMouseDown: (e) => { if (e.target === ref.current) close(); }
  };
}

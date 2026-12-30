import s from './Field.module.css';

// Labeled form controls. Reused by block editors and settings.
// `group` is for several controls under one caption (e.g. swatches): it avoids a real
// <label>, where clicking the caption would press the first control.
export function Field({ label, hint, group, children }) {
  const Tag = group ? 'div' : 'label';
  return (
    <Tag className={s.field}>
      {label && <span className={s.label}>{label}</span>}
      {children}
      {hint && <span className={s.hint}>{hint}</span>}
    </Tag>
  );
}

export function TextInput(props) {
  return <input className="rl-field" {...props} />;
}

export function TextArea(props) {
  return <textarea className={`rl-field ${s.textarea}`} {...props} />;
}

export function Select({ children, ...props }) {
  return <select className={`rl-field ${s.select}`} {...props}>{children}</select>;
}

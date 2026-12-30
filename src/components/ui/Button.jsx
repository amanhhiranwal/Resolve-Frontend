import s from './Button.module.css';
import Icon from './Icon.jsx';

// Reusable button. variant: primary | default | ghost | danger. Optional leading icon.
export default function Button({ variant = 'default', icon, children, className = '', ...rest }) {
  return (
    <button className={`${s.btn} ${s[variant]} ${className}`} {...rest}>
      {icon && <Icon name={icon} size={16} />}
      {children && <span>{children}</span>}
    </button>
  );
}

// Compact icon-only button, used in hover toolbars.
export function IconButton({ icon, label, variant = 'ghost', size = 16, className = '', ...rest }) {
  return (
    <button className={`${s.iconBtn} ${s[variant]} ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  );
}

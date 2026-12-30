import { useEffect, useRef, useState } from 'react';
import s from './AppHeader.module.css';
import { useAuth } from '../auth/AuthContext.jsx';
import { getMyWork } from '../api.js';
import { ROLE_LABELS } from '../format.js';
import { Link, usePath } from '../router.jsx';
import ChangePasswordModal from '../dialogs/ChangePasswordModal.jsx';
import Brand from './ui/Brand.jsx';
import Icon from './ui/Icon.jsx';

// The bar across every page except an open project: where you can go, and your account.
export default function AppHeader() {
  const { user, logout } = useAuth();
  const path = usePath();
  const [waiting, setWaiting] = useState(0); // projects waiting for this person
  const [changingPassword, setChangingPassword] = useState(false);
  const menu = useRef(null);
  const isAdmin = user.role === 'superAdmin';
  const isSme = user.role === 'SME'; // sees their own work and nothing else

  useEffect(() => { getMyWork().then((work) => setWaiting(work.now.length)).catch(() => {}); }, [path]);
  useEffect(() => {
    const closeMenu = (e) => { if (!menu.current?.contains(e.target)) menu.current?.removeAttribute('open'); };
    document.addEventListener('pointerdown', closeMenu);
    return () => document.removeEventListener('pointerdown', closeMenu);
  }, []);

  const currentPath = path === '/' ? (isAdmin ? '/courses' : '/my-work') : path;
  const pages = [
    (!isAdmin || waiting > 0) && { to: '/my-work', name: 'My work', badge: waiting },
    !isSme && { to: '/courses', name: 'Courses' },
    { to: '/reports', name: 'Reports' },
    !isSme && { to: '/workflow', name: 'Workflow' },
    isAdmin && { to: '/people', name: 'People' }
  ].filter(Boolean);

  return (
    <header className={s.top}>
      <Link to="/" className={s.home} aria-label="Home"><Brand /></Link>
      <nav className={s.nav} aria-label="Main">
        {pages.map((p) => (
          <Link key={p.to} to={p.to} aria-current={currentPath === p.to ? 'page' : undefined}>
            {p.name}{p.badge > 0 && <span className={s.badge} aria-label={`${p.badge} waiting for you`}>{p.badge}</span>}
          </Link>
        ))}
      </nav>
      <details className={s.account} ref={menu}>
        <summary><strong>{user.name}</strong><Icon name="chevronDown" size={16} /></summary>
        <div className={s.menu}>
          <p>{user.email}<br />{ROLE_LABELS[user.role]}</p>
          <button type="button" onClick={() => { menu.current.removeAttribute('open'); setChangingPassword(true); }}>Change password</button>
          <button type="button" onClick={logout}>Sign out</button>
        </div>
      </details>
      {changingPassword && <ChangePasswordModal onClose={() => setChangingPassword(false)} />}
    </header>
  );
}

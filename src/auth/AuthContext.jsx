import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as api from '../api.js';

const AuthContext = createContext(null);

// Who is signed in. `expired` means the session ended while the app was open: the screen
// stays as it was, so no work is lost, and the person signs in again on top of it.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    api.me().then(setUser).catch(() => setUser(null)).finally(() => setReady(true));
    api.whenSessionLost((error) => {
      if (error.code === 'change_password') setUser((u) => u && { ...u, mustChangePassword: true });
      else setExpired(true);
    });
  }, []);

  // A Super Admin may change this person's role, or someone else may sign in from another tab,
  // while the app is open. So it asks again who is signed in when the window is returned to, and
  // when the server refuses something.
  const current = useRef(null);
  current.current = user;
  useEffect(() => {
    const checkAgain = async () => {
      if (!current.current) return;
      const now = await api.me().catch(() => null); // a session that has ended is handled above
      const before = current.current;
      if (!now || !before) return;
      if (now.id !== before.id) window.location.reload(); // asks first if there is unsaved work
      else if (now.role !== before.role) setUser(now);
    };
    api.whenRefused(checkAgain);
    window.addEventListener('focus', checkAgain);
    return () => window.removeEventListener('focus', checkAgain);
  }, []);

  const login = useCallback(async (email, password) => {
    setUser(await api.login(email, password));
    setExpired(false);
  }, []);
  const logout = useCallback(async () => {
    await api.logout().catch(() => {});
    window.location.assign('/');
  }, []);

  const value = useMemo(() => ({ user, setUser, ready, expired, login, logout }), [user, ready, expired, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);

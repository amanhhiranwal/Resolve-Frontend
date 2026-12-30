import { useSyncExternalStore } from 'react';
import { currentPath, navigate, subscribe } from './navigation.js';

// Real addresses for every screen, so refresh, the Back button and shared links all work.
export { leaveProject, navigate } from './navigation.js';
export const usePath = () => useSyncExternalStore(subscribe, currentPath);

// A normal link: middle-click and "open in new tab" still work.
export function Link({ to, children, ...rest }) {
  const onClick = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={onClick} {...rest}>{children}</a>;
}

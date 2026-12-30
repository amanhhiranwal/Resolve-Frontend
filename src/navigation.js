// The address bar and the browser's Back and Forward buttons. No React in here, so it can be tested.
//
// A page with unsaved work can hold on to the person for a moment: see `guardLeaving`.
const listeners = new Set();
let guard = null;     // asked before the page changes
let lastPage = '/';   // the last page that wasn't an open project

// Every entry in the browser's history is numbered, so a press on Back can be taken back.
let shown = { path: window.location.pathname, at: window.history.state?.at ?? window.history.length };
window.history.replaceState({ at: shown.at }, '');
let allowed = null;   // the numbered entry the guard has agreed to go to

function show(next) {
  if (!shown.path.startsWith('/projects/')) lastPage = shown.path;
  shown = next;
  listeners.forEach((listener) => listener());
}

// The browser has already moved when it tells us, so holding on means going back again.
window.addEventListener('popstate', (event) => {
  const next = { path: window.location.pathname, at: event.state?.at ?? shown.at };
  if (next.at === shown.at && next.path === shown.path) return; // back where we were
  const steps = next.at - shown.at;
  const go = () => { allowed = next.at; window.history.go(steps); };
  if (steps && allowed !== next.at && guard?.(go)) return window.history.go(-steps);
  allowed = null;
  show(next);
});

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const currentPath = () => shown.path;

export function navigate(path) {
  if (path === shown.path) return;
  const go = () => {
    const next = { path, at: shown.at + 1 };
    window.history.pushState({ at: next.at }, '', path);
    show(next);
    window.scrollTo(0, 0);
  };
  if (!guard?.(go)) go();
}
export const leaveProject = () => navigate(lastPage);

// `check(go)` runs before the page changes. It returns true to stay, and may call `go` later
// to leave after all. Returns a function that ends the guarding.
export function guardLeaving(check) {
  guard = check;
  return () => { if (guard === check) guard = null; };
}

// How dates, counts and roles are written everywhere in the app.
export const ROLE_LABELS = { superAdmin: 'Super Admin', SME: 'SME', ID_CC: 'ID/CC', QA: 'QA' };
export const ROLES = Object.keys(ROLE_LABELS);

export const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const joinNames = (names) => new Intl.ListFormat('en', { type: 'conjunction' }).format(names);

// "2026-12-23" is a calendar day, so it's read in local time and never shifts by a day.
export function formatDay(day) {
  const date = new Date(`${day}T00:00`);
  const thisYear = date.getFullYear() === new Date().getFullYear();
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: thisYear ? undefined : 'numeric' });
}
export const formatTime = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export const formatWait = (days) => (days < 1 ? 'since today' : `for ${count(days, 'day')}`);
export function formatDuration(days) {
  if (days == null) return 'None yet';
  if (days < 1 / 24) return 'Under 1 hour';
  return days < 1 ? count(Math.round(days * 24), 'hour') : count(Number(days.toFixed(1)), 'day');
}

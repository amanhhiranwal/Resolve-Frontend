// Searching and sorting report rows. No React in here, so it can be tested.

// Every word has to appear somewhere, in any order: "lasers quinn" finds the Lasers project
// that Quinn works on.
export function matchesWords(search, ...texts) {
  const all = texts.flat().filter(Boolean).join(' ').toLowerCase();
  return search.toLowerCase().split(/\s+/).every((word) => all.includes(word));
}

// Empty values go last, whichever way it is sorted.
export function sortRows(rows, valueOf, down) {
  const isEmpty = (value) => value === null || value === undefined || value === '';
  return [...rows].sort((a, b) => {
    const [x, y] = [valueOf(a), valueOf(b)];
    if (isEmpty(x) || isEmpty(y)) return isEmpty(x) - isEmpty(y);
    const order = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y), undefined, { numeric: true });
    return down ? -order : order;
  });
}

export const holdUp = (p) => (p.isFinal ? '' : p.unstaffed ? 'Nobody to do it' : p.overdue ? 'Overdue' : p.longWait ? 'Waiting a long time' : '');

export const STATES = [
  ['', 'Any state', () => true],
  ['open', 'In progress', (p) => !p.isFinal],
  ['held', 'Needs attention', (p) => !!holdUp(p)],
  ['late', 'Overdue', (p) => p.overdue],
  ['back', 'Was sent back', (p) => p.sentBack > 0],
  ['done', 'Completed', (p) => p.isFinal]
];

// `filters`: { search, state, stage, module, from, to }. The days are when the project was created.
export function filterProjects(projects, { search = '', state = '', stage = '', module = '', from = '', to = '' }) {
  const isInState = STATES.find(([id]) => id === state)[2];
  return projects.filter((p) => {
    const created = new Date(p.createdAt).toLocaleDateString('en-CA');
    return isInState(p) && (!stage || p.stage === stage) && (!module || p.module === module)
      && (!from || created >= from) && (!to || created <= to)
      && matchesWords(search, p.name, p.module, p.stage, p.team.map((t) => t.name), p.log.map((l) => [l.by, l.note].join(' ')));
  });
}

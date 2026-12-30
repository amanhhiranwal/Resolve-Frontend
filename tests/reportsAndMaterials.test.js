// Finding things in the reports, and what an SME's files become.
import test from 'node:test';
import assert from 'node:assert/strict';
import { filterProjects, matchesWords, sortRows } from '../src/pages/reports/filters.js';
import { blockTypeFor, hasContent } from '../src/project/materials.js';

const project = (name, more) => ({ name, module: 'Workshop', stage: 'Write content', team: [], log: [], createdAt: '2026-03-10T12:00:00Z', sentBack: 0, ...more });
const all = [
  project('Lasers', { team: [{ name: 'Quinn' }], overdue: true }),
  project('Sewing', { module: 'Textiles', isFinal: true, stage: 'Completed', createdAt: '2026-05-01T12:00:00Z' }),
  project('Welding', { sentBack: 1, log: [{ by: 'Sam', note: 'Add the safety video' }] })
];
const names = (filters) => filterProjects(all, filters).map((p) => p.name);

test('search looks at names, modules, people and notes, for every word', () => {
  assert.deepEqual(names({}), ['Lasers', 'Sewing', 'Welding']);
  assert.deepEqual(names({ search: 'quinn LASER' }), ['Lasers']);
  assert.deepEqual(names({ search: 'textiles' }), ['Sewing']);
  assert.deepEqual(names({ search: 'safety sam' }), ['Welding']);
  assert.deepEqual(names({ search: 'laser sewing' }), []);
  assert.ok(matchesWords('  ', 'anything'));
});

test('filters work together', () => {
  assert.deepEqual(names({ state: 'done' }), ['Sewing']);
  assert.deepEqual(names({ state: 'open', module: 'Workshop' }), ['Lasers', 'Welding']);
  assert.deepEqual(names({ state: 'held' }), ['Lasers']);
  assert.deepEqual(names({ state: 'back' }), ['Welding']);
  assert.deepEqual(names({ from: '2026-04-01' }), ['Sewing']);
  assert.deepEqual(names({ to: '2026-03-10' }), ['Lasers', 'Welding']);
});

test('sorting handles numbers, words and empty values', () => {
  const rows = [{ v: 10 }, { v: null }, { v: 9 }];
  const sorted = (down) => sortRows(rows, (r) => r.v, down).map((r) => r.v);
  assert.deepEqual(sorted(false), [9, 10, null]);
  assert.deepEqual(sorted(true), [10, 9, null]);
});

test('each file becomes the right block, and unknown ones are refused', () => {
  assert.deepEqual(['A.PNG', 'b.mov', 'c.mp3', 'd.e.pdf', 'f.exe', 'none'].map(blockTypeFor), ['image', 'video', 'audio', 'attachment', undefined, undefined]);
});

test('an empty course can’t be sent on', () => {
  const course = (...blocks) => ({ lessons: [{ blocks }] });
  assert.equal(hasContent(course()), false);
  assert.equal(hasContent(course({ type: 'text', html: '' })), false);
  assert.equal(hasContent(course({ type: 'text', html: '<p>Hi</p>' })), true);
  assert.equal(hasContent(course({ type: 'image', src: 'media/a.png' })), true);
});

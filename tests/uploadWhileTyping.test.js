// An upload can take a while. What is typed in the meantime has to survive it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyHistory, historyReducer } from '../src/state/history.js';
import { applyPatch } from '../src/state/courseReducer.js';

const open = (block) => historyReducer(emptyHistory, { type: 'INIT', course: { title: 'A', lessons: [{ id: 'l', blocks: [{ id: 'b', ...block }] }] } });
const blockOf = (state) => state.course.lessons[0].blocks[0];
const edit = (patch, at) => ({ type: 'UPDATE_BLOCK', lessonId: 'l', blockId: 'b', patch, at });
// What a list of items sends when one of them changes (see ItemList).
const changeItem = (id, patch) => ({ items: (now) => (now || []).map((it) => (it.id === id ? applyPatch(it, patch) : it)) });

test('a picture that arrives late keeps the text typed in the same list', () => {
  let state = open({ items: [{ id: '1', title: '' }, { id: '2', title: '' }] });
  const upload = changeItem('1', { src: 'media/a.png' }); // made when the upload starts
  state = historyReducer(state, edit(changeItem('1', { title: 'One' }), 1));
  state = historyReducer(state, edit(changeItem('2', { title: 'Two' }), 2));
  state = historyReducer(state, edit(upload, 9000));
  assert.deepEqual(blockOf(state).items, [{ id: '1', title: 'One', src: 'media/a.png' }, { id: '2', title: 'Two' }]);

  state = historyReducer(state, { type: 'UNDO' });
  assert.equal(blockOf(state).items[0].src, undefined, 'undo takes back the picture only');
  assert.equal(blockOf(state).items[1].title, 'Two');
});

test('items added, moved or removed during the upload stay that way', () => {
  let state = open({ items: [{ id: '1' }, { id: '2' }] });
  const [first, second] = [changeItem('1', { src: 'media/a.png' }), changeItem('2', { src: 'media/b.png' })];
  state = historyReducer(state, edit({ items: [{ id: '3' }, { id: '1' }] }, 1)); // 2 removed, 3 added in front
  state = historyReducer(historyReducer(state, edit(first, 2)), edit(second, 3));
  assert.deepEqual(blockOf(state).items, [{ id: '3' }, { id: '1', src: 'media/a.png' }]);
});

test('a list inside a list works the same way', () => {
  const inner = (patch) => changeItem('1', changeItem('x', patch));
  let state = open({ items: [{ id: '1', items: [{ id: 'x' }] }] });
  const upload = inner({ src: 'media/a.png' });
  state = historyReducer(historyReducer(state, edit(inner({ text: 'typed' }), 1)), edit(upload, 2));
  assert.deepEqual(blockOf(state).items[0].items, [{ id: 'x', text: 'typed', src: 'media/a.png' }]);
});

test('typing in a list still undoes as one edit', () => {
  let state = open({ items: [{ id: '1', title: '' }] });
  for (const [i, title] of ['H', 'He', 'Hey'].entries()) state = historyReducer(state, edit(changeItem('1', { title }), i));
  assert.equal(state.past.length, 1);
});

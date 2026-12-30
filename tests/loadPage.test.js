import test from 'node:test';
import assert from 'node:assert/strict';
import { loadPage } from '../src/loadPage.js';

test('a tab left open during an update reloads once, and not over and over', async () => {
  const kept = new Map();
  const storage = { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, value) };
  const gone = async () => { throw new Error('gone'); };
  let reloads = 0;
  const options = { storage, reload: () => { reloads += 1; }, now: 100_000 };
  loadPage(gone, options);
  await new Promise((resolve) => setTimeout(resolve));
  assert.equal(reloads, 1);
  await assert.rejects(loadPage(gone, { ...options, now: 101_000 }), /gone/);
  assert.equal(reloads, 1);
  assert.equal(await loadPage(async () => 'page', options), 'page');
});

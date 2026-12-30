// Leaving a page that has unsaved work, with links and with the browser's Back button.
import test from 'node:test';
import assert from 'node:assert/strict';

// A small stand-in for the browser: like the real one, it moves first and tells afterwards.
const tell = [];
const entries = [{ path: '/courses', state: null }];
let index = 0;
globalThis.window = {
  location: { get pathname() { return entries[index].path; } },
  history: {
    get state() { return entries[index].state; },
    get length() { return entries.length; },
    replaceState: (state) => { entries[index].state = state; },
    pushState: (state, _, path) => { entries.splice(++index, Infinity, { path, state }); },
    go: (steps) => setTimeout(() => {
      if (!entries[index + steps]) return;
      index += steps;
      tell.forEach((listener) => listener({ state: entries[index].state }));
    })
  },
  addEventListener: (_, listener) => tell.push(listener),
  scrollTo() {}
};
const { currentPath, guardLeaving, leaveProject, navigate } = await import('../src/navigation.js');
const settle = () => new Promise((resolve) => setTimeout(resolve, 20));
const press = async (steps) => { window.history.go(steps); await settle(); };
const both = () => [currentPath(), window.location.pathname]; // the screen and the address bar

test('without unsaved work, links, Back and Forward just work', async () => {
  navigate('/projects/a');
  await press(-1);
  assert.deepEqual(both(), ['/courses', '/courses']);
  await press(1);
  assert.deepEqual(both(), ['/projects/a', '/projects/a']);
  leaveProject();
  assert.deepEqual(both(), ['/courses', '/courses']);
});

test('a guarded page stays until it is let go, also with the Back button', async () => {
  navigate('/projects/a');
  let go = null;
  const stop = guardLeaving((leave) => { go = leave; return true; });

  leaveProject();
  assert.deepEqual(both(), ['/projects/a', '/projects/a']);
  go();
  assert.deepEqual(both(), ['/courses', '/courses']);

  stop();
  navigate('/projects/a');
  const stopAgain = guardLeaving((leave) => { go = leave; return true; });
  await press(-1);
  assert.deepEqual(both(), ['/projects/a', '/projects/a'], 'the press on Back is taken back');
  await press(-1);
  assert.deepEqual(both(), ['/projects/a', '/projects/a'], 'and so is the next one');
  go();
  await settle();
  assert.deepEqual(both(), ['/courses', '/courses']);
  stopAgain();
  await press(1);
  assert.deepEqual(both(), ['/projects/a', '/projects/a'], 'Forward still knows the way');
});

test('a guard with nothing to protect lets people through', async () => {
  const stop = guardLeaving(() => false);
  await press(-1);
  assert.deepEqual(both(), ['/courses', '/courses']);
  stop();
});

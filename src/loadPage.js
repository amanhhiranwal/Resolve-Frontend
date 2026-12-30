// Loads a page's code when it is first opened. After an update of the app, a tab that was left
// open asks for a file that is gone; reloading gets the new version at the same address.
const KEY = 'rl-reloaded-at';
const A_MOMENT = 30_000;

export async function loadPage(load, { storage = sessionStorage, reload = () => window.location.reload(), now = Date.now() } = {}) {
  try {
    return await load();
  } catch (error) {
    if (now - Number(storage.getItem(KEY) || 0) < A_MOMENT) throw error; // reloading didn't help
    storage.setItem(KEY, String(now));
    reload();
    return new Promise(() => {}); // keeps "Loading…" on screen until the page reloads
  }
}

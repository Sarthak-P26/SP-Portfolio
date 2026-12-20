import test from 'node:test';
import assert from 'node:assert/strict';
import { closeAdminTab, openAdminTab } from '../src/shared/adminPresence.js';

test('a new tab needs an open admin tab, while a reload can resume', async t => {
  const held = new Set();
  const storage = () => {
    const values = new Map();
    return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value),
      removeItem: key => values.delete(key), key: index => [...values.keys()][index], get length() { return values.size; } };
  };
  let navigation = 'navigate';
  const globals = {
    navigator: { locks: {
      query: async () => ({ held: [...held].map(name => ({ name })) }),
      request: (name, options, callback) => {
        held.add(name);
        return Promise.resolve(callback()).finally(() => held.delete(name));
      }
    } },
    performance: { getEntriesByType: () => [{ type: navigation }] },
    localStorage: storage(), sessionStorage: storage(),
    window: { setInterval: () => 1, clearInterval() {}, addEventListener() {}, removeEventListener() {} }
  };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => { if (previous) Object.defineProperty(globalThis, key, previous); else delete globalThis[key]; });
  }
  const session = { token: 'test' };
  assert.equal(await openAdminTab(session), false);
  assert.equal(await openAdminTab(session, { fresh: true }), true);
  closeAdminTab();
  await Promise.resolve();
  navigation = 'reload';
  assert.equal(await openAdminTab(session), true);
  closeAdminTab();
  await Promise.resolve();
  navigation = 'navigate';
  assert.equal(await openAdminTab(session), false);
  held.add('portfolio.adminTab.test');
  assert.equal(await openAdminTab(session), true);
  closeAdminTab();
});

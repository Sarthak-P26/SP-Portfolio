// Checks navigation read sharing and cache invalidation.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createReadCache } from '../src/shared/readCache.js';

test('shares simultaneous reads and returns the saved result', async () => {
  const cache = createReadCache();
  let calls = 0;
  const load = async () => { calls++; return { data: ['project'], error: null }; };
  const [first, second] = await Promise.all([cache.read('projects', load), cache.read('projects', load)]);
  assert.equal(calls, 1);
  assert.equal(first, second);
  assert.equal(cache.peek('projects'), first);
  cache.clear();
  await cache.read('projects', load);
  assert.equal(calls, 2);
});

test('retries errors and ignores results from before a clear', async () => {
  const cache = createReadCache();
  await cache.read('skills', async () => ({ error: 'failed' }));
  assert.equal(cache.peek('skills'), null);
  let finish;
  const pending = cache.read('projects', () => new Promise(resolve => { finish = resolve; }));
  await Promise.resolve();
  cache.clear();
  finish({ data: 'old', error: null });
  await pending;
  assert.equal(cache.peek('projects'), null);
  cache.prime('projects', { data: 'saved', error: null });
  assert.equal(cache.peek('projects').data, 'saved');
});

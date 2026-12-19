// Checks that slow project saves release the editor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { waitForProjectSave } from '../src/admin/projectSave.js';

test('returns completed saves and reports a stalled save', async () => {
  assert.deepEqual(await waitForProjectSave(Promise.resolve({ error: null }), 100), { error: null });
  const result = await waitForProjectSave(new Promise(() => {}), 5);
  assert.match(result.error, /taking too long/);
});

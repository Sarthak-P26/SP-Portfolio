// Verifies the three visibility choices used by the project editor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { projectVisibility, visibilityFlags } from '../src/shared/projectVisibility.js';

test('each visibility choice round-trips through the saved flags', () => {
  for (const choice of ['admin', 'listed', 'featured']) {
    assert.equal(projectVisibility(visibilityFlags(choice)), choice);
  }
});

test('hidden projects never appear as featured', () => {
  assert.equal(projectVisibility({ published: false, featured: true }), 'admin');
  assert.deepEqual(visibilityFlags('admin'), { published: false, featured: false });
});

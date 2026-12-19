// Checks that local text drafts do not duplicate large media.
import test from 'node:test';
import assert from 'node:assert/strict';
import { saveDraftText } from '../src/admin/projectDraftStore.js';

test('stores text and the stable ID separately from media', () => {
  const values = new Map();
  globalThis.localStorage = { setItem: (key, value) => values.set(key, value) };
  try {
    saveDraftText('new', { name: 'Demo', logo: 'large', screenshots: ['large'],
      architectureImages: [], workflowImages: [], videoFile: { data: 'large' } }, 'React', 'id-1', false);
    const saved = JSON.parse(values.get('portfolio-project-draft:new'));
    assert.deepEqual(saved.text, { name: 'Demo' });
    assert.equal(saved.id, 'id-1');
    assert.equal(saved.technologyQuery, 'React');
  } finally { delete globalThis.localStorage; }
});

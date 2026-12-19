import test from 'node:test';
import assert from 'node:assert/strict';
import { profileChanges } from '../src/admin/profileChanges.js';

test('profile edits leave separately managed resume and photo fields untouched', () => {
  const saved = { name: 'Old', resume: { mode: 'upload' }, photoThumb: 'old' };
  const edited = { ...saved, name: 'New', resume: { mode: 'link' }, photoThumb: 'new' };
  assert.deepEqual(profileChanges(edited, saved), { 'profile/name': 'New' });
});

test('profile changes preserve false and empty values', () => {
  assert.deepEqual(profileChanges({ about: '', openToWorkEnabled: false },
    { about: 'Before', openToWorkEnabled: true }), {
    'profile/about': '', 'profile/openToWorkEnabled': false
  });
});

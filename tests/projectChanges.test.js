// Checks that editing text does not send unchanged media.
import test from 'node:test';
import assert from 'node:assert/strict';
import { changedProjectFields } from '../src/admin/projectChanges.js';

test('text edits leave images and video untouched', () => {
  const base = { name: 'Old', screenshots: [{ image: 'large' }], videoFile: { data: 'large' } };
  assert.deepEqual(changedProjectFields({ ...base, name: 'New' }, base, '', false), ['name']);
});

test('technology and video changes include their related fields', () => {
  const base = { technologies: 'React', videoUrl: '' };
  assert.deepEqual(changedProjectFields({ ...base, videoUrl: 'https://example.com' }, base, 'CSS', false),
    ['videoUrl', 'technologies', 'technologyIcons', 'videoFile']);
});

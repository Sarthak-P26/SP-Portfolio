import test from 'node:test';
import assert from 'node:assert/strict';
import { contactErrors, profileChanges } from '../src/admin/profileChanges.js';

test('contact validation accepts optional and loosely formatted phone numbers', () => {
  assert.deepEqual(contactErrors({ email: '', phone: '' }), {});
  assert.deepEqual(contactErrors({ email: 'a@example.com', phone: '+91 98765-43210' }), {});
  for (const phone of ['123456', '1234567890123456', '123abc4567']) {
    assert.ok(contactErrors({ email: '', phone }).phone);
  }
  assert.ok(contactErrors({ email: 'invalid', phone: '' }).email);
});

test('optional role changes preserve unrelated profile data', () => {
  assert.deepEqual(profileChanges({ desiredRoles: ['Data Analyst'] }, { desiredRoles: [] }), {
    'profile/desiredRoles': ['Data Analyst']
  });
});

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

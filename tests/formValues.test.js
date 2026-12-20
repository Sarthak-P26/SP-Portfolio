import test from 'node:test';
import assert from 'node:assert/strict';
import { wordCount, sameValue, resumeDraftDirty } from '../src/admin/formValues.js';
import { profileChanges, contactErrors } from '../src/admin/profileChanges.js';
import { linkUrlError, detectedPlatform, driveDownloadUrl } from '../src/shared/linkUrls.js';
import { photoDecision, photoQuality } from '../src/admin/photoProcessing.js';

test('word counters handle whitespace and the tagline limit', () => {
  assert.equal(wordCount('  \n '), 0);
  assert.equal(wordCount('one\n two  three'), 3);
  assert.equal(wordCount(Array(40).fill('word').join(' ')), 40);
  assert.equal(wordCount(Array(41).fill('word').join(' ')), 41);
});

test('draft comparisons preserve unchanged arrays and detect resume edits', () => {
  assert.ok(sameValue(['a'], ['a']));
  assert.deepEqual(profileChanges({ desiredRoles: ['a'] }, { desiredRoles: ['a'] }), {});
  const draft = { mode: 'link', link: 'https://example.com', downloadName: 'Resume.pdf',
    saved: { mode: 'link', link: 'https://example.com' }, defaultName: 'Resume.pdf', cleanName: value => value };
  assert.equal(resumeDraftDirty(draft), false);
  assert.equal(resumeDraftDirty({ ...draft, pendingPdf: {} }), true);
  assert.equal(resumeDraftDirty({ ...draft, mode: 'upload' }), true);
  assert.equal(resumeDraftDirty({ ...draft, link: 'https://example.org' }), true);
});

test('contact validation covers empty, valid and invalid boundaries', () => {
  assert.deepEqual(contactErrors({ email: '', phone: '' }), {});
  assert.deepEqual(contactErrors({ email: 'a@example.com', phone: '+123 4567' }), {});
  assert.ok(contactErrors({ email: 'bad@', phone: '123456' }).email);
  assert.ok(contactErrors({ email: '', phone: '1234567890123456' }).phone);
});

test('link validation rejects misleading hosts and unsafe Drive downloads', () => {
  assert.equal(detectedPlatform('https://www.linkedin.com/in/example'), 'LinkedIn');
  assert.ok(linkUrlError('GitHub', 'https://github.com.evil.example'));
  assert.ok(linkUrlError('Website', 'javascript:alert(1)'));
  assert.equal(driveDownloadUrl('https://drive.google.com.evil.example/open?id=abc'), '');
});

test('photo decisions retain original bytes, cap dimensions and preserve hero alpha', () => {
  const base = { kind: 'hero', type: 'image/png', size: 100, width: 4000, height: 3000 };
  assert.equal(photoDecision(base).original, true);
  const processed = photoDecision({ ...base, size: 4 * 1024 * 1024 });
  assert.equal(processed.scale, 0.6);
  assert.equal(processed.outputType, 'image/webp');
  assert.equal(photoQuality(999, 800), 'Low');
  assert.equal(photoQuality(1000, 800), 'Good');
  assert.equal(photoQuality(1600, 800), 'Excellent');
});

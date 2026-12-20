import test from 'node:test';
import assert from 'node:assert/strict';
import { detectedPlatform, driveDownloadUrl, linkUrlError, normalizedLinkUrl } from '../src/shared/linkUrls.js';

test('detects platforms and checks real host boundaries', () => {
  assert.equal(detectedPlatform('https://github.com/user'), 'GitHub');
  assert.equal(detectedPlatform('person@example.com'), 'Email');
  assert.ok(linkUrlError('GitHub', 'https://github.com.example.org/user'));
  assert.ok(linkUrlError('LinkedIn', 'http://linkedin.com/user'));
  assert.equal(linkUrlError('GitHub', 'https://www.github.com/user'), '');
  assert.equal(normalizedLinkUrl('Email', 'mailto:person@example.com'), 'mailto:person@example.com');
});

test('derives downloads only for recognized Google Drive file links', () => {
  assert.equal(driveDownloadUrl('https://drive.google.com/file/d/abc_123/view'),
    'https://drive.google.com/uc?export=download&id=abc_123');
  assert.equal(driveDownloadUrl('https://drive.google.com/open?id=abc'), 'https://drive.google.com/uc?export=download&id=abc');
  assert.equal(driveDownloadUrl('https://drive.google.com.evil.example/file/d/abc'), '');
  assert.equal(driveDownloadUrl('https://example.com/resume.pdf'), '');
});

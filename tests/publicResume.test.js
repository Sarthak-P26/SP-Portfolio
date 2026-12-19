import test from 'node:test';
import assert from 'node:assert/strict';
import { resumeDestination } from '../src/shared/publicResume.js';

test('uploaded resumes appear even without legacy filename metadata', () => {
  assert.equal(resumeDestination({ mode: 'upload' }), '#resume');
  assert.equal(resumeDestination({ mode: 'link', link: ' https://example.com/resume ' }), 'https://example.com/resume');
  assert.equal(resumeDestination(null), '');
});

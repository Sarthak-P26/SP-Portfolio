import test from 'node:test';
import assert from 'node:assert/strict';
import { createId } from '../src/shared/createId.js';

test('uses the browser UUID when available', () => {
  assert.equal(createId({ randomUUID: () => 'browser-id' }), 'browser-id');
});

test('uses random bytes when UUID is unavailable', () => {
  const id = createId({ getRandomValues: bytes => bytes.fill(15) });
  assert.equal(id, '0f'.repeat(16));
});

test('creates distinct local IDs without browser crypto', () => {
  assert.notEqual(createId(null), createId(null));
});

test('falls back when exposed crypto methods throw', () => {
  const blocked = () => { throw new Error('Unavailable'); };
  assert.match(createId({ randomUUID: blocked, getRandomValues: blocked }), /^local-/);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { nextOrder } from '../src/shared/nextOrder.js';

test('new items append after gaps left by deletion', () => {
  assert.equal(nextOrder([{ order: 0 }, { order: 3 }]), 4);
  assert.equal(nextOrder([]), 0);
  assert.equal(nextOrder([{ name: 'Older item' }]), 0);
});

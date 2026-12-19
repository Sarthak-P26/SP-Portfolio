// Checks custom ordering and sorting for the Projects workspace.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sortProjects, moveProject, moveProjectTo, withProjectOrders } from '../src/shared/projectOrder.js';

test('older projects receive stable positions around saved orders', () => {
  const list = withProjectOrders([
    { id: 'c', name: 'C', order: 2 }, { id: 'b', name: 'B' }, { id: 'a', name: 'A' }
  ]);
  assert.deepEqual(sortProjects(list).map(item => item.id), ['a', 'b', 'c']);
});

test('arrangement moves projects without changing the original list', () => {
  const list = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  assert.deepEqual(moveProject(list, 1, -1).map(item => item.id), ['b', 'a', 'c']);
  assert.deepEqual(moveProject(list, 1, 1).map(item => item.id), ['a', 'c', 'b']);
  assert.deepEqual(moveProject(list, 0, -1), list);
  assert.deepEqual(list.map(item => item.id), ['a', 'b', 'c']);
});

test('name and recently updated sorting handle older records', () => {
  const list = [{ id: 'b', name: 'B', updatedAt: 20 }, { id: 'a', name: 'A' }];
  assert.deepEqual(sortProjects(list, 'name').map(item => item.id), ['a', 'b']);
  assert.deepEqual(sortProjects(list, 'updated').map(item => item.id), ['b', 'a']);
});

test('moving directly to a position preserves the other projects in order', () => {
  const list = ['a', 'b', 'c', 'd'];
  assert.deepEqual(moveProjectTo(list, 0, 3), ['b', 'c', 'd', 'a']);
  assert.deepEqual(moveProjectTo(list, 3, 1), ['a', 'd', 'b', 'c']);
  assert.deepEqual(moveProjectTo(list, -1, 2), list);
  assert.deepEqual(list, ['a', 'b', 'c', 'd']);
});

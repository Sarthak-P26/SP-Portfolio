import test from 'node:test';
import assert from 'node:assert/strict';
import { drawerOffset, isDrawerDrag, shouldCloseDrawer } from '../src/shared/drawerSwipe.js';

test('drawer closes on a deliberate left swipe and allows vertical scrolling', () => {
  const start = { x: 180, y: 200 };
  assert.equal(shouldCloseDrawer(start, { x: 90, y: 210 }), true);
  assert.equal(shouldCloseDrawer(start, { x: 170, y: 80 }), false);
  assert.equal(shouldCloseDrawer(start, { x: 110, y: 260 }), false);
  assert.equal(shouldCloseDrawer(start, { x: 205, y: 200 }), false);
  assert.equal(shouldCloseDrawer(start, { x: 155, y: 200 }), false);
  assert.equal(shouldCloseDrawer(null, null), false);
});

test('drag follows the finger and settles using distance or a quick flick', () => {
  assert.equal(isDrawerDrag(-12, 2), true);
  assert.equal(isDrawerDrag(-12, 20), false);
  assert.equal(drawerOffset(-80, 280), -80);
  assert.equal(drawerOffset(-400, 280), -280);
  assert.equal(drawerOffset(20, 280), 0);
  const start = { x: 250, y: 100 };
  assert.equal(shouldCloseDrawer(start, { x: 210, y: 100 }, 280, 50), true);
  assert.equal(shouldCloseDrawer(start, { x: 210, y: 100 }, 280, 300), false);
  assert.equal(shouldCloseDrawer(start, { x: 140, y: 105 }, 280, 600), true);
});

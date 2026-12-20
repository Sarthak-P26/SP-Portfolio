import test from 'node:test';
import assert from 'node:assert/strict';
import { lockDocumentScroll } from '../src/shared/documentScrollLock.js';

test('nested overlays restore document scrolling after the last close', t => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'document');
  const document = { body: { style: { overflow: '' } } };
  Object.defineProperty(globalThis, 'document', { configurable: true, value: document });
  t.after(() => { if (previous) Object.defineProperty(globalThis, 'document', previous); else delete globalThis.document; });
  const first = lockDocumentScroll(), second = lockDocumentScroll();
  first(); first();
  assert.equal(document.body.style.overflow, 'hidden');
  second();
  assert.equal(document.body.style.overflow, '');
});

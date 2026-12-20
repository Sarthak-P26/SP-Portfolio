import test from 'node:test';
import assert from 'node:assert/strict';
import { copyText } from '../src/shared/copyText.js';

test('clipboard denial falls back to selection and restores focus', async () => {
  const calls = [];
  const field = { style: {}, setAttribute() {}, select: () => calls.push('select'), remove: () => calls.push('remove') };
  const document = { activeElement: { focus: () => calls.push('focus') }, createElement: () => field,
    body: { appendChild() {} }, execCommand: command => { calls.push(command); return true; } };
  const navigator = { clipboard: { writeText: async () => { throw new Error('Denied'); } } };
  assert.equal(await copyText('test@example.com', { navigator, document }), true);
  assert.equal(field.value, 'test@example.com');
  assert.deepEqual(calls, ['select', 'copy', 'remove', 'focus']);
});

test('copy reports failure when browser APIs are unavailable', async () => {
  assert.equal(await copyText('text', {}), false);
});

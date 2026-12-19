import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyMessage, filterMessages, messageRecord, newestMessageId, sortMessages, validateMessage } from '../src/shared/messages.js';

const valid = { ...emptyMessage, name: ' Ada Lovelace ', email: 'ada@example.com', subject: 'Hello', message: ' I have a question. ' };

test('requires a name, valid email and message', () => {
  assert.deepEqual(Object.keys(validateMessage(emptyMessage)).sort(), ['email', 'message', 'name']);
  assert.deepEqual(validateMessage(valid), {});
  assert.ok(validateMessage({ ...valid, email: 'not-an-email' }).email);
});

test('limits message fields and optional subject length', () => {
  assert.ok(validateMessage({ ...valid, name: 'x'.repeat(101) }).name);
  assert.ok(validateMessage({ ...valid, email: `${'x'.repeat(250)}@a.com` }).email);
  assert.ok(validateMessage({ ...valid, subject: 'x'.repeat(161) }).subject);
  assert.ok(validateMessage({ ...valid, message: 'x'.repeat(5001) }).message);
});

test('trims submitted values and starts messages as unread', () => {
  assert.deepEqual(messageRecord(valid, 123), {
    name: 'Ada Lovelace', email: 'ada@example.com', subject: 'Hello', message: 'I have a question.', createdAt: 123, read: false, important: false
  });
});

test('sorts newest messages first and retains generated IDs', () => {
  assert.deepEqual(sortMessages({ old: { createdAt: 10 }, fresh: { createdAt: 20 } }).map(item => item.id), ['fresh', 'old']);
  assert.deepEqual(sortMessages(null), []);
});

test('chooses the newest unread notification target independent of ID order', () => {
  const messages = [
    { id: 'older', createdAt: 100, read: false },
    { id: 'read-newer', createdAt: 300, read: true },
    { id: 'newest', createdAt: 200, read: false }
  ];
  assert.equal(newestMessageId(messages, ['older', 'newest']), 'newest');
  assert.equal(newestMessageId(messages, ['newest', 'older']), 'newest');
  assert.equal(newestMessageId(messages, ['missing']), null);
  assert.equal(newestMessageId(messages, []), null);
});

test('filters read state and searches message content together', () => {
  const records = [
    { id: 'new', name: 'Ari', email: 'ari@example.com', subject: 'Portfolio', message: 'Hello there', read: false },
    { id: 'old', name: 'Sam', email: 'sam@example.com', subject: 'Question', message: 'About Python', read: true },
    { id: 'important', name: 'Lee', email: 'lee@example.com', subject: 'Follow up', message: 'Please review', read: true, important: true }
  ];
  assert.deepEqual(filterMessages(records, 'unread').map(item => item.id), ['new']);
  assert.deepEqual(filterMessages(records, 'read').map(item => item.id), ['old', 'important']);
  assert.deepEqual(filterMessages(records, 'important').map(item => item.id), ['important']);
  assert.deepEqual(filterMessages(records, 'all', 'PYTHON').map(item => item.id), ['old']);
  assert.deepEqual(filterMessages(records, 'unread', 'question'), []);
});

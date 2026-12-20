import test from 'node:test';
import assert from 'node:assert/strict';
import { ADMIN_UID, IDLE_LIMIT, SESSION_LIMIT, sessionIsValid } from '../src/shared/adminSession.js';
import { readFileSync } from 'node:fs';

test('admin UID matches the database rules', () => {
  const rules = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8')).rules;
  assert.ok(rules['.read'].includes(ADMIN_UID));
  assert.ok(rules['.write'].includes(ADMIN_UID));
});

test('sessions expire at the idle and absolute limits', () => {
  const loginAt = 1_000_000;
  const session = { loginAt, lastActiveAt: loginAt };
  assert.equal(sessionIsValid(session, loginAt + IDLE_LIMIT - 1), true);
  assert.equal(sessionIsValid(session, loginAt + IDLE_LIMIT), false);
  const active = { loginAt, lastActiveAt: loginAt + SESSION_LIMIT - 1000 };
  assert.equal(sessionIsValid(active, loginAt + SESSION_LIMIT - 1), true);
  assert.equal(sessionIsValid(active, loginAt + SESSION_LIMIT), false);
});

test('missing, malformed and future timestamps are rejected', () => {
  assert.equal(sessionIsValid(null, 100), false);
  assert.equal(sessionIsValid({ loginAt: '1', lastActiveAt: 2 }, 100), false);
  assert.equal(sessionIsValid({ loginAt: 1, lastActiveAt: 101 }, 100), false);
  assert.equal(sessionIsValid({ loginAt: 3, lastActiveAt: 2 }, 100), false);
});

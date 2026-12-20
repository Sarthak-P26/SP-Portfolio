import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ACTIVITY_WRITE_INTERVAL, ADMIN_UID, REMINDER_DELAY, SESSION_KEY, recordAdminActivity, sessionDecision } from '../src/shared/adminSession.js';

test('admin UID matches the database rules', () => {
  const rules = JSON.parse(readFileSync(new URL('../database.rules.json', import.meta.url), 'utf8')).rules;
  assert.ok(rules['.read'].includes(ADMIN_UID));
  assert.ok(rules['.write'].includes(ADMIN_UID));
});

test('inactivity offers a reminder and never expires an open session', () => {
  const session = { loginAt: 1000, lastActiveAt: 2000 };
  assert.equal(sessionDecision(session, 2000 + REMINDER_DELAY - 1), 'active');
  assert.equal(sessionDecision(session, 2000 + REMINDER_DELAY), 'warning');
  assert.equal(sessionDecision(session, 2000 + 30 * REMINDER_DELAY), 'warning');
});

test('a resumed open session after sleep offers a reminder without expiring', () => {
  const lastActiveAt = Date.parse('2026-12-20T12:00:00Z');
  const session = { loginAt: lastActiveAt - 1000, lastActiveAt };
  assert.equal(sessionDecision(session, lastActiveAt + 8 * REMINDER_DELAY), 'warning');
});

test('recent activity resets the reminder after a long editing session', () => {
  const loginAt = 1000;
  const lastActiveAt = loginAt + 4 * REMINDER_DELAY;
  assert.equal(sessionDecision({ loginAt, lastActiveAt }, lastActiveAt + 1000), 'active');
});

test('invalid and future timestamps are rejected', () => {
  for (const session of [null, { loginAt: '1', lastActiveAt: 2 }, { loginAt: 1, lastActiveAt: 101 }, { loginAt: 3, lastActiveAt: 2 }]) {
    assert.equal(sessionDecision(session, 100), 'expired');
  }
});

test('activity writes are throttled and staying signed in resets the reminder', t => {
  let now = 1_000_000;
  t.mock.method(Date, 'now', () => now);
  const saved = new Map([[SESSION_KEY, JSON.stringify({ token: 'test', loginAt: now, lastActiveAt: now })]]);
  let writes = 0;
  const globals = { document: { cookie: 'portfolio_admin_session=test' }, localStorage: {
    getItem: key => saved.get(key) ?? null,
    setItem: (key, value) => { writes++; saved.set(key, value); }
  } };
  for (const [key, value] of Object.entries(globals)) {
    const previous = Object.getOwnPropertyDescriptor(globalThis, key);
    Object.defineProperty(globalThis, key, { configurable: true, value });
    t.after(() => { if (previous) Object.defineProperty(globalThis, key, previous); else delete globalThis[key]; });
  }
  now += ACTIVITY_WRITE_INTERVAL - 1;
  assert.equal(recordAdminActivity(), true);
  assert.equal(writes, 0);
  now++;
  recordAdminActivity();
  assert.equal(JSON.parse(saved.get(SESSION_KEY)).lastActiveAt, now);
  now += 24 * REMINDER_DELAY;
  assert.equal(recordAdminActivity({ force: true }), true);
  assert.equal(sessionDecision(JSON.parse(saved.get(SESSION_KEY)), now), 'active');
});

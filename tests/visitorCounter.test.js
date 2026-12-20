import test from 'node:test';
import assert from 'node:assert/strict';
import { isLocalHostname, visitorDate } from '../src/shared/visitorCounter.js';

test('visitor date changes at midnight in Kolkata', () => {
  assert.equal(visitorDate(new Date('2026-12-20T18:29:59Z')), '2026-12-20');
  assert.equal(visitorDate(new Date('2026-12-20T18:30:00Z')), '2026-12-21');
});

test('local development hosts are excluded', () => {
  for (const host of ['localhost', 'app.localhost', '127.0.0.1', '[::1]', '0.0.0.0']) {
    assert.equal(isLocalHostname(host), true);
  }
  assert.equal(isLocalHostname('portfolio.example'), false);
});

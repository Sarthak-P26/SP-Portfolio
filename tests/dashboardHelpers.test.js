import test from 'node:test';
import assert from 'node:assert/strict';
import { firstNameFrom, kolkataDateKey, lastSevenDays, previousDateKey } from '../src/admin/dashboard/dashboardHelpers.js';
import { visitorRange } from '../src/admin/dashboard/visitorAnalytics.js';
import { inboxSummary } from '../src/admin/dashboard/overviewHelpers.js';

test('Kolkata date keys and calendar subtraction cross midnight and year boundaries', () => {
  assert.equal(kolkataDateKey(new Date('2026-12-31T18:30:00Z')), '2027-01-01');
  assert.equal(previousDateKey('2027-01-01', 1), '2026-12-31');
  assert.equal(previousDateKey('2024-03-01', 1), '2024-02-29');
});

test('Kolkata dates change between 23:59 and 00:01 IST around UTC midnight', () => {
  assert.equal(kolkataDateKey(new Date('2026-12-31T18:29:00Z')), '2026-12-31');
  assert.equal(kolkataDateKey(new Date('2026-12-31T18:31:00Z')), '2027-01-01');
  assert.equal(kolkataDateKey(new Date('2026-12-31T23:59:00Z')), '2027-01-01');
  assert.equal(kolkataDateKey(new Date('2027-01-01T00:01:00Z')), '2027-01-01');
});

test('first-name extraction handles whitespace and missing names', () => {
  assert.equal(firstNameFrom('  Sarthak   Sharma  '), 'Sarthak');
  assert.equal(firstNameFrom('Asha\tRao'), 'Asha');
  assert.equal(firstNameFrom('Élodie'), 'Élodie');
  assert.equal(firstNameFrom(null), '');
  assert.equal(firstNameFrom('   '), '');
});

test('monthly sums and best day include only the selected year', () => {
  const daily = { '2026-01-01': 3, '2026-01-31': 2, '2026-02-01': 4, '2025-01-01': 9 };
  const range = visitorRange(daily, 'year', '2026-12-20');
  assert.equal(range.points.length, 12);
  assert.deepEqual(range.points.slice(0, 3).map(point => point.value), [5, 4, 0]);
  assert.deepEqual(range.best, { date: '2026-02-01', value: 4 });
});

test('last seven days include today and exclude the eighth day', () => {
  const daily = { '2026-12-26': 2, '2026-12-31': 3, '2027-01-01': 4, '2026-12-25': 100 };
  assert.equal(lastSevenDays(daily, '2027-01-01'), 9);
  assert.equal(lastSevenDays({}, '2027-01-01'), 0);
});

test('inbox counts use Kolkata dates for message timestamps', () => {
  const messages = [
    { createdAt: Date.parse('2026-12-31T18:30:00Z') },
    { createdAt: Date.parse('2026-12-27T18:30:00Z') },
    { createdAt: Date.parse('2026-12-27T18:29:59Z') },
    { createdAt: null }
  ];
  const summary = inboxSummary(messages, new Date('2027-01-01T12:00:00Z'));
  assert.equal(summary.total, 4);
  assert.equal(summary.thisWeek, 2);
});

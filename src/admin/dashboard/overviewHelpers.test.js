import test from 'node:test';
import assert from 'node:assert/strict';
import { contentRows, inboxSummary, relativeMessageTime } from './overviewHelpers.js';

test('inbox selects the latest three and counts the Kolkata calendar week', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const messages = [
    { id: 'old', createdAt: Date.parse('2026-12-13T18:00:00Z'), read: true },
    { id: 'week', createdAt: Date.parse('2026-12-13T19:00:00Z') },
    { id: 'new', createdAt: Date.parse('2026-12-20T10:00:00Z') },
    { id: 'middle', createdAt: Date.parse('2026-12-18T10:00:00Z'), read: true }
  ];
  const summary = inboxSummary(messages, now);
  assert.deepEqual(summary.latest.map(message => message.id), ['new', 'middle', 'week']);
  assert.equal(summary.total, 4);
  assert.equal(summary.thisWeek, 3);
  assert.equal(summary.unread, 2);
});

test('relative message times handle missing and future timestamps', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  assert.equal(relativeMessageTime(Date.parse('2026-12-18T12:00:00Z'), now), '2 days ago');
  assert.equal(relativeMessageTime(null, now), 'Unknown time');
  assert.equal(relativeMessageTime(now.getTime() + 1000, now), 'Just now');
});

test('relative message times cover unit boundaries and invalid values', () => {
  const now = new Date('2026-12-20T12:00:00Z');
  const minute = 60_000;
  for (const [elapsed, expected] of [
    [59_000, 'Just now'], [minute, '1 minute ago'], [60 * minute, '1 hour ago'],
    [24 * 60 * minute, '1 day ago'], [7 * 24 * 60 * minute, '1 week ago'],
    [30 * 24 * 60 * minute, '1 month ago'], [365 * 24 * 60 * minute, '1 year ago']
  ]) assert.equal(relativeMessageTime(now.getTime() - elapsed, now), expected);
  for (const value of [undefined, 0, -1, NaN, Infinity, 'invalid']) {
    assert.equal(relativeMessageTime(value, now), 'Unknown time');
  }
});

test('content rows use cached counts and preserve unavailable states', () => {
  const ready = data => ({ status: 'ready', data });
  const rows = contentRows({ projects: ready({ total: 3, published: 2 }), skills: ready(5),
    publishedSkills: ready(4), certificates: { status: 'error' }, publishedCertificates: { status: 'error' },
    education: ready(1), publishedEducation: ready(1) });
  assert.deepEqual(rows.map(row => [row.published, row.hidden]), [[2, 1], [4, 1], [null, null], [1, 0]]);
  assert.equal(rows[3].href, '#/education');
});

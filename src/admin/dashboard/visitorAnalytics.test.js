import test from 'node:test';
import assert from 'node:assert/strict';
import { chartBand, chartLabelIndices, chartTicks, compareVisits, isFutureMonth, MONTH_LABELS, visitorRange } from './visitorAnalytics.js';

test('seven-day ranges compare with the immediately preceding seven days', () => {
  const daily = { '2027-01-01': 5, '2026-12-26': 2, '2026-12-25': 4, '2026-12-19': 3 };
  const range = visitorRange(daily, '7', '2027-01-01');
  assert.equal(range.points.length, 7);
  assert.equal(range.points[0].date, '2026-12-26');
  assert.equal(range.total, 7);
  assert.equal(range.previous, 7);
  assert.deepEqual(range.best, { date: '2027-01-01', value: 5 });
  assert.equal(range.comparison.label, 'No change');
});

test('thirty-day and yearly ranges aggregate daily values', () => {
  const daily = { '2026-01-01': 3, '2026-01-31': 4, '2026-12-20': 5, '2025-12-20': 2 };
  assert.equal(visitorRange(daily, '30', '2026-12-20').points.length, 30);
  const year = visitorRange(daily, 'year', '2026-12-20', '2026');
  assert.equal(year.points.length, 12);
  assert.equal(year.points[0].value, 7);
  assert.equal(year.total, 12);
  assert.equal(year.previous, 2);
  assert.equal(year.comparison.label, 'up 500%');
});

test('comparisons never divide by zero', () => {
  assert.equal(compareVisits(5, 0).label, 'New');
  assert.equal(compareVisits(0, 0).label, 'No change');
  assert.equal(compareVisits(5, 10).label, 'down 50%');
  assert.equal(compareVisits(1001, 1000).label, 'up <1%');
});

test('yearly charts ignore invalid date keys', () => {
  const range = visitorRange({ '2026-02-30': 100, '2026-02-28': 2, '2026-99-99': 10 }, 'year', '2026-12-20');
  assert.equal(range.total, 2);
  assert.equal(range.best.date, '2026-02-28');
});

test('rolling periods include today and compare with adjacent non-overlapping days', () => {
  const daily = {
    '2026-07-01': 1000, '2026-06-30': 8, '2026-06-24': 2, '2026-06-23': 4,
    '2026-06-17': 1, '2026-06-16': 20, '2026-06-01': 3, '2026-05-31': 6,
    '2026-05-02': 5, '2026-05-01': 100
  };
  const week = visitorRange(daily, '7', '2026-06-30');
  assert.equal(week.points[0].date, '2026-06-24');
  assert.equal(week.points.at(-1).date, '2026-06-30');
  assert.equal(week.total, 10);
  assert.equal(week.previous, 5);
  assert.equal(week.comparison.label, 'up 100%');
  const month = visitorRange(daily, '30', '2026-06-30');
  assert.equal(month.points[0].date, '2026-06-01');
  assert.equal(month.total, 38);
  assert.equal(month.previous, 11);
});

test('year aggregation separates calendar years and zero-baseline deltas', () => {
  const range = visitorRange({ '2025-12-31': 4, '2026-01-01': 2, '2026-01-31': 3,
    '2026-12-31': 7, '2027-01-01': 100 }, 'year', '2026-12-31', '2026');
  assert.deepEqual(range.points.map(point => point.value), [5, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 7]);
  assert.equal(range.total, 12);
  assert.equal(range.previous, 4);
  assert.deepEqual(compareVisits(0, 5), { label: 'down 100%', tone: 'warning' });
  assert.deepEqual(compareVisits(1, 0), { label: 'New', tone: 'success' });
  assert.deepEqual(compareVisits(0, 0), { label: 'No change', tone: 'neutral' });
});

test('chart labels use equal seven-day steps across a month boundary', () => {
  assert.deepEqual([...chartLabelIndices('7', 7)], [0, 1, 2, 3, 4, 5, 6]);
  const points = visitorRange({}, '30', '2026-03-05').points;
  const labels = [...chartLabelIndices('30', points.length)];
  assert.deepEqual(labels, [1, 8, 15, 22, 29]);
  assert.deepEqual(labels.map(index => points[index].date), ['2026-02-05', '2026-02-12', '2026-02-19', '2026-02-26', '2026-03-05']);
});

test('year labels and future months follow the selected year and current month', () => {
  assert.equal(MONTH_LABELS[8], 'Sep');
  assert.deepEqual([...chartLabelIndices('year', 12)], Array.from({ length: 12 }, (_, i) => i));
  assert.deepEqual([...chartLabelIndices('year', 12, true)].map(index => MONTH_LABELS[index]), ['Jan', 'Mar', 'Jun', 'Sep', 'Dec']);
  assert.equal(chartLabelIndices('year', 12, false).size, 12);
  for (const today of ['2026-01-15', '2026-06-20', '2026-12-31']) {
    assert.equal(isFutureMonth(today.slice(0, 7), today), false);
    assert.equal(isFutureMonth('2025-12', today), false);
    assert.equal(isFutureMonth('2027-01', today), true);
  }
  assert.equal(isFutureMonth('2026-07', '2026-06-20'), true);
});

test('chart ticks are whole numbers and bands share the same sizing rule', () => {
  for (const [max, ticks] of [[0, [0]], [1, [0, 1]], [3, [0, 3]], [4, [0, 2, 4]], [5, [0, 3, 5]], [10, [0, 5, 10]]]) {
    assert.deepEqual(chartTicks(max), ticks);
  }
  for (const count of [7, 30, 12]) {
    assert.deepEqual(chartBand(count * 20, count, 3, 48, 0.6), { slot: 20, bar: 12 });
  }
  assert.equal(chartBand(10, 2, 3, 48, 0.6).bar, 3);
  assert.equal(chartBand(200, 2, 3, 48, 0.6).bar, 48);
});

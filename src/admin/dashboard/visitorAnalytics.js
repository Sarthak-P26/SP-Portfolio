import { countValue, previousDateKey } from './dashboardHelpers.js';
import { formatNumber } from './widgetState.js';

const sum = points => points.reduce((total, point) => total + point.value, 0);

export const MONTH_LABELS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function isFutureMonth(date, today) {
  return Boolean(today && date && date > today.slice(0, 7));
}

export function chartLabelIndices(period, count, compact = false) {
  if (!count) return new Set();
  if (period === '7') return new Set(Array.from({ length: count }, (_, index) => index));
  if (period === 'year') return new Set(Array.from({ length: count }, (_, index) => index)
    .filter(index => !compact || index === 0 || index % 3 === 2));
  const indices = [];
  for (let index = count - 1; index >= 0; index -= 7) indices.unshift(index);
  return new Set(indices);
}

export function chartTicks(max) {
  const wholeMax = Math.max(0, Math.ceil(max));
  if (!wholeMax) return [0];
  return wholeMax < 4 ? [0, wholeMax] : [0, Math.round(wholeMax / 2), wholeMax];
}

export function chartBand(plotWidth, count, minWidth, maxWidth, fill) {
  const slot = plotWidth / Math.max(1, count);
  return { slot, bar: Math.min(maxWidth, Math.max(minWidth, slot * fill)) };
}

function daysEnding(daily, today, length, offset = 0) {
  return Array.from({ length }, (_, index) => {
    const date = previousDateKey(today, offset + length - index - 1);
    return { date, value: countValue(daily?.[date]) };
  });
}

function yearDays(daily, year) {
  return Object.entries(daily || {}).filter(([date]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !date.startsWith(`${year}-`)) return false;
    const parsed = new Date(`${date}T12:00:00Z`);
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
  })
    .map(([date, value]) => ({ date, value: countValue(value) }));
}

export function compareVisits(total, previous) {
  if (!previous) return total ? { label: 'New', tone: 'success' } : { label: 'No change', tone: 'neutral' };
  const change = (total - previous) / previous * 100;
  if (!change) return { label: 'No change', tone: 'neutral' };
  const magnitude = Math.abs(change);
  const percent = magnitude < 1 ? '<1%' : `${formatNumber(Math.round(magnitude))}%`;
  return { label: `${change > 0 ? 'up' : 'down'} ${percent}`, tone: change > 0 ? 'success' : 'warning' };
}

export function visitorRange(daily, period, today, year = today.slice(0, 4)) {
  let days, points, previous;
  if (period === 'year') {
    days = yearDays(daily, year);
    previous = sum(yearDays(daily, String(Number(year) - 1).padStart(4, '0')));
    points = Array.from({ length: 12 }, (_, index) => {
      const date = `${year}-${String(index + 1).padStart(2, '0')}`;
      return { date, value: sum(days.filter(day => day.date.startsWith(`${date}-`))) };
    });
  } else {
    const length = period === '30' ? 30 : 7;
    days = daysEnding(daily, today, length);
    points = days;
    previous = sum(daysEnding(daily, today, length, length));
  }
  const total = sum(points);
  const best = days.reduce((current, day) => day.value > (current?.value || 0) ? day : current, null);
  return { points, total, previous, best, comparison: compareVisits(total, previous) };
}

export function formatVisitDate(date, options = { weekday: 'long' }) {
  const full = date.length === 7 ? `${date}-01` : date;
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(new Date(`${full}T12:00:00Z`));
}

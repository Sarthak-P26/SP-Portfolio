import { visitorDate } from '../../shared/visitorCounter.js';

export { visitorDate as kolkataDateKey };

export function firstNameFrom(name) {
  return String(name || '').trim().split(/\s+/)[0];
}

// Date keys are calendar dates, so UTC arithmetic avoids the browser's local zone.
export function previousDateKey(key, days) {
  const date = new Date(`${key}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

export function countValue(value) {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? value : 0;
}

export function lastSevenDays(daily, today) {
  return Array.from({ length: 7 }, (_, index) => previousDateKey(today, index))
    .reduce((sum, key) => sum + countValue(daily?.[key]), 0);
}

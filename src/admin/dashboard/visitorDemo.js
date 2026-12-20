import { previousDateKey } from './dashboardHelpers.js';

// This module is imported only by the Vite development branch.
export function visitorDemo(mode, today) {
  if (mode === 'error') throw new Error('Demo visitor read failed');
  if (mode === 'loading') return { status: 'loading' };
  if (mode === 'empty') return { status: 'ready', data: { total: 0, daily: {} } };
  const daily = Object.fromEntries(Array.from({ length: 65 }, (_, index) => [
    previousDateKey(today, index), (index * 7 + 3) % 13
  ]));
  return { status: 'ready', data: { daily, total: Object.values(daily).reduce((sum, value) => sum + value, 0) } };
}

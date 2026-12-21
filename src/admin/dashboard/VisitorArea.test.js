import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

test('visitor chart renders readable date labels for daily and yearly ranges', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { default: VisitorArea } = await server.ssrLoadModule('/src/admin/dashboard/VisitorArea.jsx');
    const days = Array.from({ length: 7 }, (_, index) => ({ date: `2026-12-${String(15 + index).padStart(2, '0')}`, value: index === 5 ? 2 : 0 }));
    const week = renderToStaticMarkup(React.createElement(VisitorArea, { points: days, period: '7', today: '2026-12-21', summary: '7 visits' }));
    assert.match(week, /class="dashboard-chart-axis-labels"/);
    assert.match(week, /class="dashboard-visitor-line"/);
    assert.match(week, /visitor-fill/);
    assert.match(week, />Tue<\/span>/);
    assert.match(week, />Mon<\/span>/);
    const year = renderToStaticMarkup(React.createElement(VisitorArea, {
      points: Array.from({ length: 12 }, (_, index) => ({ date: `2026-${String(index + 1).padStart(2, '0')}`, value: 0 })),
      period: 'year', today: '2026-12-21', summary: 'year visits'
    }));
    assert.match(year, />Jan<\/span>/);
    assert.match(year, />Dec<\/span>/);
    const empty = renderToStaticMarkup(React.createElement(VisitorArea, {
      points: days.map(point => ({ ...point, value: 0 })), period: '7', today: '2026-12-21', summary: '0 visits'
    }));
    assert.match(empty, /dashboard-chart-axis-labels/);
    assert.match(empty, /dashboard-chart-y-label/);
    assert.match(empty, /aria-label="0 visits"/);
  } finally { await server.close(); }
});

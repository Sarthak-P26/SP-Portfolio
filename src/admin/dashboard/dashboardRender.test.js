import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

test('dashboard shows project, visitor and certificate totals while keeping the main content overview', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { default: DashboardPage } = await server.ssrLoadModule('/src/admin/dashboard/DashboardPage.jsx');
    const ready = data => ({ status: 'ready', data });
    const data = {
      profile: ready({ name: 'Test' }),
      projects: ready({ total: 3, published: 2, hidden: 1, missingSource: 0 }),
      skills: ready(0), publishedSkills: ready(0), education: ready(0), publishedEducation: ready(0),
      certificates: ready(3), publishedCertificates: ready(2), visitors: { status: 'error' }, inbox: ready([]), retry() {}
    };
    const render = () => renderToStaticMarkup(React.createElement(DashboardPage, { data }));
    let html = render();
    assert.match(html, /Couldn’t load visitor analytics/);
    assert.match(html, /Projects/);
    assert.match(html, /2 of 3/);
    assert.match(html, /Visitors, last 7 days/);
    assert.match(html, /Unread messages/);
    assert.match(html, /Unread messages/);
    assert.match(html, /Certificates/);
    assert.match(html, /1 hidden/);
    assert.match(html, /2 of 3/);
    assert.doesNotMatch(html, /Active projects|Inactive projects/);
    assert.match(html, /Visitors/);
    assert.match(html, /Content overview/);
    assert.match(html, /WELCOME BACK/);
    assert.match(html, /dashboard-hero-network/);
    assert.match(html, /dashboard-network-pointer-links/);
    assert.match(html, /dashboard-network-flow/);
    assert.doesNotMatch(html, /dashboard-hero-orbit/);
    assert.doesNotMatch(html, /dashboard-hero-canvas/);
    assert.match(html, /Good evening/);
    assert.doesNotMatch(html, /December 21/);
    assert.doesNotMatch(html, /Open site|Add to portfolio|Next steps|Portfolio readiness/);
    data.visitors = { status: 'loading' };
    html = render();
    assert.match(html, /Loading visitor analytics/);
    assert.match(html, /Content overview/);
    data.visitors = ready({ total: 0, daily: {} });
    html = render();
    assert.match(html, /No visits yet/);
    data.projects = { status: 'error' };
    html = render();
    assert.match(html, /Retry Projects counts/);
    assert.match(html, /No visits yet/);
    assert.doesNotMatch(html, /Inbox pulse|Next steps|Portfolio readiness/);
  } finally { await server.close(); }
});

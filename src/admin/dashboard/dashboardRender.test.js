import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

test('dashboard renders independent loading, empty and failed widgets', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true }, appType: 'custom' });
  try {
    const { default: DashboardPage } = await server.ssrLoadModule('/src/admin/dashboard/DashboardPage.jsx');
    const ready = data => ({ status: 'ready', data });
    const data = {
      profile: ready({ name: 'Test' }), profileFields: ready({}), resume: ready(false), links: ready(0),
      projects: ready({ total: 0, published: 0, hidden: 0, missingSource: 0 }),
      skills: ready(0), publishedSkills: ready(0), education: ready(0), publishedEducation: ready(0),
      certificates: ready(0), publishedCertificates: ready(0), inbox: ready([]), visitors: { status: 'error' }, retry() {}
    };
    data.readiness = data;
    const render = () => renderToStaticMarkup(React.createElement(DashboardPage, { data, onOpenMessage() {} }));
    let html = render();
    assert.match(html, /Couldn’t load visitor analytics/);
    assert.match(html, /No messages yet/);
    assert.match(html, /Content overview/);
    data.visitors = { status: 'loading' };
    data.inbox = { status: 'error' };
    html = render();
    assert.match(html, /Loading visitor analytics/);
    assert.match(html, /Couldn’t load inbox/);
    assert.match(html, /Content overview/);
    data.visitors = ready({ total: 0, daily: {} });
    html = render();
    assert.match(html, /No visits yet/);
    assert.match(html, /Couldn’t load inbox/);
    data.inbox = ready([{ id: 'one', name: 'Visitor', read: false }]);
    data.projects = { status: 'error' };
    html = render();
    assert.match(html, /dashboard-kpi-detail is-action/);
    assert.match(html, /Retry Projects counts/);
    assert.match(html, /No visits yet/);
    assert.match(html, /Open inbox/);
  } finally { await server.close(); }
});

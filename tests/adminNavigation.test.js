import test from 'node:test';
import assert from 'node:assert/strict';
import { navigateFromDrawer } from '../src/shared/adminNavigation.js';

test('section selection replaces the drawer entry and notifies the router', () => {
  const events = [];
  const browser = {
    location: { href: 'http://localhost/admin.html#/dashboard' },
    history: { state: { portfolioDialog: 'drawer', other: true }, replaceState(state, _, hash) {
      this.state = state; browser.location.href = `http://localhost/admin.html${hash}`;
    } },
    HashChangeEvent: class { constructor(type, urls) { Object.assign(this, { type, ...urls }); } },
    dispatchEvent: event => events.push(event)
  };
  navigateFromDrawer('skills', browser);
  assert.deepEqual(browser.history.state, { other: true });
  assert.equal(events[0].oldURL, 'http://localhost/admin.html#/dashboard');
  assert.equal(events[0].newURL, 'http://localhost/admin.html#/skills');
});

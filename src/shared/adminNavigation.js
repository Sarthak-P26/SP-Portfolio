// Replace the drawer's temporary history entry with the selected route.
export function navigateFromDrawer(route, browser = window) {
  const oldURL = browser.location.href;
  const state = { ...browser.history.state };
  delete state.portfolioDialog;
  browser.history.replaceState(state, '', `#/${route}`);
  browser.dispatchEvent(new browser.HashChangeEvent('hashchange', { oldURL, newURL: browser.location.href }));
}

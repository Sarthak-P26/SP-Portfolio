const prefix = 'portfolio.adminTab.';
const reloadKey = 'portfolio.adminTabReload';
const fallbackGrace = 3 * 60 * 1000;
let stopPresence;
let presenceToken;

function navigationIsReload() {
  return performance.getEntriesByType('navigation')[0]?.type === 'reload';
}

function fallbackTabExists(token) {
  try {
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (!key?.startsWith(prefix)) continue;
      const tab = JSON.parse(localStorage.getItem(key));
      const age = Date.now() - tab?.at;
      if (tab?.token === token && age >= 0 && age <= fallbackGrace) return true;
    }
  } catch { /* Storage may be unavailable. */ }
  return false;
}

// Locks are released by the browser when a tab closes, including after a crash.
export async function openAdminTab(session, { fresh = false, allowReload = true, onRestore } = {}) {
  if (!session?.token) return false;
  if (stopPresence && presenceToken === session.token) return true;
  stopPresence?.();
  let reload = false;
  try { reload = allowReload && navigationIsReload() && sessionStorage.getItem(reloadKey) === session.token; } catch { /* Storage may be blocked. */ }
  const name = prefix + session.token;
  let locksAvailable = false;
  let otherTab = false;
  try {
    if (navigator.locks?.query && navigator.locks?.request) {
      const { held } = await navigator.locks.query();
      locksAvailable = true;
      otherTab = held.some(lock => lock.name === name);
    }
  } catch { /* Fall back to tab records. */ }
  if (!fresh && !reload && !(locksAvailable ? otherTab : fallbackTabExists(session.token))) return false;

  const key = prefix + `${session.token}.${Math.random().toString(36).slice(2)}`;
  function beat() {
    try { localStorage.setItem(key, JSON.stringify({ token: session.token, at: Date.now() })); } catch { /* Storage may be blocked. */ }
  }
  let release;
  if (locksAvailable) {
    try {
      await new Promise((resolve, reject) => {
        const held = new Promise(done => { release = done; });
        navigator.locks.request(name, { mode: 'shared' }, () => { resolve(); return held; }).catch(reject);
      });
    } catch { release = null; }
  }
  try { sessionStorage.setItem(reloadKey, session.token); } catch { /* Reload may require sign-in. */ }
  beat();
  const timer = window.setInterval(beat, 30000);
  function close(event) {
    window.clearInterval(timer);
    release?.();
    try { localStorage.removeItem(key); } catch { /* Storage may be blocked. */ }
    window.removeEventListener('pagehide', close);
    if (!event?.persisted) window.removeEventListener('pageshow', restore);
    stopPresence = null;
    presenceToken = null;
  }
  function restore(event) {
    if (!event.persisted) return;
    window.removeEventListener('pageshow', restore);
    void openAdminTab(session, { allowReload: false, onRestore }).then(ok => { if (!ok) onRestore?.(); });
  }
  stopPresence = close;
  presenceToken = session.token;
  window.addEventListener('pagehide', close);
  window.addEventListener('pageshow', restore);
  return true;
}

export function closeAdminTab() { stopPresence?.(); }

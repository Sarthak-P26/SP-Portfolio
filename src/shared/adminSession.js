// Keep this UID in sync with the owner UID in database.rules.json.
export const ADMIN_UID = '9D74R9T0AGaTlqcvikd7vpg93c33';
export const SESSION_KEY = 'portfolio.adminSession';
export const IDLE_LIMIT = 2 * 60 * 60 * 1000;
export const SESSION_LIMIT = 12 * 60 * 60 * 1000;

export function sessionIsValid(session, now = Date.now()) {
  if (!session || !Number.isFinite(session.loginAt) || !Number.isFinite(session.lastActiveAt)) return false;
  const { loginAt, lastActiveAt } = session;
  return loginAt > 0 && loginAt <= lastActiveAt && lastActiveAt <= now &&
    now - loginAt < SESSION_LIMIT && now - lastActiveAt < IDLE_LIMIT;
}

function sessionCookie() {
  return document.cookie.split('; ').find(part => part.startsWith('portfolio_admin_session='))?.split('=')[1];
}

export function readAdminSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    return session?.token && session.token === sessionCookie() ? session : null;
  } catch { return null; }
}

export function startAdminSession() {
  const now = Date.now();
  const token = Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  const session = { token, loginAt: now, lastActiveAt: now };
  // A session cookie normally ends when the browser closes. Some browsers restore
  // session cookies when their session-restore feature is enabled.
  document.cookie = `portfolio_admin_session=${token}; Path=/; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* Storage may be blocked. */ }
  try { document.cookie = 'portfolio_admin_session=; Path=/; SameSite=Strict; Max-Age=0'; } catch { /* Cookies may be blocked. */ }
}

export function recordAdminActivity() {
  const session = readAdminSession();
  const now = Date.now();
  if (!sessionIsValid(session, now)) return false;
  if (now - session.lastActiveAt >= 10000) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, lastActiveAt: now })); }
    catch { return false; }
  }
  return true;
}

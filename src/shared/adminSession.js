import { createId } from './createId.js';

export const ADMIN_UID = '9D74R9T0AGaTlqcvikd7vpg93c33';
export const SESSION_KEY = 'portfolio.adminSession';
export const REMINDER_DELAY = 60 * 60 * 1000;
export const ACTIVITY_WRITE_INTERVAL = 15 * 1000;

// An open tab never expires because of inactivity.
export function sessionDecision(session, now = Date.now()) {
  if (!session || !Number.isFinite(session.loginAt) || !Number.isFinite(session.lastActiveAt)) return 'expired';
  const { loginAt, lastActiveAt } = session;
  if (loginAt <= 0 || loginAt > lastActiveAt || lastActiveAt > now) return 'expired';
  return now - lastActiveAt >= REMINDER_DELAY ? 'warning' : 'active';
}

export function sessionIsValid(session, now = Date.now()) {
  return sessionDecision(session, now) !== 'expired';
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
  let token;
  try {
    token = Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  } catch {
    // This marker coordinates tabs. Firebase still authenticates the user.
    token = createId(null);
  }
  const session = { token, loginAt: now, lastActiveAt: now };
  document.cookie = `portfolio_admin_session=${token}; Path=/; SameSite=Strict${location.protocol === 'https:' ? '; Secure' : ''}`;
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function clearAdminSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* Storage may be blocked. */ }
  try { document.cookie = 'portfolio_admin_session=; Path=/; SameSite=Strict; Max-Age=0'; } catch { /* Cookies may be blocked. */ }
}

export function recordAdminActivity({ force = false } = {}) {
  const session = readAdminSession();
  const now = Date.now();
  if (!sessionIsValid(session, now)) return false;
  if (force || now - session.lastActiveAt >= ACTIVITY_WRITE_INTERVAL) {
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ ...session, lastActiveAt: now })); }
    catch { return false; }
  }
  return true;
}

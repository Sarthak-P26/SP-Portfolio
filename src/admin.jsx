// Provides the admin sign-in page and a placeholder dashboard after authentication.
import React, { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './shared/firebase.js';
import { ADMIN_UID, SESSION_KEY, clearAdminSession, readAdminSession, recordAdminActivity, sessionIsValid, startAdminSession } from './shared/adminSession.js';
import { clearReadCache, readPath, subscribePath } from './shared/db.js';
import { newestMessageId } from './shared/messages.js';
import useOverlayHistory from './shared/useOverlayHistory.js';
import Modal from './admin/components/Modal.jsx';
import './shared/styles.css';

const DemoPage = lazy(() => import('./admin/DemoPage.jsx'));
const AboutPage = lazy(() => import('./admin/AboutPage.jsx'));
const SkillsPage = lazy(() => import('./admin/SkillsPage.jsx'));
const ProjectsPage = lazy(() => import('./admin/ProjectsPage.jsx'));
const EducationPage = lazy(() => import('./admin/EducationPage.jsx'));
const CertificatesPage = lazy(() => import('./admin/CertificatesPage.jsx'));
const MessagesPage = lazy(() => import('./admin/MessagesPage.jsx'));
function friendlyError(error) {
  if (error.code === 'auth/too-many-requests') return 'Too many attempts. Please wait a while and try again.';
  if (error.code === 'auth/network-request-failed') return 'Network problem. Check your internet connection and try again.';
  if (['auth/invalid-credential', 'auth/invalid-email', 'auth/user-not-found', 'auth/wrong-password'].includes(error.code)) return 'Email or password is incorrect.';
  return 'Something went wrong. Please try again.';
}
function NewMessageNotice({ notice, onOpen, onDismiss }) {
  useEffect(() => {
    const timeout = window.setTimeout(onDismiss, 6000);
    return () => window.clearTimeout(timeout);
  }, [notice.id, onDismiss]);
  return <button type="button" className="new-message-notice" onClick={() => onOpen(notice.id)} aria-label={`New message from ${notice.name}. Open message.`}>
    <span className="new-message-notice-label">New message</span>
    <strong>{notice.name}</strong>
    <span className="new-message-notice-preview">{notice.subject || notice.preview}</span>
  </button>;
}

const adminPages = [
  { name: 'Dashboard', route: 'dashboard' }, { name: 'Projects', route: 'projects', count: 0 },
  { name: 'Add Project', route: 'add-project' }, { name: 'Skills', route: 'skills' },
  { name: 'Education', route: 'education' }, { name: 'Certificates', route: 'certificates', count: 0 },
  { name: 'Messages', route: 'messages', count: 0 }, { name: 'About & Links', route: 'about-links' }
];

function getCurrentRoute() {
  const route = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return route === 'demo' || adminPages.some(page => page.route === route) ? route : 'dashboard';
}

function DashboardShell({ user, onLogOut }) {
  const [route, setRoute] = useState(getCurrentRoute);
  const routeRef = useRef(route);
  const certificateDirty = useRef(false);
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const setCertificateDirty = useCallback(value => { certificateDirty.current = value; }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  useOverlayHistory(menuOpen, () => setMenuOpen(false));
  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event) { if (event.key === 'Escape') setMenuOpen(false); }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  const [projectCount, setProjectCount] = useState(0);
  const [certificateCount, setCertificateCount] = useState(0);
  const [unreadMessageCount, setUnreadMessageCount] = useState(0);
  const [newMessageIds, setNewMessageIds] = useState([]);
  const [messageNotification, setMessageNotification] = useState('');
  const [focusMessageId, setFocusMessageId] = useState('');
  const knownMessageIds = useRef(null);
  const messagesById = useRef(new Map());
  const clearNewMessage = useCallback(id => setNewMessageIds(current => current.filter(messageId => messageId !== id)), []);
  const highlightUnreadMessage = useCallback(id => setNewMessageIds(current => current.includes(id) ? current : [...current, id]), []);
  const clearFocusMessage = useCallback(() => setFocusMessageId(''), []);
  const dismissMessageNotification = useCallback(() => setMessageNotification(''), []);
  useEffect(() => {
    function updateRoute() {
      const next = getCurrentRoute();
      if (certificateDirty.current && next !== routeRef.current) {
        window.history.replaceState(window.history.state, '', `#/${routeRef.current}`);
        setPendingNavigation(next);
        setMenuOpen(false);
        return;
      }
      routeRef.current = next;
      setRoute(next); setMenuOpen(false);
    }
    window.addEventListener('hashchange', updateRoute);
    if (!window.location.hash) window.location.hash = '/dashboard';
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);
  useEffect(() => subscribePath('messages', value => {
    const entries = Object.entries(value || {}).map(([id, message]) => ({ ...message, id }));
    messagesById.current = new Map(entries.map(message => [message.id, message]));
    const currentIds = new Set(entries.map(message => message.id));
    let arrivals = [];
    if (knownMessageIds.current === null) {
      knownMessageIds.current = currentIds;
      setNewMessageIds(entries.filter(message => !message.read).map(message => message.id));
    }
    else {
      arrivals = entries.filter(message => !knownMessageIds.current.has(message.id));
      knownMessageIds.current = currentIds;
    }
    const unreadIds = new Set(entries.filter(message => !message.read).map(message => message.id));
    setNewMessageIds(current => [...new Set([
      ...current.filter(id => unreadIds.has(id)),
      ...arrivals.filter(message => !message.read).map(message => message.id)
    ])]);
    setUnreadMessageCount(unreadIds.size);
    if (arrivals.length) {
      const newest = [...arrivals].sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))[0];
      setMessageNotification({ id: newest.id, name: newest.name || 'Visitor', subject: newest.subject || '', preview: String(newest.message || '').replace(/\s+/g, ' ').trim().slice(0, 90) });
    }
  }), []);
  useEffect(() => {
    function warnBeforeUnload(event) {
      if (!certificateDirty.current) return;
      event.preventDefault(); event.returnValue = '';
    }
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, []);
  useEffect(() => {
    readPath('projects').then(result => {
      if (!result.error) setProjectCount(Object.keys(result.data || {}).length);
    });
    readPath('certificates').then(result => {
      if (!result.error) setCertificateCount(Object.keys(result.data || {}).length);
    });
  }, []);
  const activePage = adminPages.find(page => page.route === route) || { name: 'Component demo' };
  function logOut() {
    if (certificateDirty.current) setPendingNavigation('logout');
    else onLogOut();
  }
  function navigateAway() {
    const target = pendingNavigation;
    certificateDirty.current = false;
    setPendingNavigation(null);
    if (target === 'logout') onLogOut();
    else window.location.hash = `/${target}`;
  }
  function openMessages(messageId) {
    setMessageNotification('');
    const targetMessageId = messageId || newestMessageId([...messagesById.current.values()], newMessageIds);
    if (targetMessageId) setFocusMessageId(targetMessageId);
    if (certificateDirty.current && routeRef.current !== 'messages') {
      setPendingNavigation('messages');
      return;
    }
    if (routeRef.current !== 'messages') window.location.hash = '/messages';
  }

  return <div className="admin-layout">
    {menuOpen && <button className="sidebar-backdrop" aria-label="Close navigation" onClick={() => setMenuOpen(false)} />}
    <aside className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}>
      <div className="sidebar-heading"><p className="sidebar-title">Admin</p>
        {menuOpen && <button className="menu-toggle" aria-label="Close navigation" aria-expanded="true" onClick={() => setMenuOpen(false)}>×</button>}
      </div>
      <nav aria-label="Admin navigation">
        {adminPages.map(page => <a key={page.route} href={`#/${page.route}`}
          onClick={event => {
            if (certificateDirty.current && page.route !== route) {
              event.preventDefault(); setMenuOpen(false); setPendingNavigation(page.route);
            }
          }} className={route === page.route ? 'nav-link active' : 'nav-link'} aria-current={route === page.route ? 'page' : undefined}>
          <span>{page.name}</span>{page.count !== undefined && <span className="count-badge">{page.route === 'projects' ? projectCount : page.route === 'certificates' ? certificateCount : page.route === 'messages' ? unreadMessageCount : page.count}</span>}
        </a>)}
      </nav>
      <button className="sidebar-logout" onClick={logOut}>Logout</button>
    </aside>
    <section className="admin-main">
      <header className="top-bar">{!menuOpen && <button className="menu-button menu-toggle" aria-label="Open navigation" aria-expanded="false" onClick={() => setMenuOpen(true)}>☰</button>}<span>{user.email}</span><button type="button" className={`message-notification-button${newMessageIds.length ? ' has-new' : ''}`} aria-label={`Open messages${unreadMessageCount ? `, ${unreadMessageCount} unread` : ''}`} title="Messages" onClick={() => openMessages()}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>{unreadMessageCount > 0 && <span className="message-notification-badge">{unreadMessageCount}</span>}</button><button onClick={logOut}>Log out</button></header>
      <main className="page-content"><Suspense fallback={<p role="status">Loading page…</p>}>{route === 'demo' ? <DemoPage /> : route === 'about-links' ? <AboutPage /> : route === 'skills' ? <SkillsPage /> : route === 'education' ? <EducationPage /> : route === 'certificates' ? <CertificatesPage onCountChange={setCertificateCount} onDirtyChange={setCertificateDirty} /> : route === 'messages' ? <MessagesPage onUnreadCountChange={setUnreadMessageCount} newMessageIds={newMessageIds} onMessageRead={clearNewMessage} onMessageUnread={highlightUnreadMessage} focusMessageId={focusMessageId} onMessageFocused={clearFocusMessage} /> : ['projects', 'add-project'].includes(route) ? <ProjectsPage key={route} startAdding={route === 'add-project'} onCountChange={setProjectCount} /> : <h1>{activePage.name}</h1>}</Suspense></main>
    </section>
    {messageNotification && <NewMessageNotice notice={messageNotification} onOpen={openMessages} onDismiss={dismissMessageNotification} />}
    {pendingNavigation && <Modal title="Leave certificate editor?" historyEntry={false} onClose={() => setPendingNavigation(null)}>
      <p>Your certificate has unsaved changes. Stay to finish editing, or discard them and leave.</p>
      <div className="button-row"><button type="button" className="secondary-action" onClick={() => setPendingNavigation(null)}>Keep editing</button>
        <button type="button" className="danger-button" onClick={navigateAway}>Discard and leave</button></div>
    </Modal>}
  </div>;
}

class AdminErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) { return { error }; }

  render() {
    if (this.state.error) return <main className="auth-card"><h1>Admin page error</h1><p role="alert">{this.state.error.message || 'An unexpected error occurred.'}</p></main>;
    return this.props.children;
  }
}

function AdminPage() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => onAuthStateChanged(auth, signedInUser => {
    clearReadCache();
    if (signedInUser && signedInUser.uid !== ADMIN_UID) {
      setUser(null);
      setMessage('Not authorized');
      clearAdminSession();
      setCheckingSession(false);
      signOut(auth).catch(() => {});
      return;
    }
    if (signedInUser && !sessionIsValid(readAdminSession())) {
      setUser(null);
      setMessage('Your session has ended. Please sign in again.');
      clearAdminSession();
      setCheckingSession(false);
      signOut(auth).catch(() => {});
      return;
    }
    setUser(signedInUser);
    setCheckingSession(false);
  }), []);

  useEffect(() => {
    if (!user) return;
    let ending = false;
    function checkSession() {
      if (ending || sessionIsValid(readAdminSession())) return !ending;
      ending = true;
      setUser(null);
      setMessage('Your session has ended. Please sign in again.');
      clearAdminSession();
      signOut(auth).catch(() => {});
      return false;
    }
    function activity() {
      if (checkSession()) recordAdminActivity();
    }
    function storageChanged(event) {
      if (event.key === SESSION_KEY || event.key === null) checkSession();
    }
    const events = ['pointerdown', 'keydown', 'scroll', 'touchstart'];
    events.forEach(name => window.addEventListener(name, activity, { passive: true, capture: true }));
    window.addEventListener('storage', storageChanged);
    const timer = window.setInterval(checkSession, 60 * 1000);
    checkSession();
    return () => {
      events.forEach(name => window.removeEventListener(name, activity, true));
      window.removeEventListener('storage', storageChanged);
      window.clearInterval(timer);
    };
  }, [user]);

  async function handleSignIn(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      // Prepare shared timestamps before Firebase broadcasts the signed-in state.
      startAdminSession();
      await signInWithEmailAndPassword(auth, email.trim(), password);
    }
    catch (error) { clearAdminSession(); setMessage(friendlyError(error)); }
    finally { setLoading(false); }
  }

  async function handlePasswordReset() {
    setMessage('');
    if (!email.trim()) { setMessage('Enter your email address first.'); return; }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage('If an account exists for that email, a password reset link has been sent.');
    } catch (error) { setMessage(friendlyError(error)); }
  }

  async function handleLogOut() {
    try { await signOut(auth); clearAdminSession(); setMessage(''); }
    catch { setMessage('Could not log out. Please try again.'); }
  }

  if (checkingSession) return <main className="auth-card"><p role="status">Checking sign-in…</p></main>;
  if (user) return <DashboardShell user={user} onLogOut={handleLogOut} />;

  return <main className="auth-card">
    <h1>Admin sign in</h1>
    <form onSubmit={handleSignIn}>
      <label htmlFor="email">Email</label>
      <input id="email" type="email" autoComplete="username" value={email} onChange={event => setEmail(event.target.value)} required />
      <label htmlFor="password">Password</label>
      <div className="password-row">
        <input id="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
        <button
          type="button"
          className="password-toggle"
          onClick={() => setShowPassword(value => !value)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
          aria-pressed={showPassword}
        >
          {showPassword ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A10.8 10.8 0 0112 5c5.2 0 9.3 4.1 10 7-.3 1.1-1.1 2.3-2.3 3.4M6.2 6.2C3.8 7.6 2.3 9.7 2 12c.7 2.9 4.8 7 10 7 1.1 0 2.1-.2 3.1-.5" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></svg>
          )}
        </button>
      </div>
      <button type="submit" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>
    </form>
    <button type="button" className="text-button" onClick={handlePasswordReset}>Forgot password?</button>
    {message && <p className="message" role="status">{message}</p>}
  </main>;
}

createRoot(document.getElementById('root')).render(<AdminErrorBoundary><AdminPage /></AdminErrorBoundary>);

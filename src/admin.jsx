// Provides the admin sign-in page and a placeholder dashboard after authentication.
import React, { Component, lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Award, Bell, Code2, FolderKanban, GraduationCap, LayoutDashboard, Mail, Menu, Moon, Plus, Sun, UserRound, X } from 'lucide-react';
import '@fontsource/space-grotesk/latin-500.css';
import '@fontsource/space-grotesk/latin-700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-700.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import './admin/design-tokens.css';
import { onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from './shared/firebase.js';
import { ADMIN_UID, SESSION_KEY, clearAdminSession, readAdminSession, recordAdminActivity, sessionDecision, startAdminSession } from './shared/adminSession.js';
import { closeAdminTab, openAdminTab } from './shared/adminPresence.js';
import { hasUnsavedWork, warnBeforeForcedLogout } from './shared/useUnsavedWork.js';
import { clearReadCache, subscribePath } from './shared/db.js';
import useDashboardData, { certificatePublishedCount, failed, projectSummary, ready } from './admin/dashboard/useDashboardData.js';
import { newestMessageId } from './shared/messages.js';
import useOverlayHistory from './shared/useOverlayHistory.js';
import { lockDocumentScroll } from './shared/documentScrollLock.js';
import { drawerOffset, isDrawerDrag, shouldCloseDrawer } from './shared/drawerSwipe.js';
import { navigateFromDrawer } from './shared/adminNavigation.js';
import Modal from './admin/components/Modal.jsx';
import './shared/styles.css';
import './admin/components/components.css';

const DemoPage = lazy(() => import('./admin/DemoPage.jsx'));
const AboutPage = lazy(() => import('./admin/AboutPage.jsx'));
const SkillsPage = lazy(() => import('./admin/SkillsPage.jsx'));
const ProjectsPage = lazy(() => import('./admin/ProjectsPage.jsx'));
const EducationPage = lazy(() => import('./admin/EducationPage.jsx'));
const CertificatesPage = lazy(() => import('./admin/CertificatesPage.jsx'));
const MessagesPage = lazy(() => import('./admin/MessagesPage.jsx'));
const DashboardPage = lazy(() => import('./admin/dashboard/DashboardPage.jsx'));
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
const adminPageIcons = [LayoutDashboard, FolderKanban, Plus, Code2, GraduationCap, Award, Mail, UserRound];

function getCurrentRoute() {
  const route = window.location.hash.replace(/^#\/?/, '').toLowerCase();
  return ['demo', 'add-certificate', 'add-skill'].includes(route) || adminPages.some(page => page.route === route) ? route : 'dashboard';
}

function replaceAdminRoute(route = '') {
  const url = `${window.location.pathname}${window.location.search}${route ? `#/${route}` : ''}`;
  window.history.replaceState(window.history.state, '', url);
}

function SessionReminder({ onStay, onLogout }) {
  return <aside className="session-reminder" aria-label="Session reminder">
    <strong>Your admin session is still open</strong>
    <p>Continue working whenever you’re ready.</p>
    <div className="button-row"><button type="button" onClick={onStay}>Stay signed in</button>
      <button type="button" className="secondary-action" onClick={onLogout}>Log out now</button></div>
  </aside>;
}

function DashboardShell({ user, onLogOut }) {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || 'light');
  function switchTheme() {
    const next = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    setTheme(next);
    try { localStorage.setItem('sp-portfolio-theme', next); } catch { /* Theme still applies for this page. */ }
  }
  const [route, setRoute] = useState(getCurrentRoute);
  const routeRef = useRef(route);
  const certificateDirty = useRef(false);
  const allowLeave = useRef(false);
  function hasGuardedChanges() {
    return certificateDirty.current || (routeRef.current === 'about-links' && hasUnsavedWork());
  }
  const [pendingNavigation, setPendingNavigation] = useState(null);
  const setCertificateDirty = useCallback(value => { certificateDirty.current = value; }, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const lastTouchOpen = useRef(0);
  const drawerTouch = useRef(null);
  const suppressDrawerClickUntil = useRef(0);
  const sidebar = useRef(null);
  const backdrop = useRef(null);
  const menuButton = useRef(null);
  const navigation = useRef(null);
  function startDrawerSwipe(event) {
    if (!menuOpen || event.touches.length !== 1) { drawerTouch.current = null; return; }
    const touch = event.touches[0];
    drawerTouch.current = { x: touch.clientX, y: touch.clientY, id: touch.identifier,
      time: event.timeStamp, width: sidebar.current?.clientWidth || 0, dragging: false };
  }
  function moveDrawerSwipe(event) {
    const start = drawerTouch.current;
    if (!start || event.touches.length !== 1) return;
    const touch = [...event.touches].find(item => item.identifier === start.id);
    if (!touch) return;
    const dx = touch.clientX - start.x, dy = touch.clientY - start.y;
    if (!start.dragging && !isDrawerDrag(dx, dy)) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) drawerTouch.current = null;
      return;
    }
    start.dragging = true;
    const offset = drawerOffset(dx, start.width);
    sidebar.current?.classList.add('is-dragging');
    backdrop.current?.classList.add('is-dragging');
    sidebar.current?.style.setProperty('--drawer-offset', `${offset}px`);
    backdrop.current?.style.setProperty('--drawer-progress', String(1 + offset / Math.max(1, start.width)));
  }
  function resetDrawerSwipe() {
    drawerTouch.current = null;
    sidebar.current?.classList.remove('is-dragging');
    backdrop.current?.classList.remove('is-dragging');
    sidebar.current?.style.removeProperty('--drawer-offset');
    backdrop.current?.style.removeProperty('--drawer-progress');
  }
  function endDrawerSwipe(event) {
    const start = drawerTouch.current;
    const touch = [...event.changedTouches].find(item => item.identifier === start?.id);
    const close = start?.dragging && touch && shouldCloseDrawer(start, { x: touch.clientX, y: touch.clientY }, start.width, event.timeStamp - start.time);
    if (start?.dragging) suppressDrawerClickUntil.current = performance.now() + 250;
    resetDrawerSwipe();
    if (close) setMenuOpen(false);
  }
  useLayoutEffect(() => { if (!menuOpen) resetDrawerSwipe(); }, [menuOpen]);
  useLayoutEffect(() => {
    if (menuOpen) return;
    const activeElement = document.activeElement;
    if (activeElement === backdrop.current || sidebar.current?.contains(activeElement)) {
      menuButton.current?.focus({ preventScroll: true });
    }
  }, [menuOpen]);
  useOverlayHistory(menuOpen, () => setMenuOpen(false));
  useEffect(() => {
    if (!menuOpen) return;
    const unlock = lockDocumentScroll();
    const media = window.matchMedia('(max-width: 700px)');
    const closeOnDesktop = () => { if (!media.matches) setMenuOpen(false); };
    closeOnDesktop();
    media.addEventListener('change', closeOnDesktop);
    return () => { media.removeEventListener('change', closeOnDesktop); unlock(); };
  }, [menuOpen]);
  useLayoutEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [route]);
  useEffect(() => {
    if (!menuOpen) return;
    function closeOnEscape(event) { if (event.key === 'Escape') setMenuOpen(false); }
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [menuOpen]);
  const [projectCount, setProjectCount] = useState(0);
  const [certificateCount, setCertificateCount] = useState(0);
  const [inboxAttempt, setInboxAttempt] = useState(0);
  const retrySharedInbox = useCallback(() => setInboxAttempt(value => value + 1), []);
  const dashboard = useDashboardData(route === 'dashboard', setProjectCount, setCertificateCount, retrySharedInbox);
  const { setProjects, setCertificates, setInbox, setPublishedCertificates } = dashboard;
  const updateProjectSummary = useCallback(records => setProjects(ready(projectSummary(records))), [setProjects]);
  const updateCertificateSummary = useCallback(records => {
    setCertificates(ready(records.length));
    setPublishedCertificates(ready(certificatePublishedCount(records)));
  }, [setCertificates, setPublishedCertificates]);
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
      if (!allowLeave.current && hasGuardedChanges() && next !== routeRef.current) {
        window.history.replaceState(window.history.state, '', `#/${routeRef.current}`);
        setPendingNavigation(next);
        setMenuOpen(false);
        return;
      }
      allowLeave.current = false;
      routeRef.current = next;
      setRoute(next); setMenuOpen(false);
    }
    window.addEventListener('hashchange', updateRoute);
    if (!window.location.hash) replaceAdminRoute('dashboard');
    return () => window.removeEventListener('hashchange', updateRoute);
  }, []);
  useEffect(() => {
    setInbox({ status: 'loading' });
    return subscribePath('messages', value => {
    const entries = Object.entries(value || {}).map(([id, message]) => ({ ...message, id }));
    setInbox(ready(entries));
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
    }, () => setInbox(failed));
  }, [setInbox, inboxAttempt]);
  useEffect(() => {
    function warnBeforeUnload(event) {
      if (!certificateDirty.current) return;
      event.preventDefault(); event.returnValue = '';
    }
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => window.removeEventListener('beforeunload', warnBeforeUnload);
  }, []);
  const activePage = adminPages.find(page => page.route === route) || { name: 'Component demo' };
  const breadcrumbName = ({ 'add-skill': 'Add Skill', 'add-certificate': 'Add Certificate' })[route] || activePage.name;
  const sectionRoute = route === 'add-certificate' ? 'certificates' : route === 'add-skill' ? 'skills' : route;
  useLayoutEffect(() => {
    const nav = navigation.current;
    if (!nav) return;
    function measure() {
      const link = nav.querySelector('[aria-current="page"]');
      nav.style.setProperty('--nav-highlight-height', `${link?.offsetHeight || 0}px`);
      nav.style.setProperty('--nav-highlight-y', `${link?.offsetTop || 0}px`);
    }
    measure();
    const frame = requestAnimationFrame(() => { nav.dataset.highlightReady = 'true'; });
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(nav);
    window.addEventListener('resize', measure);
    return () => { cancelAnimationFrame(frame); observer?.disconnect(); window.removeEventListener('resize', measure); };
  }, [sectionRoute]);
  function logOut() {
    setMenuOpen(false);
    if (hasGuardedChanges()) setPendingNavigation('logout');
    else onLogOut();
  }
  function navigateAway() {
    const target = pendingNavigation;
    certificateDirty.current = false;
    allowLeave.current = true;
    setPendingNavigation(null);
    if (target === 'logout') onLogOut();
    else window.location.hash = `/${target}`;
  }
  function openMessages(messageId) {
    setMessageNotification('');
    const targetMessageId = messageId || newestMessageId([...messagesById.current.values()], newMessageIds);
    if (targetMessageId) setFocusMessageId(targetMessageId);
    if (hasGuardedChanges() && routeRef.current !== 'messages') {
      setPendingNavigation('messages');
      return;
    }
    if (routeRef.current !== 'messages') window.location.hash = '/messages';
  }

  return <div className="admin-layout">
    <button ref={backdrop} className={`sidebar-backdrop${menuOpen ? ' is-open' : ''}`} type="button" aria-label="Close navigation"
      aria-hidden={!menuOpen} tabIndex={menuOpen ? 0 : -1} onClick={() => {
        // Ignore the compatibility click retargeted here after a touch opens the drawer.
        if (performance.now() - lastTouchOpen.current > 400) {
          backdrop.current?.blur();
          setMenuOpen(false);
        }
      }} />
    <aside ref={sidebar} className={`sidebar${menuOpen ? ' sidebar-open' : ''}`}
      onClickCapture={event => {
        if (performance.now() < suppressDrawerClickUntil.current) { event.preventDefault(); event.stopPropagation(); }
      }}
      onTouchStart={startDrawerSwipe} onTouchMove={moveDrawerSwipe} onTouchEnd={endDrawerSwipe} onTouchCancel={resetDrawerSwipe}>
      <div className="sidebar-heading"><p className="sidebar-title"><span className="sidebar-brand-mark">SP</span><span>admin</span></p>
        {menuOpen && <div className="sidebar-heading-actions"><button type="button" className="theme-switch sidebar-theme-switch" aria-label="Switch theme" title="Switch theme" aria-pressed={theme === 'dark'} onClick={switchTheme}>{theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}</button><button className="menu-toggle" aria-label="Close navigation" aria-expanded="true" onClick={() => setMenuOpen(false)}><X aria-hidden="true" /></button></div>}
      </div>
      <nav ref={navigation} aria-label="Admin navigation">
        {adminPages.map((page, index) => { const PageIcon = adminPageIcons[index]; return <a key={page.route} href={`#/${page.route}`}
          onClick={event => {
            if (hasGuardedChanges() && page.route !== route) {
              event.preventDefault(); setMenuOpen(false); setPendingNavigation(page.route);
              return;
            }
            if (menuOpen && page.route !== route) {
              event.preventDefault();
              navigateFromDrawer(page.route);
            }
            setMenuOpen(false);
          }} className={sectionRoute === page.route ? 'nav-link active' : 'nav-link'} aria-current={sectionRoute === page.route ? 'page' : undefined}>
          <PageIcon aria-hidden="true" /><span>{page.name}</span>{page.count !== undefined && <span className="count-badge">{page.route === 'projects' ? projectCount : page.route === 'certificates' ? certificateCount : page.route === 'messages' ? unreadMessageCount : page.count}</span>}
        </a>; })}
      </nav>
      <button className="sidebar-logout" onClick={logOut}>Logout</button>
    </aside>
    <section className="admin-main">
      <header className="top-bar">{!menuOpen && <button ref={menuButton} type="button" className="menu-button menu-toggle" aria-label="Open navigation" aria-expanded="false"
        onPointerUp={event => {
          if (event.pointerType === 'touch') { lastTouchOpen.current = performance.now(); setMenuOpen(true); }
        }} onClick={() => setMenuOpen(true)}><Menu aria-hidden="true" /></button>}<span className="top-bar-breadcrumb"><span>SP ADMIN</span><span aria-hidden="true">/</span><strong>{breadcrumbName}</strong></span><span className="top-bar-email">{user.email}</span><button type="button" className="theme-switch" aria-label="Switch theme" title="Switch theme" aria-pressed={theme === 'dark'} onClick={switchTheme}>{theme === 'dark' ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}</button><button type="button" className={`message-notification-button${newMessageIds.length ? ' has-new' : ''}`} aria-label={`Open messages${unreadMessageCount ? `, ${unreadMessageCount} unread` : ''}`} title="Messages" onClick={() => { if (dashboard.inbox.status === 'error') retrySharedInbox(); openMessages(); }}><Bell aria-hidden="true" />{unreadMessageCount > 0 && <span className="message-notification-badge">{unreadMessageCount}</span>}</button><button className="top-bar-logout" onClick={logOut}>Log out</button></header>
      <main key={route} className="page-content"><Suspense fallback={<p role="status">Loading page…</p>}>
        {route === 'dashboard' ? <DashboardPage data={dashboard} /> :
          route === 'demo' ? <DemoPage /> :
          route === 'about-links' ? <AboutPage /> :
          ['skills', 'add-skill'].includes(route) ? <SkillsPage key={route} startAdding={route === 'add-skill'} /> :
          route === 'education' ? <EducationPage /> :
          ['certificates', 'add-certificate'].includes(route) ? <CertificatesPage key={route} startAdding={route === 'add-certificate'} onCountChange={setCertificateCount} onDirtyChange={setCertificateDirty} onRecordsChange={updateCertificateSummary} /> :
          route === 'messages' ? <MessagesPage onUnreadCountChange={setUnreadMessageCount} newMessageIds={newMessageIds} onMessageRead={clearNewMessage} onMessageUnread={highlightUnreadMessage} focusMessageId={focusMessageId} onMessageFocused={clearFocusMessage} /> :
          ['projects', 'add-project'].includes(route) ? <ProjectsPage key={route} startAdding={route === 'add-project'} onCountChange={setProjectCount} onRecordsChange={updateProjectSummary} /> : <h1>{activePage.name}</h1>}
      </Suspense></main>
    </section>
    {messageNotification && <NewMessageNotice notice={messageNotification} onOpen={openMessages} onDismiss={dismissMessageNotification} />}
    {pendingNavigation && <Modal title="Leave editor?" historyEntry={false} onClose={() => setPendingNavigation(null)}>
      <p>This editor has unsaved changes. Stay to finish editing, or discard them and leave.</p>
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
  const [idleWarning, setIdleWarning] = useState(false);
  const freshSignIn = useRef(false);
  const wasSignedIn = useRef(false);
  const endingSession = useRef(false);
  const manualLogout = useRef(false);

  const endSession = useCallback(() => {
    if (endingSession.current) return;
    endingSession.current = true;
    warnBeforeForcedLogout();
    closeAdminTab();
    clearAdminSession();
    replaceAdminRoute();
    setIdleWarning(false);
    setUser(null);
    setMessage('Your session has ended. Please sign in again.');
    signOut(auth).catch(() => {});
  }, []);

  useEffect(() => onAuthStateChanged(auth, async signedInUser => {
    clearReadCache();
    if (signedInUser && signedInUser.uid !== ADMIN_UID) {
      freshSignIn.current = false;
      closeAdminTab();
      setUser(null);
      setMessage('Not authorized');
      clearAdminSession();
      setCheckingSession(false);
      signOut(auth).catch(() => {});
      return;
    }
    if (signedInUser) {
      const session = readAdminSession();
      const valid = sessionDecision(session) !== 'expired' &&
        await openAdminTab(session, { fresh: freshSignIn.current, onRestore: endSession });
      if (auth.currentUser?.uid !== signedInUser.uid) return;
      if (!valid) { endSession(); setCheckingSession(false); return; }
      if (freshSignIn.current) replaceAdminRoute('dashboard');
      freshSignIn.current = false;
      wasSignedIn.current = true;
    } else if (wasSignedIn.current) {
      if (!manualLogout.current && !endingSession.current) warnBeforeForcedLogout();
      closeAdminTab();
      wasSignedIn.current = false;
      endingSession.current = false;
      manualLogout.current = false;
      replaceAdminRoute();
      setIdleWarning(false);
    }
    setUser(signedInUser);
    setCheckingSession(false);
  }), [endSession]);

  useEffect(() => {
    if (!user) return;
    function checkSession() {
      const decision = sessionDecision(readAdminSession());
      if (decision === 'expired') { endSession(); return false; }
      setIdleWarning(decision === 'warning');
      return true;
    }
    function activity(event) {
      if (event.target?.closest?.('.session-reminder')) return;
      if (event.type === 'focusin' && !event.target?.matches?.('input, textarea, select, [contenteditable="true"]')) return;
      if (checkSession() && recordAdminActivity()) setIdleWarning(false);
    }
    function storageChanged(event) {
      if (event.key === SESSION_KEY || event.key === null) checkSession();
    }
    function visibilityChanged() {
      if (document.visibilityState === 'visible' && checkSession()) {
        recordAdminActivity(); setIdleWarning(false);
      }
    }
    const events = ['pointerdown', 'keydown', 'input', 'scroll', 'touchstart', 'focusin'];
    events.forEach(name => window.addEventListener(name, activity, { passive: true, capture: true }));
    window.addEventListener('storage', storageChanged);
    document.addEventListener('visibilitychange', visibilityChanged);
    const timer = window.setInterval(checkSession, 60000);
    checkSession();
    return () => {
      events.forEach(name => window.removeEventListener(name, activity, true));
      window.removeEventListener('storage', storageChanged);
      document.removeEventListener('visibilitychange', visibilityChanged);
      window.clearInterval(timer);
    };
  }, [user, endSession]);

  async function handleSignIn(event) {
    event.preventDefault();
    setMessage('');
    setLoading(true);
    try {
      endingSession.current = false;
      freshSignIn.current = true;
      // Prepare shared timestamps before Firebase broadcasts the signed-in state.
      startAdminSession();
      await signInWithEmailAndPassword(auth, email.trim(), password);
    }
    catch (error) { freshSignIn.current = false; clearAdminSession(); setMessage(friendlyError(error)); }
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
    manualLogout.current = true;
    try { await signOut(auth); clearAdminSession(); replaceAdminRoute(); setMessage(''); }
    catch { manualLogout.current = false; setMessage('Could not log out. Please try again.'); }
  }

  if (checkingSession) return <main className="auth-card"><p role="status">Checking sign-in…</p></main>;
  if (user) return <><DashboardShell user={user} onLogOut={handleLogOut} />
    {idleWarning && <SessionReminder onStay={() => {
      if (recordAdminActivity({ force: true })) setIdleWarning(false);
      else endSession();
    }} onLogout={endSession} />}</>;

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

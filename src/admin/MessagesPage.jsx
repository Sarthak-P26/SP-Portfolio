// Admin-only inbox for visitor messages.
import { useEffect, useState } from 'react';
import { removePath, subscribePath, writePath } from '../shared/db.js';
import { filterMessages, sortMessages } from '../shared/messages.js';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';

function fullDate(value) {
  const date = new Date(Number(value));
  return Number.isNaN(date.getTime()) ? 'Date unavailable' : date.toLocaleString();
}
function shortDate(value) {
  const date = new Date(Number(value));
  if (Number.isNaN(date.getTime())) return 'Date unavailable';
  const now = new Date();
  const time = date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (date.toDateString() === now.toDateString()) return `Today, ${time}`;
  if (date.getFullYear() === now.getFullYear()) return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}
function CopyIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 00-2-2H5a2 2 0 00-2 2v11a2 2 0 002 2h3"/></svg>;
}
function CheckIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>;
}

export default function MessagesPage({ onUnreadCountChange, newMessageIds = [], onMessageRead, onMessageUnread, focusMessageId, onMessageFocused }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [copiedEmail, setCopiedEmail] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => subscribePath('messages', value => {
    const next = sortMessages(value);
    setMessages(next);
    onUnreadCountChange?.(next.filter(item => !item.read).length);
    setLoading(false);
    setLoadError('');
  }, error => { setLoadError(error); setLoading(false); }), [onUnreadCountChange]);

  const unreadCount = messages.filter(item => !item.read).length;
  const filtered = filterMessages(messages, filter, search);
  useEffect(() => {
    if (!focusMessageId || loading) return;
    if (filter !== 'all' || search) {
      setFilter('all');
      setSearch('');
      return;
    }
    if (!messages.some(item => item.id === focusMessageId)) return;
    const entry = [...document.querySelectorAll('[data-message-id]')].find(element => element.dataset.messageId === focusMessageId);
    entry?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    onMessageFocused?.();
  }, [focusMessageId, filter, loading, messages, onMessageFocused, search]);
  async function toggleValue(item, field) {
    const result = await writePath(`messages/${item.id}/${field}`, !item[field]);
    if (result.error) setToast({ type: 'error', message: result.error });
    else {
      if (field === 'read') {
        const nextRead = !item.read;
        setMessages(current => current.map(message => message.id === item.id ? { ...message, read: nextRead } : message));
        if (nextRead) onMessageRead?.(item.id);
        else onMessageUnread?.(item.id);
      }
      setToast({ type: 'success', message: field === 'read' ? (item.read ? 'Message marked unread.' : 'Message marked read.') : (item.important ? 'Importance removed.' : 'Message marked important.') });
    }
  }
  async function copyEmail(email) {
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(email);
      else {
        const input = document.createElement('textarea');
        input.value = email; input.setAttribute('readonly', ''); input.style.position = 'fixed'; input.style.opacity = '0';
        document.body.appendChild(input); input.select();
        const copied = document.execCommand('copy'); input.remove();
        if (!copied) throw new Error('Copy failed');
      }
      setCopiedEmail(email);
      window.setTimeout(() => setCopiedEmail(current => current === email ? '' : current), 1400);
    } catch { setToast({ type: 'error', message: 'Could not copy the email address.' }); }
  }
  async function deleteMessage() {
    if (!deleting) return;
    setBusy(true);
    const result = await removePath(`messages/${deleting.id}`);
    setBusy(false);
    if (result.error) setToast({ type: 'error', message: result.error });
    else setToast({ type: 'success', message: 'Message deleted.' });
    setDeleting(null);
  }

  const filterOptions = [
    ['all', `All · ${messages.length}`], ['unread', `Unread · ${unreadCount}`],
    ['read', `Read · ${messages.length - unreadCount}`], ['important', `Important · ${messages.filter(item => item.important).length}`]
  ];

  return <section className="messages-page">
    <header className="messages-heading"><div><p className="messages-eyebrow">PORTFOLIO INBOX</p><h1>Messages</h1><p>Messages sent through the contact form on your public portfolio.</p></div></header>
    <div className="messages-toolbar">
      <div className="messages-search"><label htmlFor="message-search">Search messages</label><input id="message-search" type="search" placeholder="Search by sender, email or message" value={search} onChange={event => setSearch(event.target.value)} /></div>
      <div className="message-filters" role="group" aria-label="Filter messages">{filterOptions.map(([value, label]) => <button type="button" key={value} className={filter === value ? 'message-filter active' : 'message-filter'} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div>
      <p>Showing {filtered.length} of {messages.length}</p>
    </div>
    {loading && <p role="status">Loading messages…</p>}
    {!loading && loadError && <div className="messages-state" role="alert"><h2>Messages couldn’t be loaded</h2><p>{loadError}</p></div>}
    {!loading && !loadError && <div className="messages-list">
      {filtered.length === 0 ? <p className="messages-list-empty">{messages.length === 0 ? 'Your inbox is empty.' : 'No messages match this view.'}</p> : filtered.map(item => <article data-message-id={item.id} className={`message-entry${item.read ? ' is-read' : ' is-unread'}${newMessageIds.includes(item.id) ? ' is-new' : ''}`} key={item.id} role="group" tabIndex="0" aria-label={`Message from ${item.name}. ${item.read ? 'Read.' : 'Unread. Activate to mark read.'}`} onClick={event => { if (!item.read && !event.target.closest('button')) toggleValue(item, 'read'); }} onKeyDown={event => { if (event.target === event.currentTarget && !item.read && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); toggleValue(item, 'read'); } }}>
        <header className="message-entry-header">
          <div className="message-entry-sender"><strong>{item.name}</strong>{newMessageIds.includes(item.id) && <span className="message-new-badge">New</span>}<span className="message-entry-email" title={item.email}>{item.email}</span><button type="button" className="message-icon-button" title={copiedEmail === item.email ? 'Copied' : 'Copy email'} aria-label={copiedEmail === item.email ? 'Email copied' : 'Copy email'} onClick={() => copyEmail(item.email)}>{copiedEmail === item.email ? <CheckIcon /> : <CopyIcon />}</button></div>
          <time title={fullDate(item.createdAt)}>{shortDate(item.createdAt)}</time>
        </header>
        {item.subject && <h2 className="message-entry-subject">{item.subject}</h2>}
        <p className="message-entry-body">{item.message}</p>
        <footer className="message-entry-actions">
          <button type="button" className="message-read-button" onClick={() => toggleValue(item, 'read')}>{item.read ? 'Mark unread' : 'Mark read'}</button>
          <button type="button" className="message-important-action" aria-pressed={Boolean(item.important)} onClick={() => toggleValue(item, 'important')}>{item.important ? 'Remove importance' : 'Mark important'}</button>
          <button type="button" className="message-delete-button" onClick={() => setDeleting(item)}>Delete</button>
        </footer>
      </article>)}
    </div>}
    {deleting && <ConfirmDialog busy={busy} title="Delete this message?" description="This permanently removes the message from your inbox." onCancel={() => !busy && setDeleting(null)} onConfirm={deleteMessage} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}

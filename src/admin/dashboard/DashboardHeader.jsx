import React, { useEffect, useRef, useState } from 'react';
import { Button, Icon, Skeleton } from './primitives.jsx';
import { firstNameFrom } from './dashboardHelpers.js';
import { lockDocumentScroll } from '../../shared/documentScrollLock.js';

const addLinks = [
  ['Project', '#/add-project'], ['Certificate', '#/add-certificate'],
  ['Skill', '#/add-skill'], ['Education', '#/education']
];

function greeting(now) {
  const hour = Number(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', hourCycle: 'h23'
  }).format(now));
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

function Avatar({ name, photo, focusX, focusY }) {
  const [failed, setFailed] = useState(false);
  const initials = String(name || '').trim().split(/\s+/).filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join('') || 'A';
  return <span className="dashboard-header-avatar" aria-hidden="true">
    {photo && !failed ? <img src={photo} alt="" style={{ objectPosition: `${Number.isFinite(focusX) ? Math.max(0, Math.min(100, focusX)) : 50}% ${Number.isFinite(focusY) ? Math.max(0, Math.min(100, focusY)) : 0}%` }} onError={() => setFailed(true)} /> : initials}
  </span>;
}

function AddMenu() {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(false);
  const root = useRef(null);
  const trigger = useRef(null);
  const panel = useRef(null);
  useEffect(() => {
    const media = window.matchMedia('(max-width: 47.999rem)');
    const update = () => setPhone(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const unlockScroll = phone ? lockDocumentScroll() : null;
    panel.current?.querySelector('a')?.focus();
    function close() { setOpen(false); trigger.current?.focus(); }
    function outside(event) { if (!root.current?.contains(event.target)) close(); }
    function focusOutside(event) { if (!phone && !root.current?.contains(event.target)) setOpen(false); }
    function keydown(event) {
      if (event.key === 'Escape') { event.preventDefault(); close(); }
      if (event.key !== 'Tab' || !phone) return;
      const controls = [...(panel.current?.querySelectorAll('a, button') || [])];
      if (!controls.length) return;
      if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1).focus(); }
      else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0].focus(); }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', focusOutside);
    document.addEventListener('keydown', keydown);
    return () => {
      unlockScroll?.();
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', focusOutside);
      document.removeEventListener('keydown', keydown);
    };
  }, [open, phone]);
  return <div className="dashboard-add" ref={root}>
    <button ref={trigger} type="button" className="dashboard-ui-button is-primary" aria-expanded={open}
      aria-haspopup="dialog" aria-controls={open ? 'dashboard-add-panel' : undefined} onClick={() => setOpen(value => !value)}><Icon name="plus" />Add</button>
    {open && <div className="dashboard-add-layer">
      <button type="button" className="dashboard-add-backdrop" aria-label="Close add menu" tabIndex="-1" onClick={() => {
        setOpen(false); trigger.current?.focus();
      }} />
      <div id="dashboard-add-panel" className="dashboard-add-panel" ref={panel} role="dialog" aria-label="Add to portfolio" aria-modal={phone || undefined}>
        <strong>Add to portfolio</strong>
        {addLinks.map(([label, href]) => <a key={label} href={href} onClick={() => setOpen(false)}>
          {label}<Icon name="chevron" />
        </a>)}
        <button type="button" className="dashboard-ui-button is-ghost dashboard-add-close" onClick={() => {
          setOpen(false); trigger.current?.focus();
        }}>Close</button>
      </div>
    </div>}
  </div>;
}

export default function DashboardHeader({ name, photo, focusX, focusY, now, status, onRetry }) {
  const firstName = firstNameFrom(name);
  const date = new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  }).format(now);
  return <header className="dashboard-header">
    <div className="dashboard-header-identity">
      <Avatar key={photo || name || 'admin'} name={name} photo={photo} focusX={focusX} focusY={focusY} />
      <div className="dashboard-header-text"><h1>{greeting(now)}{firstName ? `, ${firstName}` : ''}</h1>
        <p>{date}</p>
        {status === 'loading' && <Skeleton label="Loading profile" />}
        {status === 'error' && <div className="dashboard-profile-error"><span role="status">Profile unavailable.</span>
          <Button variant="ghost" onClick={onRetry}>Retry profile</Button></div>}
      </div>
    </div>
    <div className="dashboard-header-actions">
      <Button href="./index.html" target="_blank" rel="noreferrer"><Icon name="external-link" />Open site</Button>
      <AddMenu />
    </div>
  </header>;
}

import React, { useEffect, useRef, useState } from 'react';
import { Button, Skeleton } from './primitives.jsx';
import { firstNameFrom } from './dashboardHelpers.js';
import PageHeader from '../components/PageHeader.jsx';
import HeroNetwork from './HeroNetwork.jsx';
import { formatNumber } from './widgetState.js';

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


export default function DashboardHeader({ name, photo, focusX, focusY, now, status, visitorsWeek, unreadMessages, onRetry }) {
  const firstName = firstNameFrom(name);
  const fullGreeting = `${greeting(now)}${firstName ? `, ${firstName}` : ''}`;
  const [typedGreeting, setTypedGreeting] = useState(() => {
    try { return sessionStorage.getItem('sp-dashboard-greeting-typed') ? fullGreeting : null; }
    catch { return fullGreeting; }
  });
  const greetingComplete = useRef(Boolean(typedGreeting));
  useEffect(() => {
    if (greetingComplete.current) return;
    const motionOff = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (motionOff) { greetingComplete.current = true; setTypedGreeting(fullGreeting); return; }
    let index = 0;
    const timer = window.setInterval(() => {
      index += 1;
      setTypedGreeting(fullGreeting.slice(0, index));
      if (index >= fullGreeting.length) {
        greetingComplete.current = true;
        window.clearInterval(timer);
        try { sessionStorage.setItem('sp-dashboard-greeting-typed', 'true'); } catch { /* session storage can be blocked */ }
      }
    }, 34);
    return () => window.clearInterval(timer);
  }, [fullGreeting]);
  const greetingText = typedGreeting ?? '';
  return <PageHeader className="dashboard-header" background={<HeroNetwork />} leading={<Avatar key={photo || name || 'admin'} name={name} photo={photo} focusX={focusX} focusY={focusY} />}
    eyebrow={<><span className="dashboard-hero-welcome">WELCOME BACK</span><span className="dashboard-hero-separator" aria-hidden="true">/</span><span className="dashboard-hero-live"><span className="dashboard-hero-live-dot" />LIVE</span></>}
    title={<><span className="dashboard-greeting-text">{greetingText}</span><span className="dashboard-greeting-caret" aria-hidden="true" /></>}
    subtitle={<span className="dashboard-header-summary">
      <span><strong>{visitorsWeek == null ? '—' : formatNumber(visitorsWeek)}</strong> visitors this week</span>
      <span className="dashboard-header-summary-separator" aria-hidden="true">/</span>
      <span><strong>{unreadMessages == null ? '—' : formatNumber(unreadMessages)}</strong> unread messages</span>
    </span>}>
      {status === 'loading' && <Skeleton label="Loading profile" />}
      {status === 'error' && <div className="dashboard-profile-error"><span role="status">Profile unavailable.</span>
        <Button variant="ghost" onClick={onRetry}>Retry profile</Button></div>}
    </PageHeader>;
}

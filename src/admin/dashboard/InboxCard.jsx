import React from 'react';
import { Button, Card, Chip, EmptyState, Icon, SectionHeader } from './primitives.jsx';
import WidgetFeedback from './WidgetFeedback.jsx';
import { formatNumber } from './widgetState.js';
import { inboxSummary, relativeMessageTime } from './overviewHelpers.js';

export default function InboxCard({ state, now, onOpenMessage, onRetry }) {
  const summary = state.status === 'ready' ? inboxSummary(state.data, now) : null;
  return <Card as="section" id="dashboard-inbox" className="dashboard-slot is-inbox">
    <SectionHeader number="07" title="Inbox pulse" action={<div className="dashboard-inbox-actions">
      {summary && <Chip tone={summary.unread ? 'warning' : 'neutral'}>{formatNumber(summary.unread)} unread</Chip>}
      <Button href="#/messages" variant="ghost">Open inbox<Icon name="arrow-right" /></Button>
    </div>} />
    {state.status !== 'ready' ? <WidgetFeedback status={state.status} label="inbox" onRetry={onRetry} /> :
      <>
        {summary.latest.length ? <ul className="dashboard-message-list">{summary.latest.map(message => {
          const sender = String(message.name || '').trim() || 'Visitor';
          return <li key={message.id}><button type="button" className={`dashboard-message-row${message.read ? '' : ' is-unread'}`}
            title={message.email || undefined} onClick={() => onOpenMessage(message.id)}>
            <span className="dashboard-message-avatar" aria-hidden="true">{sender[0].toUpperCase()}</span>
            <span className="dashboard-message-copy">
              <span className="dashboard-message-heading"><strong title={sender}>{sender}</strong>
                <time>{relativeMessageTime(message.createdAt, now)}</time></span>
              <span className="dashboard-message-subject" title={message.subject || 'No subject'}>{message.subject || 'No subject'}</span>
              <span className="dashboard-message-preview">{message.message || ''}</span>
            </span>
            {!message.read && <span className="dashboard-unread-dot" aria-hidden="true" />}
            {!message.read && <span className="dashboard-sr-only">Unread</span>}
          </button></li>;
        })}</ul> : <EmptyState icon="mail" title="No messages yet." hint="Messages from your contact form appear here." />}
        <p className="dashboard-inbox-summary">{formatNumber(summary.total)} total · {formatNumber(summary.thisWeek)} this week</p>
      </>}
  </Card>;
}

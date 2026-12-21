import React, { useState } from 'react';
import { Button, Card, Chip, EmptyState, Icon, SectionHeader } from './primitives.jsx';
import WidgetFeedback from './WidgetFeedback.jsx';
import { formatNumber } from './widgetState.js';

function CheckRow({ check }) {
  return <li className={`dashboard-next-row${check.done ? ' is-done' : ''}`}>
    <Icon name={check.done ? 'check' : 'circle'} className="dashboard-next-icon" />
    <div className="dashboard-next-copy"><strong>{check.title}</strong><small title={check.hint}>{check.hint}</small></div>
    {!check.done && <Button href={check.href} variant="secondary" className="dashboard-next-action"
      aria-label={`${check.action} ${check.title}`}>{check.action}</Button>}
  </li>;
}

export default function NextStepsCard({ checks, status, onRetry }) {
  const [expanded, setExpanded] = useState(false);
  const completed = checks.filter(check => check.done === true);
  const unfinished = checks.filter(check => check.done !== true);
  const visible = expanded ? unfinished : unfinished.slice(0, 4);
  if (status !== 'ready') return <Card as="section" id="dashboard-next-steps" className="dashboard-slot is-next">
    <SectionHeader number="06" title="Next steps" /><WidgetFeedback status={status} label="next steps" onRetry={onRetry} />
  </Card>;
  return <Card as="section" id="dashboard-next-steps" className="dashboard-slot is-next">
    <SectionHeader number="06" title="Next steps" action={<span className="dashboard-next-count">{formatNumber(completed.length)} of {formatNumber(checks.length)} done</span>} />
    <progress className="dashboard-next-progress" value={completed.length} max={checks.length} aria-label="Portfolio readiness progress" />
    {unfinished.length ? <>
      <ul className="dashboard-next-list" id="dashboard-unfinished-steps">{visible.map(check => <CheckRow key={check.id} check={check} />)}</ul>
      {unfinished.length > 4 && <Button variant="ghost" className="dashboard-next-expand" aria-expanded={expanded}
        aria-controls="dashboard-unfinished-steps" onClick={() => setExpanded(value => !value)}>
        {expanded ? 'Show less' : 'Show all'}
      </Button>}
    </> : <EmptyState icon="check" title="Your portfolio is recruiter-ready." />}
    {completed.length > 0 && <details className="dashboard-next-completed">
      <summary><Icon name="chevron" className="dashboard-completed-chevron" />Completed
        <Chip>{formatNumber(completed.length)}</Chip></summary>
      <ul className="dashboard-next-list">{completed.map(check => <CheckRow key={check.id} check={check} />)}</ul>
    </details>}
  </Card>;
}

import React, { useState } from 'react';
import { Card, Chip, EmptyState, IconButton, SectionHeader, SegmentedControl } from './primitives.jsx';
import WidgetFeedback from './WidgetFeedback.jsx';
import { formatNumber } from './widgetState.js';
import { formatVisitDate, visitorRange } from './visitorAnalytics.js';
import VisitorArea from './VisitorArea.jsx';

const periods = [{ value: '7', label: '7 days' }, { value: '30', label: '30 days' }, { value: 'year', label: 'Year' }];

export default function VisitorsCard({ state, today, onRetry }) {
  const [period, setPeriod] = useState('7');
  const [year, setYear] = useState(today.slice(0, 4));
  const currentYear = Number(today.slice(0, 4));
  const range = visitorRange(state.data?.daily || {}, period, today, year);
  const bestLabel = range.best ? `${formatVisitDate(range.best.date, { weekday: 'short', day: 'numeric', month: 'short' })} · ${formatNumber(range.best.value)}` : '—';
  const rangeLabel = period === 'year' ? year : `the last ${period} days`;
  const summary = `${formatNumber(range.total)} visits in ${rangeLabel}, ${range.best ? `best day ${formatVisitDate(range.best.date)} with ${formatNumber(range.best.value)}` : 'no best day yet'}`;
  return <Card as="section" id="dashboard-visitors" className="dashboard-slot is-visitors dashboard-visitors-card">
    <SectionHeader number="04" title="Visitors" action={<div className="dashboard-visitor-controls">
      <SegmentedControl label="Visitor period" value={period} options={periods} onChange={setPeriod} />
      {period === 'year' && <div className="dashboard-year-control">
      <IconButton icon="chevron" label="Previous year" className="dashboard-year-back" disabled={Number(year) <= 1}
        onClick={() => setYear(String(Number(year) - 1).padStart(4, '0'))} />
      <strong aria-live="polite">{year}</strong>
      <IconButton icon="chevron" label="Next year" disabled={Number(year) >= currentYear}
        onClick={() => setYear(String(Number(year) + 1).padStart(4, '0'))} />
      </div>}
    </div>} />
    {state.status !== 'ready' ? <WidgetFeedback status={state.status} label="visitor analytics" onRetry={onRetry} /> :
      !state.data.total ? <>
        <EmptyState icon="eye" title="No visits yet." hint="Visits to your public site appear here. Admin and localhost visits are not counted." />
        <VisitorArea points={range.points} period={period} today={today} summary={summary} />
      </> : <>
        <dl className="dashboard-visitor-metrics">
          <div><dt>Total</dt><dd>{formatNumber(range.total)}</dd></div>
          <div><dt>vs previous</dt><dd><Chip tone={range.comparison.tone}>{range.comparison.label}</Chip></dd></div>
          <div><dt>Best day</dt><dd title={bestLabel}>{bestLabel}</dd></div>
        </dl>
        <VisitorArea key={`${period}-${year}-${today}`} points={range.points} period={period} today={today} summary={summary} />
      </>}
  </Card>;
}

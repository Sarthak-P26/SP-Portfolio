import React, { useEffect, useState } from 'react';
import DashboardHeader from './DashboardHeader.jsx';
import ContentOverview from './ContentOverview.jsx';
import VisitorsCard from './VisitorsCard.jsx';
import { KpiCard } from './primitives.jsx';
import WidgetFeedback from './WidgetFeedback.jsx';
import { countValue, kolkataDateKey, lastSevenDays } from './dashboardHelpers.js';
import { formatNumber, widgetStatus } from './widgetState.js';
import { visitorRange } from './visitorAnalytics.js';
import { inboxSummary } from './overviewHelpers.js';
import './tokens.css';
import './primitives.css';
import './dashboard.css';

function DashboardKpi({ data, keys, label, select, children, ...props }) {
  const status = widgetStatus(data, keys);
  if (status !== 'ready') return <KpiCard label={label} icon={props.icon} number={props.number}
    value={status === 'loading' ? <span className="dashboard-kpi-skeleton" aria-label={`Loading ${label}`} /> : '—'}
    detail={<WidgetFeedback status={status} label={label.toLowerCase()} onRetry={() => data.retry(keys)} />} />;
  return <KpiCard label={label} value={select()} {...props}>{children}</KpiCard>;
}

function Sparkline({ points }) {
  const values = points.map(point => point.value);
  const max = Math.max(1, ...values);
  const path = values.map((value, index) => `${index ? 'L' : 'M'} ${index * 100 / Math.max(1, values.length - 1)} ${24 - value / max * 20}`).join(' ');
  return <svg className="dashboard-sparkline" viewBox="0 0 100 26" aria-hidden="true"><path d={path} /></svg>;
}

function ProjectMeter({ total, published }) {
  return <span className="dashboard-block-meter" aria-label={`${published} published, ${total - published} unpublished`}>
    {Array.from({ length: total }, (_, index) => <i key={index} className={index < published ? 'is-published' : ''} />)}
  </span>;
}

export default function DashboardPage({ data }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const today = kolkataDateKey(now);
  const profile = data.profile.status === 'ready' ? data.profile.data : {};
  const lastWeek = data.visitors.status === 'ready' ? lastSevenDays(data.visitors.data.daily, today) : null;
  const visitorTotal = data.visitors.status === 'ready' ? countValue(data.visitors.data.total) : 0;
  const unreadMessages = data.inbox.status === 'ready' ? inboxSummary(data.inbox.data || [], now).unread : null;
  const projects = data.projects.status === 'ready' ? data.projects.data : { total: 0, published: 0, hidden: 0 };
  return <div className="dashboard-page">
    <DashboardHeader name={profile.name} photo={profile.photo} focusX={profile.focusX} focusY={profile.focusY} now={now} status={data.profile.status}
      visitorsWeek={lastWeek} unreadMessages={unreadMessages} onRetry={() => data.retry(['profile'])} />
    <section className="dashboard-stats" aria-label="Portfolio statistics">
      <DashboardKpi data={data} keys={['visitors']} number="01" label="Visitors, last 7 days" select={() => formatNumber(lastWeek)} icon="eye" href="#/dashboard"
        detail={data.visitors.status === 'ready' ? `${formatNumber(visitorTotal)} all time` : undefined}>
        {data.visitors.status !== 'ready' ? <span className="dashboard-kpi-skeleton" aria-hidden="true" /> : <Sparkline points={visitorRange(data.visitors.data.daily || {}, '7', today).points} />}
      </DashboardKpi>
      <DashboardKpi data={data} keys={['inbox']} number="02" label="Unread messages" select={() => formatNumber(unreadMessages)} icon="mail" href="#/messages" tone="warning"
        detail={unreadMessages == null ? undefined : 'Open inbox'} detailAction />
      <DashboardKpi data={data} keys={['projects']} number="03" label="Published projects" select={() => `${formatNumber(projects.published)} of ${formatNumber(projects.total)}`} icon="folder" href="#/projects"
        detail={data.projects.status === 'ready' ? `${formatNumber(projects.hidden)} hidden` : undefined}>
        {data.projects.status === 'ready' ? <ProjectMeter total={projects.total} published={projects.published} /> : <span className="dashboard-kpi-skeleton" aria-hidden="true" />}
      </DashboardKpi>
    </section>
    <div className="dashboard-layout">
      <VisitorsCard state={data.visitors} today={today} onRetry={() => data.retry(['visitors'])} />
      <ContentOverview data={data} />
    </div>
  </div>;
}

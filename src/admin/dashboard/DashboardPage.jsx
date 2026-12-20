import React, { useEffect, useState } from 'react';
import DashboardHeader from './DashboardHeader.jsx';
import InboxCard from './InboxCard.jsx';
import ContentOverview from './ContentOverview.jsx';
import NextStepsCard from './NextStepsCard.jsx';
import VisitorsCard from './VisitorsCard.jsx';
import { KpiCard } from './primitives.jsx';
import WidgetFeedback from './WidgetFeedback.jsx';
import { formatNumber, widgetStatus } from './widgetState.js';
import { countValue, kolkataDateKey, lastSevenDays } from './dashboardHelpers.js';
import { nextStepsChecks, readinessInput, readinessPercent } from './readiness.js';
import './tokens.css';
import './primitives.css';
import './dashboard.css';

function DashboardKpi({ data, keys, label, select, ...props }) {
  const status = widgetStatus(data, keys);
  if (status !== 'ready') return <KpiCard label={label} icon={props.icon}
    value="—"
    detail={<WidgetFeedback status={status} label={label.toLowerCase()} onRetry={() => data.retry(keys)} />} />;
  return <KpiCard label={label} value={select()} {...props} />;
}

export default function DashboardPage({ data, onOpenMessage }) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);
  const today = kolkataDateKey(now);
  const profile = data.profile.status === 'ready' ? data.profile.data : {};
  const readiness = nextStepsChecks(readinessInput(data));
  const unread = data.inbox.status === 'ready' ? data.inbox.data.filter(message => !message.read).length : 0;
  const nextKeys = ['profile', 'profileFields', 'resume', 'links', 'projects', 'publishedSkills', 'education', 'publishedEducation', 'publishedCertificates'];
  const readinessStatus = widgetStatus(data, nextKeys);
  function scrollTo(id) {
    return event => {
      event.preventDefault();
      document.getElementById(id)?.scrollIntoView({ block: 'start' });
    };
  }
  return <div className="dashboard-page">
    <DashboardHeader name={profile.name} photo={profile.photo} focusX={profile.focusX} focusY={profile.focusY} now={now} status={data.profile.status} onRetry={() => data.retry(['profile'])} />
    <section className="dashboard-stats" aria-label="Dashboard statistics">
      <DashboardKpi data={data} keys={['visitors']} label="Visitors, last 7 days" select={() => formatNumber(lastSevenDays(data.visitors.data.daily, today))}
        detail={data.visitors.status === 'ready' ? `${formatNumber(countValue(data.visitors.data.total))} all time` : undefined} icon="eye"
        href="#/dashboard" onClick={scrollTo('dashboard-visitors')} />
      <DashboardKpi data={data} keys={['inbox']} label="Unread messages" select={() => formatNumber(unread)}
        detail={unread ? 'Open inbox' : 'All caught up'} detailAction={unread > 0} icon="mail" tone={unread > 0 ? 'warning' : undefined} href="#/messages" />
      <DashboardKpi data={data} keys={['projects']} label="Published projects" select={() => `${formatNumber(data.projects.data.published)} of ${formatNumber(data.projects.data.total)}`}
        detail={data.projects.status === 'ready' ? `${formatNumber(data.projects.data.hidden)} hidden` : undefined} icon="folder" href="#/projects" />
      <DashboardKpi data={data} keys={nextKeys} label="Portfolio readiness" select={() => `${formatNumber(readinessPercent(readiness))}%`}
        detail={`${formatNumber(readiness.filter(check => check.done === false).length)} steps left`}
        icon="check" href="#/dashboard" onClick={scrollTo('dashboard-next-steps')} />
    </section>
    <div className="dashboard-layout">
      <NextStepsCard checks={readiness} status={readinessStatus} onRetry={() => data.retry(nextKeys)} />
      <VisitorsCard state={data.visitors} today={today} onRetry={() => data.retry(['visitors'])} />
      <InboxCard state={data.inbox} now={now} onOpenMessage={onOpenMessage} onRetry={() => data.retry(['inbox'])} />
      <ContentOverview data={data} />
    </div>
  </div>;
}

import React from 'react';
import { Card, Icon, SectionHeader, Skeleton } from './primitives.jsx';
import RetryButton from './RetryButton.jsx';
import { contentRows } from './overviewHelpers.js';
import { formatNumber } from './widgetState.js';

export default function ContentOverview({ data }) {
  const rows = contentRows(data);
  return <Card as="section" id="dashboard-overview" className="dashboard-slot is-overview">
    <SectionHeader number="06" title="Content overview" />
    <ul className="dashboard-content-list">{rows.map(row => {
      const error = row.keys.some(key => data[key]?.status === 'error');
      return <li key={row.title}>
        <a className="dashboard-content-row" href={row.href}>
          <span className="dashboard-content-icon"><Icon name={row.icon} /></span>
          <span className="dashboard-content-copy"><strong>{row.title}</strong>
            {row.hidden != null ? <><small>{formatNumber(row.published)} of {formatNumber(row.published + row.hidden)} published</small>
              {!row.published && !row.hidden && <small>No {row.title === 'Education' ? 'education entries' : row.title.toLowerCase()} yet.</small>}</> :
              error ? <small>Couldn’t load counts.</small> : <Skeleton label={`Loading ${row.title} counts`} />}
          </span>
          {row.hidden != null && <span className="dashboard-overview-meter" aria-label={`${formatNumber(row.published)} published, ${formatNumber(row.hidden)} hidden`}>{Array.from({ length: row.published + row.hidden }, (_, index) => <i key={index} className={index < row.published ? 'is-published' : ''} />)}</span>}
          <Icon name="chevron" />
        </a>
        {error && <RetryButton label={`${row.title} counts`} onRetry={() => data.retry(row.keys)} />}
      </li>;
    })}</ul>
  </Card>;
}

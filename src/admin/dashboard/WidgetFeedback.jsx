import React from 'react';
import { Button, Icon, Skeleton } from './primitives.jsx';

export default function WidgetFeedback({ status, label, onRetry }) {
  if (status === 'loading') return <Skeleton variant="block" label={`Loading ${label}`} />;
  if (status !== 'error') return null;
  return <div className="dashboard-widget-error">
    <p role="status">Couldn’t load {label}. Please try again.</p>
    <Button variant="secondary" aria-label={`Retry ${label}`} onClick={onRetry}><Icon name="refresh" />Retry</Button>
  </div>;
}

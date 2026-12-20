import React from 'react';
import { Button, Icon } from './primitives.jsx';

export default function RetryButton({ onRetry, label }) {
  return <Button variant="secondary" aria-label={label ? `Retry ${label}` : undefined} onClick={onRetry}><Icon name="refresh" />Retry</Button>;
}

import { LoaderCircle } from 'lucide-react';

export default function Button({ variant = 'primary', iconOnly = false, loading = false, className = '', children, ...props }) {
  const legacyVariant = variant === 'secondary' ? 'secondary-action' : variant === 'ghost' ? 'ghost-action' : variant === 'danger' ? 'danger-button' : '';
  const classes = ['ui-button', `ui-button-${variant}`, legacyVariant, iconOnly && 'ui-button-icon', loading && 'is-loading', className]
    .filter(Boolean).join(' ');
  return <button className={classes} aria-busy={loading || undefined} {...props}>
    {loading && <LoaderCircle className="ui-button-spinner" aria-hidden="true" />}
    {children}
  </button>;
}

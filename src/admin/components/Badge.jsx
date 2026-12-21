export default function Badge({ tone = 'neutral', children, className = '' }) {
  return <span className={`ui-badge ui-badge-${tone} ${className}`.trim()}><span className="ui-badge-dot" aria-hidden="true" />{children}</span>;
}

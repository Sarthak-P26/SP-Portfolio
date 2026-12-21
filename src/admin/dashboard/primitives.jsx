import React from 'react';
import Icon from './Icon.jsx';
import './tokens.css';
import './primitives.css';

export { Icon };

export function Card({ as: Element = 'div', className = '', children, ...props }) {
  return <Element className={`dashboard-ui-card ${className}`} {...props}>{children}</Element>;
}

export function SectionHeader({ title, description, action, number }) {
  return <div className="dashboard-ui-section-header">
    <div>{number && <span className="dashboard-section-number">{number} / {title}</span>}<h2>{title}</h2>{description && <p>{description}</p>}</div>{action}
  </div>;
}

export function KpiCard({ label, value, detail, detailAction = false, href, icon, tone, onClick, children, number, className = '' }) {
  const Element = href ? 'a' : 'div';
  return <Element className={`dashboard-ui-kpi${tone ? ` is-${tone}` : ''}${className ? ` ${className}` : ''}`} href={href} onClick={onClick}>
    <div className="dashboard-ui-kpi-label">{number && <span className="dashboard-kpi-number">{number} /</span>}{icon && <Icon name={icon} />}{label}</div>
    {value !== undefined && value !== null && <strong className="dashboard-ui-figure">{value}</strong>}
    {detail !== undefined && detail !== null && <div className={`dashboard-kpi-detail${detailAction ? ' is-action' : ''}`}>{detail}{detailAction && <Icon name="arrow-right" />}</div>}
    {children}
  </Element>;
}

export function Button({ variant = 'secondary', className = '', type = 'button', href, children, ...props }) {
  if (href) return <a href={href} className={`dashboard-ui-button is-${variant} ${className}`} {...props}>{children}</a>;
  return <button type={type} className={`dashboard-ui-button is-${variant} ${className}`} {...props}>{children}</button>;
}

export function IconButton({ icon, label, ...props }) {
  return <Button variant="icon" aria-label={label} title={label} {...props}><Icon name={icon} /></Button>;
}

export function Chip({ tone = 'neutral', children }) {
  return <span className={`dashboard-ui-chip is-${tone}`}>{children}</span>;
}

export function SegmentedControl({ label, value, options, onChange }) {
  return <div className="dashboard-ui-segments" role="group" aria-label={label}>
    {options.map(option => <Button key={option.value} variant="ghost" aria-pressed={value === option.value}
      disabled={option.disabled} onClick={() => onChange(option.value)}>{option.label}</Button>)}
  </div>;
}

export function Skeleton({ variant = 'text', label = 'Loading' }) {
  return <span className={`dashboard-ui-skeleton is-${variant}`} role="status" aria-label={label} />;
}

export function EmptyState({ icon = 'folder', title, hint, action }) {
  return <div className="dashboard-ui-empty">
    <Icon name={icon} /><strong>{title}</strong>{hint && <p>{hint}</p>}{action}
  </div>;
}

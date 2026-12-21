import React from 'react';

export default function PageHeader({ eyebrow, title, subtitle, actions, leading, background, children, className = '' }) {
  return <header className={`page-header ${className}`.trim()}>
    {background}
    {leading && <div className="page-header-leading">{leading}</div>}
    <div className="page-header-copy">
      {eyebrow && <p className="page-header-eyebrow">{eyebrow}</p>}
      <h1>{title}</h1>
      {subtitle && <p className="page-header-subtitle">{subtitle}</p>}
      {children}
    </div>
    {actions && <div className="page-header-actions">{actions}</div>}
  </header>;
}

import React, { Children, useRef, useState } from 'react';
import { Card, Icon } from './dashboard/primitives.jsx';

const sections = [
  { value: 'profile', label: 'Profile', icon: 'user' },
  { value: 'photos', label: 'Photos', icon: 'image' },
  { value: 'resume', label: 'Resume', icon: 'file-text' },
  { value: 'links', label: 'Links', icon: 'link' }
];
const tabKey = 'about.activeTab';

function initialTab() {
  try {
    const saved = sessionStorage.getItem(tabKey);
    return sections.some(section => section.value === saved) ? saved : 'profile';
  } catch { return 'profile'; }
}

export default function AboutTabs({ children }) {
  const [current, setCurrent] = useState(initialTab);
  const tabs = useRef([]);
  function select(value, focusIndex) {
    setCurrent(value);
    try { sessionStorage.setItem(tabKey, value); } catch { /* Storage may be unavailable. */ }
    if (focusIndex != null) tabs.current[focusIndex]?.focus();
  }
  function keydown(event, index) {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % sections.length;
    else if (event.key === 'ArrowLeft') next = (index + sections.length - 1) % sections.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = sections.length - 1;
    else return;
    event.preventDefault(); select(sections[next].value, next);
  }
  const panels = Children.toArray(children);
  return <>
    <div className="about-section-nav" role="tablist" aria-label="About sections">
      {sections.map((section, index) => <button key={section.value} type="button" role="tab"
        ref={node => { tabs.current[index] = node; }} id={`about-tab-${section.value}`}
        aria-controls={`about-panel-${section.value}`} aria-selected={current === section.value}
        tabIndex={current === section.value ? 0 : -1} onKeyDown={event => keydown(event, index)}
        onClick={() => select(section.value)}><Icon name={section.icon} />{section.label}</button>)}
    </div>
    <div className="about-main">{sections.map((section, index) =>
      <div key={section.value} id={`about-panel-${section.value}`} role="tabpanel"
        aria-labelledby={`about-tab-${section.value}`} hidden={current !== section.value}>{panels[index]}</div>)}</div>
  </>;
}

export function AboutSection({ id, title, help, action, children }) {
  const icon = sections.find(section => id === 'about-' + section.value)?.icon;
  return <Card as="section" id={id} className="about-section">
    <header className="about-section-header"><span className="about-section-icon"><Icon name={icon} /></span>
      <div><h2>{title}</h2><p>{help}</p></div>{action}
    </header>{children}
  </Card>;
}

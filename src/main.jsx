// Starts the public React page.
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { readPath } from './shared/db.js';
import LinkIcon from './admin/components/LinkIcon.jsx';
import './shared/styles.css';
const PortfolioProjects = lazy(() => import('./shared/PortfolioProjects.jsx'));

function PublicPage() {
  const [links, setLinks] = useState([]);
  const [resume, setResume] = useState(null);
  const [resumePdf, setResumePdf] = useState('');
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    readPath('profile/name').then(result => {
      if (typeof result.data === 'string' && result.data.trim()) {
        document.title = `${result.data.trim()} | Portfolio`;
      }
    });
    readPath('projects').then(result => {
      if (!result.error) setProjects(Object.entries(result.data || {}).map(([id, project]) => ({ ...project, id })));
    });
    readPath('links').then(result => { if (!result.error) setLinks(Object.values(result.data || {}).filter(link => link.published).sort((a, b) => (a.order || 0) - (b.order || 0))); });
    readPath('profile/resume').then(result => { if (!result.error) setResume(result.data); });
    readPath('media/resume').then(result => { if (!result.error) setResumePdf(result.data || ''); });
  }, []);
  function openResume(event) {
    if (resume?.mode === 'link') return;
    event.preventDefault();
    if (!resumePdf) return;
    const [header, body] = resumePdf.split(',', 2);
    const bytes = header.includes(';base64') ? Uint8Array.from(atob(body), char => char.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(body));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  return <main><h1>Portfolio site</h1><nav className="public-links" aria-label="Social links">{links.map((link, index) => <a key={`${link.type}-${link.url}-${index}`} href={link.type === 'Resume' ? (resume?.mode === 'link' ? resume.link : '#resume') : link.url} onClick={link.type === 'Resume' ? openResume : undefined} target="_blank" rel="noreferrer"><LinkIcon link={link} /><span>{link.label || link.type}</span></a>)}</nav>
    <Suspense fallback={null}><PortfolioProjects projects={projects} /></Suspense></main>;
}

createRoot(document.getElementById('root')).render(<PublicPage />);

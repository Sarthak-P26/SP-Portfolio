// Starts the public React page.
import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { readPath } from './shared/db.js';
import LinkIcon from './admin/components/LinkIcon.jsx';
import './shared/styles.css';

function PublicPage() {
  const [links, setLinks] = useState([]);
  useEffect(() => { readPath('links').then(result => { if (!result.error) setLinks(Object.values(result.data || {}).filter(link => link.published).sort((a, b) => (a.order || 0) - (b.order || 0))); }); }, []);
  return <main><h1>Portfolio site</h1><nav className="public-links" aria-label="Social links">{links.map((link, index) => <a key={`${link.type}-${link.url}-${index}`} href={link.url} target="_blank" rel="noreferrer"><LinkIcon link={link} /><span>{link.label || link.type}</span></a>)}</nav></main>;
}

createRoot(document.getElementById('root')).render(<PublicPage />);

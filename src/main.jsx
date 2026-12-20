// Starts the public React page.
import React, { lazy, Suspense, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { readPath, readPublishedPath } from './shared/db.js';
import LinkIcon from './admin/components/LinkIcon.jsx';
import { resumeDestination } from './shared/publicResume.js';
import { driveDownloadUrl } from './shared/linkUrls.js';
import ContactForm from './shared/ContactForm.jsx';
import { trackVisitor } from './shared/trackVisitor.js';
import './shared/styles.css';
const PortfolioProjects = lazy(() => import('./shared/PortfolioProjects.jsx'));
const PortfolioEducation = lazy(() => import('./shared/PortfolioEducation.jsx'));
const PortfolioSkills = lazy(() => import('./shared/PortfolioSkills.jsx'));
const PortfolioCertificates = lazy(() => import('./shared/PortfolioCertificates.jsx'));

function PublicPage() {
  const [links, setLinks] = useState([]);
  const [resume, setResume] = useState(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeMessage, setResumeMessage] = useState('');
  const [resumeFallback, setResumeFallback] = useState('');
  const [projects, setProjects] = useState([]);
  useEffect(() => {
    void trackVisitor();
    readPath('profile/name').then(result => {
      if (typeof result.data === 'string' && result.data.trim()) {
        document.title = `${result.data.trim()} | Portfolio`;
      }
    });
    readPublishedPath('projects').then(result => {
      if (!result.error) setProjects(Object.entries(result.data || {}).map(([id, project]) => ({ ...project, id })));
    });
    readPublishedPath('links').then(result => { if (!result.error) setLinks(Object.values(result.data || {}).sort((a, b) => (a.order || 0) - (b.order || 0))); });
    readPath('profile/resume').then(result => { if (!result.error) setResume(result.data); });
  }, []);
  async function openResume(event) {
    if (resume?.mode === 'link') return;
    event.preventDefault();
    if (resumeLoading) return;
    // Open the tab during the click so browsers allow it after the download.
    const preview = window.open('', '_blank');
    if (preview) preview.opener = null;
    setResumeLoading(true);
    setResumeMessage('Loading resume…');
    setResumeFallback('');
    try {
      const result = await readPath('media/resume');
      if (result.error || !result.data) throw new Error('Resume unavailable');
      const [header, body] = result.data.split(',', 2);
      const bytes = header.includes(';base64') ? Uint8Array.from(atob(body), char => char.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(body));
      const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
      if (preview && !preview.closed) {
        preview.location.replace(url);
        setResumeMessage('');
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
      } else {
        setResumeFallback(url);
        setResumeMessage('Your browser blocked the new tab. Open the resume using the link below.');
      }
    } catch {
      preview?.close();
      setResumeMessage('Could not open the resume. Please try again.');
    } finally {
      setResumeLoading(false);
    }
  }
  const activeResume = resumeDestination(resume);
  const publicLinks = activeResume && !links.some(link => link.type === 'Resume')
    ? [...links, { type: 'Resume', label: 'Resume', url: '' }] : links;
  return <main><h1>Portfolio site</h1><nav className="public-links" aria-label="Social links">{publicLinks.filter(link => link.type !== 'Resume' || activeResume).map((link, index) => <a key={`${link.type}-${link.url}-${index}`} href={link.type === 'Resume' ? activeResume : link.url} onClick={link.type === 'Resume' ? openResume : undefined} target="_blank" rel="noreferrer"><LinkIcon link={link} /><span>{link.label || link.type}</span></a>)}</nav>
    {resume?.mode === 'link' && resume.directDownloadUrl && resume.directDownloadUrl === driveDownloadUrl(resume.link) &&
      <a href={resume.directDownloadUrl} target="_blank" rel="noreferrer">Download resume</a>}
    {resumeMessage && <p role="status">{resumeMessage} {resumeFallback && <a href={resumeFallback} target="_blank" rel="noreferrer">Open resume</a>}</p>}
    <ContactForm />
    <Suspense fallback={null}><PortfolioProjects projects={projects} /><PortfolioSkills /><PortfolioCertificates /><PortfolioEducation /></Suspense></main>;
}

createRoot(document.getElementById('root')).render(<PublicPage />);

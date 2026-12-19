// Compact education summary and on-demand details.
import { useRef, useState } from 'react';
import { FaGraduationCap } from 'react-icons/fa';
import Modal from '../admin/components/Modal.jsx';
import { readPath } from './db.js';
import { educationDateRange, educationLabel } from './education.js';

function CertificateViewer({ image, onClose }) {
  const [zoomed, setZoomed] = useState(false);
  return <Modal title="Degree certificate" className="education-certificate-viewer" onClose={onClose}>
    <div className="education-zoom-controls"><button type="button" className="secondary-action" onClick={() => setZoomed(value => !value)}>
      {zoomed ? 'Fit to screen' : 'Zoom in'}</button></div>
    <div className={`education-certificate-scroll ${zoomed ? 'zoomed' : ''}`}><img src={image} alt="Degree certificate" /></div>
  </Modal>;
}

export default function EducationCard({ entry, admin = false, certificateSource = '' }) {
  const openButton = useRef(null);
  const [pointerOpened, setPointerOpened] = useState(false);
  const [open, setOpen] = useState(false);
  const [viewingCertificate, setViewingCertificate] = useState(false);
  const [image, setImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const dates = educationDateRange(entry);
  const certificate = entry.hasCertificate && (admin || entry.showCertificate);
  async function viewCertificate() {
    if (certificateSource || image) { setViewingCertificate(true); return; }
    setLoading(true);
    setError('');
    const result = await readPath(`educationMedia/${entry.id}/certificate`);
    if (result.error || !result.data) setError('Could not load the degree image. Please try again.');
    else { setImage(result.data); setViewingCertificate(true); }
    setLoading(false);
  }
  function close() { setOpen(false); setImage(''); setError(''); }
  return <>
  <article className="education-card" onClick={event => {
    setPointerOpened(event.detail > 0);
    openButton.current?.focus({ preventScroll: true });
    setOpen(true);
  }}>
    <div className="education-mark">{entry.logo ? <img src={entry.logo} alt="" /> : <FaGraduationCap aria-hidden="true" />}</div>
    <div className="education-card-copy">
      <h3>{entry.college}</h3>
      <p>{entry.degree} · {entry.branch}</p>
      {entry.university && <p className="education-university">{entry.university}</p>}
      {dates && <p className="education-dates">{dates}{entry.status === 'studying' && entry.completionDate ? ' · Expected' : ''}</p>}
      <small className="education-academic-status">{educationLabel(entry).split(' · ').map((part, index) => <span key={index}>{part}</span>)}</small>
      <button ref={openButton} type="button" className="education-open" aria-label={`View details for ${entry.college}`}>View details →</button>
    </div>
  </article>
    {open && <Modal title="Education details" className="education-details" onClose={close} suppressRestoreOutline={pointerOpened}>
      <div className="education-detail-heading">
        <div className="education-mark">{entry.logo ? <img src={entry.logo} alt="" /> : <FaGraduationCap aria-hidden="true" />}</div>
        <div><h3>{entry.college}</h3><p>{entry.degree} · {entry.branch}</p></div>
      </div>
      <dl className="education-detail-facts">
        <div><dt>University</dt><dd>{entry.university}</dd></div>
        {dates && <div><dt>Dates</dt><dd>{dates}{entry.status === 'studying' && entry.completionDate ? ' (expected)' : ''}</dd></div>}
        <div><dt>Academic progress</dt><dd>{educationLabel(entry)}</dd></div>
      </dl>
      {entry.description && <section><h3>About</h3><p className="education-description">{entry.description}</p></section>}
      {certificate && <button type="button" disabled={loading} onClick={viewCertificate}>{loading ? 'Loading…' : 'View degree certificate'}</button>}
      {error && <p role="alert">{error}</p>}
    </Modal>}
    {viewingCertificate && <CertificateViewer image={certificateSource || image} onClose={() => setViewingCertificate(false)} />}
  </>;
}

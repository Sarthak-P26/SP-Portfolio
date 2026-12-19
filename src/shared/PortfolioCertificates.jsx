// Published credentials are loaded as a light list; artwork loads when details open.
import { useEffect, useState } from 'react';
import { FaCertificate, FaExternalLinkAlt } from 'react-icons/fa';
import Modal from '../admin/components/Modal.jsx';
import { readPath, readPublishedPath } from './db.js';
import { formatEducationDate } from './education.js';
import { TechnologyIcon } from './technologies.jsx';

function CertificateDetails({ entry, skills, onClose }) {
  const [image, setImage] = useState('');
  const [imageError, setImageError] = useState('');
  const [viewImage, setViewImage] = useState(false);
  useEffect(() => {
    if (!entry.hasImage) return;
    let active = true;
    readPath(`certificateMedia/${entry.id}/image`).then(result => {
      if (!active) return;
      if (result.error || !result.data) setImageError('Certificate image is unavailable right now.');
      else setImage(result.data);
    });
    return () => { active = false; };
  }, [entry.id, entry.hasImage]);
  const related = (entry.skillRefs || []).map(key => skills.find(skill => skill.legacyKey === key)).filter(Boolean);
  return <>
    <Modal title="Certificate details" className="certificate-credential-view" onClose={onClose}>
      <div className="credential-heading">
        <div className="credential-logo">{entry.logo ? <img src={entry.logo} alt="" /> : <FaCertificate aria-hidden="true" />}</div>
        <div className="credential-heading-copy"><h3>{entry.name}</h3><p className="credential-issuer">{entry.issuer}</p></div>
      </div>
      <dl className="credential-facts"><div><dt>Issued</dt><dd>{formatEducationDate(entry.issueDate)}{!entry.noExpiry && entry.expiryDate ? ` · Expires ${formatEducationDate(entry.expiryDate)}` : ''}</dd></div>
        {entry.credentialId && <div><dt>Credential ID</dt><dd>{entry.credentialId}</dd></div>}
      </dl>
      {entry.description && <section className="credential-about"><h4>About</h4><p>{entry.description}</p></section>}
      {!!related.length && <section className="credential-skills"><h4>Skills</h4><div className="credential-skill-list">{related.map(skill => <span className="certificate-skill-name" key={skill.id}><TechnologyIcon name={skill.name} iconData={skill.iconData} />{skill.name}</span>)}</div></section>}
      {entry.verificationUrl && <a className="credential-link" href={entry.verificationUrl} target="_blank" rel="noreferrer">Verify credential <FaExternalLinkAlt aria-hidden="true" /></a>}
      {entry.hasImage && <section className="portfolio-certificate-document">
        {imageError && <p role="alert">{imageError}</p>}
        {!image && !imageError && <p role="status">Loading certificate image…</p>}
        {image && <button type="button" className="credential-thumbnail" onClick={() => setViewImage(true)}><img src={image} alt="Certificate" /><span>Click to enlarge</span></button>}
      </section>}
    </Modal>
    {viewImage && <Modal title="Certificate" className="education-certificate-viewer" onClose={() => setViewImage(false)}>
      <div className="education-certificate-scroll"><img src={image} alt={`${entry.name} certificate`} /></div>
    </Modal>}
  </>;
}

export default function PortfolioCertificates() {
  const [entries, setEntries] = useState([]);
  const [skills, setSkills] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loadError, setLoadError] = useState(false);
  useEffect(() => {
    let active = true;
    Promise.all([readPublishedPath('certificates'), readPublishedPath('publicSkills')]).then(([certificates, publicSkills]) => {
      if (!active) return;
      // A skills permission error must not hide certificates; these are
      // independent public collections and can be deployed at different times.
      if (certificates.error) { setLoadError(true); return; }
      setEntries(Object.entries(certificates.data || {}).map(([id, entry]) => ({ ...entry, id }))
        .filter(entry => entry.published).sort((a, b) => (a.order || 0) - (b.order || 0)));
      setSkills(publicSkills.error ? [] : Object.entries(publicSkills.data || {}).map(([id, skill]) => ({ ...skill, id })).filter(skill => skill.published));
    });
    return () => { active = false; };
  }, []);
  if (!entries.length) return loadError ? <p className="portfolio-load-message" role="status">Certificates are temporarily unavailable.</p> : null;
  return <section className="portfolio-certificates">
    <h2>Certificates</h2>
    <div className="portfolio-certificate-track">
      {entries.map(entry => <article className="portfolio-certificate-card" key={entry.id}>
        <button type="button" className="portfolio-certificate-open" onClick={() => setSelected(entry)}>
          <span className="portfolio-certificate-logo">{entry.logo ? <img src={entry.logo} alt="" /> : <FaCertificate aria-hidden="true" />}</span>
          <strong>{entry.name}</strong><span className="portfolio-certificate-issuer">{entry.issuer}</span>
          <small>Issued {formatEducationDate(entry.issueDate)}</small>
          {!!entry.description && <span className="portfolio-certificate-description">{entry.description}</span>}
          <span className="portfolio-details-label">View details →</span>
        </button>
      </article>)}
    </div>
    {selected && <CertificateDetails entry={selected} skills={skills} onClose={() => setSelected(null)} />}
  </section>;
}

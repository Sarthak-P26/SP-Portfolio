// Manage certificate information and its separately stored artwork.
import { useEffect, useRef, useState } from 'react';
import { FaCertificate, FaCheck, FaCopy, FaExternalLinkAlt, FaListOl, FaPlus } from 'react-icons/fa';
import { readPath, writePaths } from '../shared/db.js';
import { createId } from '../shared/createId.js';
import { useUnsavedWork } from '../shared/useUnsavedWork.js';
import { certificateRecord, certificateSkills, emptyCertificate, validateCertificate } from '../shared/certificates.js';
import { TechnologyIcon } from '../shared/technologies.jsx';
import { formatEducationDate } from '../shared/education.js';
import useOverlayHistory from '../shared/useOverlayHistory.js';
import Modal from './components/Modal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import ImagePicker from './components/ImagePicker.jsx';
import TextField from './components/TextField.jsx';
import Toggle from './components/Toggle.jsx';
import Toast from './components/Toast.jsx';
import { TechnologyPicker, technologyOptions, technologyChoice } from './components/TechnologyPicker.jsx';
import { libraryOptions } from './components/TechnologyLibrary.jsx';

function MonthField({ label, value, onChange, error }) {
  const [year, setYear] = useState(() => (value || '').split('-')[0] || '');
  const [month, setMonth] = useState(() => (value || '').split('-')[1] || '');
  const currentYear = new Date().getFullYear();
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function update(nextYear, nextMonth) {
    onChange(nextYear && nextMonth ? `${nextYear}-${nextMonth}` : '');
  }
  return <fieldset className="certificate-month-field">
    <legend>{label}</legend>
    <div className="certificate-month-inputs">
      <select aria-label={`${label} month`} value={month} aria-invalid={Boolean(error)}
        onChange={event => { setMonth(event.target.value); update(year, event.target.value); }}>
        <option value="">Month</option>{months.map((name, index) =>
          <option key={name} value={String(index + 1).padStart(2, '0')}>{name}</option>)}
      </select>
      <select aria-label={`${label} year`} value={year} onChange={event => {
        setYear(event.target.value); update(event.target.value, month);
      }}>
        <option value="">Year</option>{Array.from({ length: 86 }, (_, index) => currentYear + 10 - index)
          .map(item => <option key={item} value={item}>{item}</option>)}
      </select>
    </div>
    {error && <small className="field-error">{error}</small>}
  </fieldset>;
}

function SkillName({ skill }) {
  return <span className="certificate-skill-name"><TechnologyIcon name={skill.name} iconData={skill.iconData || skill.icon} />{skill.name}</span>;
}

function CertificateImageViewer({ image, onClose }) {
  const [zoom, setZoom] = useState(false);
  return <Modal title="Certificate image" className="education-certificate-viewer" onClose={onClose}>
    <div className="education-zoom-controls"><button type="button" className="secondary-action" onClick={() => setZoom(!zoom)}>{zoom ? 'Fit to screen' : 'Zoom in'}</button></div>
    <div className={`education-certificate-scroll ${zoom ? 'zoomed' : ''}`}><img src={image} alt="Certificate" /></div>
  </Modal>;
}

function CertificateEditor({ entry, skills, onClose, onSave, busy, saveError, onDirtyChange }) {
  const [draft, setDraft] = useState(() => ({ ...emptyCertificate, ...entry }));
  const [initial] = useState(() => JSON.stringify({ ...emptyCertificate, ...entry }));
  const [media, setMedia] = useState({});
  const [savedImage, setSavedImage] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [imageError, setImageError] = useState('');
  const [processing, setProcessing] = useState({});
  const [errors, setErrors] = useState({});
  const [dialog, setDialog] = useState('');
  const form = useRef(null);
  const dirty = JSON.stringify(draft) !== initial || Object.keys(media).length > 0;
  useUnsavedWork(dirty);
  useEffect(() => {
    onDirtyChange?.(dirty || busy);
    return () => onDirtyChange?.(false);
  }, [dirty, busy, onDirtyChange]);
  useEffect(() => {
    if (!entry?.hasImage) return;
    let active = true;
    setImageLoading(true);
    readPath(`certificateMedia/${entry.id}/image`).then(result => {
      if (!active) return;
      if (result.error || !result.data) setImageError('Could not load the saved image. Reopen the editor to retry.');
      else setSavedImage(result.data);
      setImageLoading(false);
    });
    return () => { active = false; };
  }, [entry?.id, entry?.hasImage]);
  function change(key, value) { setDraft(current => ({ ...current, [key]: value })); }
  function close() {
    if (busy) return;
    if (JSON.stringify(draft) !== initial || Object.keys(media).length) setDialog('discard');
    else onClose();
  }
  useOverlayHistory(true, close);
  function submit(event) {
    event.preventDefault();
    if (Object.values(processing).some(Boolean)) return;
    const issues = validateCertificate(draft);
    setErrors(issues);
    if (!Object.keys(issues).length) onSave(certificateRecord(draft), media);
    else requestAnimationFrame(() => form.current?.querySelector('[aria-invalid="true"]')?.focus());
  }
  const image = 'image' in media ? media.image : savedImage;
  return <section className="certificate-editor">
    <button type="button" className="secondary-action" onClick={close}>← Back to certificates</button>
    <h1>{entry ? 'Edit certificate' : 'Add certificate'}</h1>
    <form ref={form} onSubmit={submit} noValidate>
      <fieldset disabled={busy} className="education-fields">
        <section className="education-form-section">
          <h3>Certificate details</h3>
          {[['name', 'Certificate name'], ['issuer', 'Issuing organization']].map(([key, label]) =>
            <TextField key={key} label={label} value={draft[key]} error={errors[key]} required onChange={event => change(key, event.target.value)} />)}
          <MonthField label="Issue date" value={draft.issueDate} error={errors.issueDate} onChange={value => change('issueDate', value)} />
          <Toggle id="certificate-no-expiry" label="No expiry date" checked={draft.noExpiry} onChange={event => change('noExpiry', event.target.checked)} />
          {!draft.noExpiry && <MonthField label="Expiry date" value={draft.expiryDate} error={errors.expiryDate} onChange={value => change('expiryDate', value)} />}
          <TextField label="Credential ID (optional)" value={draft.credentialId} onChange={event => change('credentialId', event.target.value)} />
          <TextField label="Verification URL (optional)" type="url" value={draft.verificationUrl} error={errors.verificationUrl} onChange={event => change('verificationUrl', event.target.value)} />
          <div className="form-field"><label htmlFor="certificate-description">Short description (optional)</label>
            <textarea id="certificate-description" maxLength={250} value={draft.description} onChange={event => change('description', event.target.value)} />
            <small className="field-hint">{draft.description.length} / 250 characters</small></div>
        </section>
        <section className="education-form-section"><h3>Related skills</h3>
          <TechnologyPicker options={skills} selected={draft.skillRefs} onChange={value => change('skillRefs', value)} />
        </section>
        <section className="education-form-section"><h3>Images</h3>
          {imageError && <p role="alert">{imageError}</p>}
          {imageLoading ? <p role="status">Loading saved certificate…</p> : <ImagePicker label="Certificate image (optional)" initialImage={savedImage}
            onBusyChange={value => setProcessing(current => ({ ...current, image: value }))}
            onChange={value => { change('hasImage', Boolean(value)); setMedia(current => ({ ...current, image: value?.preview || null })); }} />}
          <ImagePicker label="Organization logo (optional)" kind="logo" initialImage={draft.logo}
            onBusyChange={value => setProcessing(current => ({ ...current, logo: value }))}
            onChange={value => {
              change('logo', value?.thumbnail || '');
              setMedia(current => ({ ...current, logo: value?.preview || null }));
            }} />
        </section>
        <section className="education-form-section"><h3>Visibility</h3>
          <Toggle id="certificate-published" label="Publish to portfolio" checked={draft.published} onChange={event => change('published', event.target.checked)} />
        </section>
        {saveError && <p role="alert" className="field-error">{saveError} Your changes are still here.</p>}
        <div className="button-row certificate-editor-actions">
          <button type="button" className="secondary-action" onClick={() => setDialog('review')}>Review information</button>
          <button type="submit" disabled={Object.values(processing).some(Boolean)}>{busy ? 'Saving…' : 'Save certificate'}</button>
          <button type="button" className="secondary-action" onClick={close}>Cancel</button>
        </div>
      </fieldset>
    </form>
    {dialog === 'discard' && <Modal title="Discard changes?" onClose={() => setDialog('')}>
      <p>Your unsaved changes will be lost.</p><div className="button-row">
        <button type="button" className="secondary-action" onClick={() => setDialog('')}>Keep editing</button>
        <button type="button" className="danger-button" onClick={onClose}>Discard changes</button>
      </div>
    </Modal>}
    {dialog === 'review' && <Modal title="Review certificate information" onClose={() => setDialog('')}>
      <dl className="education-detail-facts">{[
        ['Name', draft.name], ['Issuer', draft.issuer], ['Issue date', draft.issueDate],
        ['Expiry', draft.noExpiry ? '' : draft.expiryDate], ['Credential ID', draft.credentialId],
        ['Verification URL', draft.verificationUrl], ['Description', draft.description],
        ['Skills', draft.skillRefs.map(key => technologyChoice(key, skills)?.name || 'Removed skill').join(', ')],
        ['Visibility', draft.published ? 'Published' : 'Admin only']
      ].filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
    </Modal>}
  </section>;
}

function CertificateDetails({ entry, skills, onClose }) {
  const [image, setImage] = useState('');
  const [viewImage, setViewImage] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copyMessage, setCopyMessage] = useState('');
  const related = (entry.skillRefs || []).map(key => technologyChoice(key, skills)).filter(Boolean);
  useEffect(() => {
    if (!entry.hasImage) return;
    let active = true;
    setLoading(true);
    readPath(`certificateMedia/${entry.id}/image`).then(result => {
      if (!active) return;
      if (result.error || !result.data) setError('Could not load the certificate image. Please try again.');
      else setImage(result.data);
      setLoading(false);
    });
    return () => { active = false; };
  }, [entry.id, entry.hasImage]);
  async function loadImage() {
    if (image) { setViewImage(true); return; }
    setLoading(true); setError('');
    const result = await readPath(`certificateMedia/${entry.id}/image`);
    if (result.error || !result.data) setError('Could not load the certificate image. Please try again.');
    else setImage(result.data);
    setLoading(false);
  }
  async function copyCredentialId() {
    let copied = false;
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(entry.credentialId);
        copied = true;
      } catch { /* Use the selection-based fallback below when clipboard access is blocked. */ }
    }
    if (!copied) {
      const field = document.createElement('textarea');
      field.value = entry.credentialId;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      try { copied = document.execCommand('copy'); } catch { copied = false; }
      field.remove();
    }
    setCopyMessage(copied ? 'Credential ID copied.' : 'Could not copy. Select the ID and copy it manually.');
  }
  return <>
    <Modal title="Certificate details" className="certificate-credential-view" onClose={onClose}>
      <div className="credential-heading">
        <div className="credential-logo">{entry.logo ? <img src={entry.logo} alt="" /> : <FaCertificate />}</div>
        <div className="credential-heading-copy">
          <h3>{entry.name}</h3><p className="credential-issuer">{entry.issuer}</p>
        </div>
      </div>
      {entry.verificationUrl && <div className="credential-mobile-verify">
        <a className="credential-link" href={entry.verificationUrl} target="_blank" rel="noreferrer">
          Verify credential <FaExternalLinkAlt aria-hidden="true" /></a>
      </div>}
      <dl className="credential-facts">
        <div><dt>Issued</dt><dd>{formatEducationDate(entry.issueDate)}{!entry.noExpiry && entry.expiryDate ? ` · Expires ${formatEducationDate(entry.expiryDate)}` : ''}</dd></div>
        {entry.credentialId && <div><dt>Credential ID</dt><dd className="credential-id-value">
          <span>{entry.credentialId}</span>
          <button type="button" className="credential-copy-button" aria-label={copyMessage === 'Credential ID copied.' ? 'Credential ID copied' : 'Copy credential ID'}
            title={copyMessage === 'Credential ID copied.' ? 'Copied' : 'Copy credential ID'} onClick={copyCredentialId}>
            {copyMessage === 'Credential ID copied.' ? <FaCheck aria-hidden="true" /> : <FaCopy aria-hidden="true" />}
          </button>
          {copyMessage && <span role="status" className="visually-hidden">{copyMessage}</span>}
        </dd></div>}
      </dl>
      {!!related.length && <section className="credential-skills"><h4>Related skills</h4>
        <div className="credential-skill-list">{related.map(skill => <SkillName key={skill.key} skill={skill} />)}</div>
      </section>}
      {entry.description && <section className="credential-about"><h4>About</h4><p>{entry.description}</p></section>}
      {(entry.hasImage || loading || error || entry.verificationUrl) && <section className="credential-document-section">
        {loading && !image && <p role="status" className="credential-image-loading">Loading certificate image…</p>}
        {error && <p role="alert" className="credential-image-error">{error} <button type="button" className="secondary-action" onClick={loadImage}>Retry</button></p>}
        {image && <button type="button" className="credential-thumbnail" aria-label="Open full certificate image" onClick={() => setViewImage(true)}>
          <img src={image} alt="Certificate preview" /><span>Click to enlarge</span></button>}
        {entry.verificationUrl && <div className="credential-bottom-actions credential-desktop-verify"><a className="credential-link" href={entry.verificationUrl} target="_blank" rel="noreferrer">
          Verify credential <FaExternalLinkAlt aria-hidden="true" /></a></div>}
      </section>}
    </Modal>
    {viewImage && <CertificateImageViewer image={image} onClose={() => setViewImage(false)} />}
  </>;
}

export default function CertificatesPage({ startAdding, onCountChange, onDirtyChange, onRecordsChange }) {
  const [entries, setEntries] = useState([]);
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);
  const [details, setDetails] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState('all');
  const [arrangement, setArrangement] = useState(null);
  const [dragged, setDragged] = useState(null);
  useEffect(() => {
    function closeOtherMenus(event) {
      if (event.type === 'keydown' && event.key !== 'Escape') return;
      document.querySelectorAll('.certificate-card-menu[open]').forEach(menu => {
        if (event.type === 'keydown' || !menu.contains(event.target)) menu.open = false;
      });
    }
    document.addEventListener('pointerdown', closeOtherMenus);
    document.addEventListener('keydown', closeOtherMenus);
    return () => {
      document.removeEventListener('pointerdown', closeOtherMenus);
      document.removeEventListener('keydown', closeOtherMenus);
    };
  }, []);
  async function load() {
    setLoading(true); setError('');
    const [records, skillData, library] = await Promise.all([readPath('certificates'), readPath('skills'), readPath('technologyLibrary')]);
    if (records.error || skillData.error) setError(records.error || skillData.error);
    else {
      setEntries(Object.entries(records.data || {}).map(([id, value]) => ({ ...value, id })).sort((a, b) => (a.order || 0) - (b.order || 0)));
      setSkills(technologyOptions([...certificateSkills(skillData.data).map(skill => ({ ...skill, iconData: skill.icon })), ...libraryOptions(library.data)]));
      if (library.error) setToast({ type: 'error', message: 'Technology library could not be loaded. Saved Skills and built-in logos are still available.' });
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { if (startAdding && !loading && !error) setEditor({}); }, [startAdding, loading, error]);
  useEffect(() => { if (!loading && !error) onCountChange?.(entries.length); }, [entries.length, loading, error, onCountChange]);
  useEffect(() => { if (!loading && !error) onRecordsChange?.(entries); }, [entries, loading, error, onRecordsChange]);
  async function savePaths(paths, message, done) {
    if (busy) return;
    setBusy(true); setSaveError('');
    const result = await writePaths(paths);
    if (result.error) { setSaveError(result.error); setToast({ type: 'error', message: result.error }); }
    else { done(); setToast({ type: 'success', message }); }
    setBusy(false);
  }
  function save(record, media) {
    const id = editor.id || createId();
    const order = editor.id ? editor.order : Math.max(-1, ...entries.map(item => item.order ?? 0)) + 1;
    const value = { ...record, order, updatedAt: Date.now() };
    const paths = { [`certificates/${id}`]: value };
    for (const [field, data] of Object.entries(media)) paths[`certificateMedia/${id}/${field}`] = data;
    savePaths(paths, 'Certificate saved.', () => {
      setEntries(current => [...current.filter(item => item.id !== id), { ...value, id }].sort((a, b) => a.order - b.order));
      setEditor(null);
      if (startAdding) window.location.hash = '/certificates';
    });
  }
  function publish(entry) {
    const published = !entry.published;
    savePaths({ [`certificates/${entry.id}/published`]: published }, published ? 'Certificate published.' : 'Certificate unpublished.',
      () => setEntries(current => current.map(item => item.id === entry.id ? { ...item, published } : item)));
  }
  function moveArrangement(index, target) {
    if (target < 0 || target >= arrangement.length || index < 0) return;
    setArrangement(current => {
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
  }
  function saveArrangement() {
    const ordered = arrangement.map((item, order) => ({ ...item, order }));
    savePaths(Object.fromEntries(ordered.map(item => [`certificates/${item.id}/order`, item.order])),
      'Certificate order saved.', () => { setEntries(ordered); setArrangement(null); });
  }
  function remove() {
    savePaths({ [`certificates/${deleting.id}`]: null, [`certificateMedia/${deleting.id}`]: null },
      'Certificate deleted.', () => { setEntries(current => current.filter(item => item.id !== deleting.id)); setDeleting(null); });
  }
  const query = search.trim().toLowerCase();
  const filtered = entries.filter(entry => (visibility === 'all' || Boolean(entry.published) === (visibility === 'published')) &&
    [entry.name, entry.issuer, ...(entry.skillRefs || []).map(key => technologyChoice(key, skills)?.name || '')]
      .join(' ').toLowerCase().includes(query));
  return <section className="certificates-page">
    {editor ? <CertificateEditor entry={editor.id ? editor : null} skills={skills} busy={busy} saveError={saveError} onDirtyChange={onDirtyChange}
      onClose={() => { setEditor(null); setSaveError(''); if (startAdding) window.location.hash = '/certificates'; }} onSave={save} /> : <>
      <div className="workspace-heading"><div><h1>Certificates</h1><p>Manage credentials and the skills they demonstrate.</p></div>
        <div className="button-row">
          {!!entries.length && !arrangement && <button type="button" className="workspace-arrange-button" onClick={() => setArrangement([...entries])}><FaListOl aria-hidden="true" /> Arrange certificates</button>}
          {!arrangement && <button type="button" className="project-add-link" disabled={loading || Boolean(error)} onClick={() => { setSaveError(''); setEditor({}); }}><FaPlus aria-hidden="true" /> Add certificate</button>}
        </div></div>
      {loading ? <p role="status">Loading certificates…</p> : error ? <div role="alert"><p>{error}</p><button onClick={load}>Try again</button></div> : <>
        {arrangement ? <section className="arrange-panel">
          <h2>Arrange certificates</h2><p>Drag to reorder or choose a position. Save to apply the order.</p>
          <ol className="arrange-list">{arrangement.map((entry, index) => <li key={entry.id} draggable={!busy}
            onDragStart={() => setDragged(index)} onDragEnd={() => setDragged(null)}
            onDragOver={event => event.preventDefault()} onDrop={event => {
              event.preventDefault(); if (dragged !== null) moveArrangement(dragged, index); setDragged(null);
            }}>
            <span className="drag-grip" aria-hidden="true">⠿</span><strong>{entry.name}</strong>
            <div className="button-row"><select aria-label={`Position for ${entry.name}`} value={index} onChange={event => moveArrangement(index, Number(event.target.value))}>
              {arrangement.map((_, position) => <option key={position} value={position}>{position + 1}</option>)}
            </select>
            <button type="button" className="secondary-action" disabled={index === 0} aria-label="Move up" onClick={() => moveArrangement(index, index - 1)}>↑</button>
            <button type="button" className="secondary-action" disabled={index === arrangement.length - 1} aria-label="Move down" onClick={() => moveArrangement(index, index + 1)}>↓</button></div>
          </li>)}</ol>
          <div className="button-row"><button type="button" disabled={busy} onClick={saveArrangement}>Save order</button>
            <button type="button" className="secondary-action" disabled={busy} onClick={() => setArrangement(null)}>Cancel</button></div>
        </section> : <>
        {!!entries.length && <div className="project-list-filters">
          <label>Search certificates<input type="search" placeholder="Name, issuer or skill" value={search} onChange={event => setSearch(event.target.value)} /></label>
        </div>}
        {!!entries.length && <div className="visibility-tabs" aria-label="Filter by visibility">
          {[['all', 'All'], ['hidden', 'Admin only'], ['published', 'Published']].map(([value, label]) =>
            <button key={value} type="button" className="secondary-action" aria-pressed={visibility === value} onClick={() => setVisibility(value)}>{label}</button>)}
        </div>}
        {!!entries.length && <p className="workspace-count">Showing {filtered.length} of {entries.length} certificates</p>}
        {!filtered.length && <p>{entries.length ? 'No certificates match your search.' : 'No certificates yet. Add your first certificate.'}</p>}
        <div className="workspace-project-list">{filtered.map(entry => {
          const related = (entry.skillRefs || []).map(key => technologyChoice(key, skills)).filter(Boolean);
          return <article className="workspace-project-card certificate-workspace-card" key={entry.id}>
            <div className="workspace-card-heading has-artwork">
              <div className="workspace-project-mark">{entry.logo ? <img src={entry.logo} alt="" /> : <FaCertificate />}</div>
              <div><h2><button type="button" className="workspace-card-open" onClick={() => setDetails(entry)}>{entry.name}</button></h2>
                <span className={`workspace-status ${entry.published ? 'is-visible' : ''}`}>{entry.published ? 'Published' : 'Admin only'}</span></div>
            </div>
            <p className="certificate-issuer">{entry.issuer} · {formatEducationDate(entry.issueDate)}</p>
            {!!related.length && <div className="certificate-tags">{related.slice(0, 4).map(skill => <SkillName key={skill.key} skill={skill} />)}
              {related.length > 4 && <small>+{related.length - 4} more</small>}</div>}
            <div className="workspace-card-footer">
              <button type="button" className="secondary-action" onClick={() => setDetails(entry)}>View details</button>
              <button type="button" disabled={busy} onClick={() => { setSaveError(''); setEditor(entry); }}>Edit</button>
            </div>
            <details className="certificate-card-menu">
                <summary aria-label={`Actions for ${entry.name}`}>•••</summary>
                <div>
                  <button type="button" disabled={busy} onClick={event => { event.currentTarget.closest('details').open = false; publish(entry); }}>{entry.published ? 'Unpublish' : 'Publish'}</button>
                  <button type="button" className="danger-button" disabled={busy} onClick={event => { event.currentTarget.closest('details').open = false; setDeleting(entry); }}>Delete</button>
                </div>
            </details>
          </article>;
        })}</div>
        </>}
      </>}
    </>}
    {details && <CertificateDetails entry={details} skills={skills} onClose={() => setDetails(null)} />}
    {deleting && <ConfirmDialog title="Delete certificate?" description={`Delete ${deleting.name}? This cannot be undone.`}
      busy={busy} onCancel={() => setDeleting(null)} onConfirm={remove} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}

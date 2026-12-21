// Manage college education entries and their optional images.
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { readPath, writePaths } from '../shared/db.js';
import { createId } from '../shared/createId.js';
import { useUnsavedWork } from '../shared/useUnsavedWork.js';
import { educationDateRange, educationLabel, educationRecord, emptyEducation, validateEducation } from '../shared/education.js';
import EducationCard from '../shared/EducationCard.jsx';
import Modal from './components/Modal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import TextField from './components/TextField.jsx';
import TextArea from './components/TextArea.jsx';
import ImagePicker from './components/ImagePicker.jsx';
import Toggle from './components/Toggle.jsx';
import Toast from './components/Toast.jsx';
import PageHeader from './components/PageHeader.jsx';

function EducationReview({ draft, certificate }) {
  const facts = [
    ['College', draft.college], ['University', draft.university],
    ['Degree', draft.degree], ['Branch', draft.branch],
    ['Dates', educationDateRange(draft) && `${educationDateRange(draft)}${draft.status === 'studying' && draft.completionDate ? ' (expected)' : ''}`],
    ['Academic progress', educationLabel(draft)], ['Description', draft.description],
    ['Portfolio visibility', draft.published ? 'Published when saved' : 'Unpublished'],
    ['Certificate visibility', draft.hasCertificate ? (draft.showCertificate ? 'Show in portfolio details' : 'Hidden from portfolio') : 'No certificate selected']
  ];
  return <>
    <p className="field-hint">Check these details before saving. Public themes will use this information in their own layouts.</p>
    <dl className="education-detail-facts">{facts.filter(([, value]) => value).map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd className="education-review-value">{value}</dd></div>)}</dl>
    {draft.logo && <section><h3>College logo</h3><img className="education-review-logo" src={draft.logo} alt="College logo" /></section>}
    {certificate && <section><h3>Degree certificate</h3><img className="education-certificate" src={certificate} alt="Selected degree certificate" /></section>}
  </>;
}

function EducationEditor({ entry, onClose, onSave, busy, saveError }) {
  const form = useRef(null);
  const [draft, setDraft] = useState(() => ({ ...emptyEducation, ...entry }));
  const [media, setMedia] = useState({});
  const [processing, setProcessing] = useState({});
  const [errors, setErrors] = useState({});
  const [discarding, setDiscarding] = useState(false);
  const [previewing, setPreviewing] = useState(false);
  const [certificateImage, setCertificateImage] = useState('');
  const [certificateError, setCertificateError] = useState('');
  const [certificateLoading, setCertificateLoading] = useState(false);
  useEffect(() => {
    if (!entry?.id || !entry.hasCertificate) return;
    let active = true;
    setCertificateLoading(true);
    readPath(`educationMedia/${entry.id}/certificate`).then(result => {
      if (!active) return;
      if (result.error || !result.data) setCertificateError('Could not load the saved certificate. You can replace it or reopen the editor to retry.');
      else setCertificateImage(result.data);
      setCertificateLoading(false);
    });
    return () => { active = false; };
  }, [entry?.id, entry?.hasCertificate]);
  const [initial] = useState(() => JSON.stringify({ ...emptyEducation, ...entry }));
  useUnsavedWork(JSON.stringify(draft) !== initial || Object.keys(media).length > 0);
  function requestClose() {
    if (busy) return;
    if (JSON.stringify(draft) !== initial || Object.keys(media).length) setDiscarding(true);
    else onClose();
  }
  function change(field, value) { setDraft(current => ({ ...current, [field]: value })); }
  function submit(event) {
    event.preventDefault();
    if (Object.values(processing).some(Boolean)) return;
    const issues = validateEducation(draft);
    setErrors(issues);
    if (!Object.keys(issues).length) onSave(educationRecord(draft), media);
    else requestAnimationFrame(() => {
      const field = form.current?.querySelector('[aria-invalid="true"]');
      field?.focus();
      field?.scrollIntoView({ block: 'center' });
    });
  }
  return <Modal title={entry ? 'Edit education' : 'Add education'} className="education-editor"
    onClose={requestClose}>
    <form ref={form} onSubmit={submit} noValidate>
      <fieldset className="education-fields" disabled={busy}>
        <section className="education-form-section education-college-fields">
        <h3>College details</h3>
        {[['college', 'College name'], ['university', 'University'], ['degree', 'Degree'], ['branch', 'Branch or specialization']].map(([field, label]) =>
          <TextField key={field} label={label} value={draft[field]} error={errors[field]} required
            onChange={event => change(field, event.target.value)} />)}
        </section>
        <section className="education-form-section education-progress-fields">
        <h3>Academic progress</h3>
        <div className="form-field"><label htmlFor="education-status">Status</label>
          <select id="education-status" value={draft.status} onChange={event => change('status', event.target.value)}>
            <option value="studying">Currently studying</option><option value="completed">Completed</option>
          </select>
        </div>
        {draft.status === 'studying' && <TextField label="Semester (optional)" value={draft.semester}
          placeholder="8th Semester" onChange={event => change('semester', event.target.value)} />}
        <TextField label="Start date (optional)" value={draft.startDate} placeholder="YYYY or YYYY-MM"
          hint="For August 2023, enter 2023-08." error={errors.startDate} onChange={event => change('startDate', event.target.value)} />
        <TextField label="Completion date (optional)" value={draft.completionDate} placeholder="YYYY or YYYY-MM"
          hint={draft.status === 'studying' ? 'Use your planned completion date if known.' : 'Enter the date you completed the degree.'}
          error={errors.completionDate} onChange={event => change('completionDate', event.target.value)} />
        <div className="education-result-fields">
          <div className="form-field"><label htmlFor="education-result-type">Result type</label>
            <select id="education-result-type" value={draft.resultType} onChange={event => change('resultType', event.target.value)}>
              <option value="cgpa">CGPA</option><option value="percentage">Percentage</option>
            </select>
          </div>
          <TextField label="Result (optional)" type="number" min="0" step="any" value={draft.result}
            error={errors.result} onChange={event => change('result', event.target.value)} />
        </div>
        <TextArea label="Description (optional)" value={draft.description}
          onChange={event => change('description', event.target.value)} hint="Add relevant coursework or achievements." />
        </section>
        <section className="education-form-section">
        <h3>Images</h3>
        <ImagePicker label="College logo (optional)" kind="logo" initialImage={draft.logo}
          onBusyChange={busy => setProcessing(current => ({ ...current, logo: busy }))}
          onChange={image => {
            change('logo', image?.thumbnail || '');
            setMedia(current => ({ ...current, logo: image?.preview || null }));
          }} />
        <div className="education-certificate-field">
          <h4>Degree certificate</h4>
          <p>Upload your degree certificate image whenever you have it. Choose whether to show it in portfolio details.</p>
          {certificateLoading && <p role="status">Loading saved certificate…</p>}
          {certificateError && <p role="alert" className="field-error">{certificateError}</p>}
          {!certificateLoading && <ImagePicker label="Degree certificate image (optional)" kind="photo" initialImage={certificateImage}
            onBusyChange={busy => setProcessing(current => ({ ...current, certificate: busy }))}
            onChange={image => {
              setCertificateError('');
              change('hasCertificate', Boolean(image));
              if (!image) change('showCertificate', false);
              setMedia(current => ({ ...current, certificate: image?.preview || null }));
            }} />}
          {draft.hasCertificate && <Toggle id="show-degree-image" label="Show degree image in portfolio" checked={draft.showCertificate}
            onChange={event => change('showCertificate', event.target.checked)} />}
        </div>
        </section>
        <section className="education-form-section">
        <h3>Portfolio visibility</h3>
        <Toggle id="publish-education" label="Publish to portfolio" checked={draft.published}
          onChange={event => change('published', event.target.checked)} />
        </section>
        {saveError && <p role="alert" className="field-error">{saveError} Your changes are still here. Please try again.</p>}
        <button type="button" className="secondary-action education-preview-button" onClick={() => setPreviewing(true)}>Review information</button>
        <div className="button-row education-editor-actions"><button type="submit" disabled={Object.values(processing).some(Boolean)}>{busy ? 'Saving…' : 'Save education'}</button>
          <button type="button" className="secondary-action" onClick={requestClose}>Cancel</button></div>
      </fieldset>
    </form>
    {previewing && <Modal title="Review education information" className="education-preview" onClose={() => setPreviewing(false)}>
      <EducationReview draft={draft} certificate={'certificate' in media ? media.certificate : certificateImage} />
    </Modal>}
    {discarding && <Modal title="Discard changes?" onClose={() => setDiscarding(false)}>
      <p>Your unsaved education changes will be lost.</p>
      <div className="button-row">
        <button type="button" className="secondary-action" onClick={() => setDiscarding(false)}>Keep editing</button>
        <button type="button" className="danger-button" onClick={onClose}>Discard changes</button>
      </div>
    </Modal>}
  </Modal>;
}

export default function EducationPage() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [saveError, setSaveError] = useState('');
  async function load() {
    setLoading(true);
    const result = await readPath('education');
    if (result.error) setError(result.error);
    else {
      setError('');
      setEntries(Object.entries(result.data || {}).map(([id, entry]) => ({ ...entry, id }))
        .sort((a, b) => (a.order || 0) - (b.order || 0)));
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  async function savePaths(paths, success, onSuccess) {
    if (busy) return;
    setSaveError('');
    setBusy(true);
    const result = await writePaths(paths);
    if (result.error) { setSaveError(result.error); setToast({ type: 'error', message: result.error }); }
    else { onSuccess(); setToast({ type: 'success', message: success }); }
    setBusy(false);
  }
  function save(entry, media) {
    const id = editor.id || createId();
    const order = editor.id ? editor.order : Math.max(-1, ...entries.map(item => item.order || 0)) + 1;
    const record = { ...entry, order, updatedAt: Date.now() };
    const paths = { [`education/${id}`]: record };
    for (const [field, value] of Object.entries(media)) paths[`educationMedia/${id}/${field}`] = value;
    savePaths(paths, 'Education saved.', () => {
      setEntries(current => [...current.filter(item => item.id !== id), { ...record, id }].sort((a, b) => a.order - b.order));
      setEditor(null);
    });
  }
  function publish(entry) {
    const published = !entry.published;
    savePaths({ [`education/${entry.id}/published`]: published }, published ? 'Education published.' : 'Education unpublished.',
      () => setEntries(current => current.map(item => item.id === entry.id ? { ...item, published } : item)));
  }
  function move(index, direction) {
    const target = index + direction;
    if (target < 0 || target >= entries.length) return;
    const next = [...entries];
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, order) => ({ ...item, order }));
    savePaths(Object.fromEntries(ordered.map(item => [`education/${item.id}/order`, item.order])),
      'Education order saved.', () => setEntries(ordered));
  }
  function remove() {
    savePaths({ [`education/${deleting.id}`]: null, [`educationMedia/${deleting.id}`]: null },
      'Education deleted.', () => {
        setEntries(current => current.filter(item => item.id !== deleting.id));
        setDeleting(null);
      });
  }
  return <section className="education-page">
    <PageHeader title="Education" subtitle="Manage your academic background."
      actions={<button type="button" disabled={loading || Boolean(error)} onClick={() => setEditor({})}>Add education</button>} />
    {loading ? <p role="status">Loading education…</p> : error ? <div role="alert"><p>{error}</p>
      <button type="button" onClick={load}>Try again</button></div> : !entries.length ? <p>No education entries yet.</p> :
      <div className="education-list">{entries.map((entry, index) => <div className="education-admin-entry" key={entry.id}>
        <EducationCard entry={entry} admin />
        <small className={`education-status ${entry.published ? 'published' : ''}`}>{entry.published ? 'Published' : 'Unpublished'}</small>
        <div className="button-row education-entry-actions">
          <button type="button" disabled={busy} onClick={() => setEditor(entry)}>Edit</button>
          <button type="button" className="secondary-action" disabled={busy} onClick={() => publish(entry)}>{entry.published ? 'Unpublish' : 'Publish'}</button>
          <div className="education-order-actions">
            <button type="button" className="secondary-action icon-only-button" aria-label={`Move ${entry.college} up`} title="Move up" disabled={busy || index === 0} onClick={() => move(index, -1)}><ArrowUp aria-hidden="true" /></button>
            <button type="button" className="secondary-action icon-only-button" aria-label={`Move ${entry.college} down`} title="Move down" disabled={busy || index === entries.length - 1} onClick={() => move(index, 1)}><ArrowDown aria-hidden="true" /></button>
          </div>
          <button type="button" className="danger-button" disabled={busy} onClick={() => setDeleting(entry)}>Delete</button>
        </div>
      </div>)}</div>}
    {editor && <EducationEditor key={editor.id || 'new'} entry={editor.id ? editor : null}
      onClose={() => { setEditor(null); setSaveError(''); }} onSave={save} busy={busy} saveError={saveError} />}
    {deleting && <ConfirmDialog title="Delete education?" description={`Delete ${deleting.college}? This cannot be undone.`}
      busy={busy} onCancel={() => setDeleting(null)} onConfirm={remove} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}

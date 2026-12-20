// Manages separate PDF and link resume sources and their active public selection.
import { useEffect, useRef, useState } from 'react';
import { useUnsavedWork } from '../shared/useUnsavedWork.js';
import { readPath, removePath, writePath } from '../shared/db.js';
import TextField from './components/TextField.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import { Button, Chip, Icon } from './dashboard/primitives.jsx';
import { driveDownloadUrl, httpsUrl } from '../shared/linkUrls.js';
import { resumeDraftDirty } from './formValues.js';

function cleanDownloadName(value) {
  const base = String(value || '').replace(/\.pdf$/i, '').trim().replace(/\s+/g, '-').replace(/[^a-zA-Z0-9-]/g, '').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return `${base || 'Resume'}.pdf`;
}
function defaultDownloadName(profileName) { return cleanDownloadName(`${profileName || 'My-Profile'}-Resume`); }

function pdfBlob(dataUrl) {
  const [header, body] = dataUrl.split(',', 2);
  const bytes = header.includes(';base64') ? Uint8Array.from(atob(body), character => character.charCodeAt(0)) : new TextEncoder().encode(decodeURIComponent(body));
  return new Blob([bytes], { type: 'application/pdf' });
}
export default function ResumeSection({ profileName, onToast, onResumeChange, onDirtyChange }) {
  const [resume, setResume] = useState(null);
  const [pdfData, setPdfData] = useState('');
  const [mode, setMode] = useState('upload');
  const [link, setLink] = useState('');
  const [downloadName, setDownloadName] = useState(defaultDownloadName(profileName));
  const [busy, setBusy] = useState(false);
  const [pendingPdf, setPendingPdf] = useState(null);
  const [removeSource, setRemoveSource] = useState(null);
  const pdfInput = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const dirty = resumeDraftDirty({ pendingPdf, mode, link, downloadName, saved: resume,
    defaultName: defaultDownloadName(profileName), cleanName: cleanDownloadName });
  const canSave = dirty && (mode === 'link'
    ? Boolean(httpsUrl(link)) && link.trim() !== (resume?.link || '').trim()
    : Boolean(pendingPdf || (pdfData && downloadName !== cleanDownloadName(resume?.downloadName || defaultDownloadName(profileName)))));
  useUnsavedWork(dirty);
  useEffect(() => { onDirtyChange?.(dirty, busy); }, [dirty, busy, onDirtyChange]);
  function discard() {
    setMode(resume?.mode || 'upload'); setLink(resume?.link || ''); setPendingPdf(null);
    setDownloadName(cleanDownloadName(resume?.downloadName || defaultDownloadName(profileName)));
  }
  useEffect(() => {
    Promise.all([readPath('profile/resume'), readPath('media/resume')]).then(([meta, data]) => {
      if (meta.error) onToast('error', meta.error);
      else if (meta.data) { setResume(meta.data); setMode(meta.data.mode || 'upload'); setLink(meta.data.link || ''); setDownloadName(cleanDownloadName(meta.data.downloadName || defaultDownloadName(profileName))); onResumeChange(meta.data); }
      if (data.error) onToast('error', data.error); else setPdfData(data.data || '');
    });
  }, [onToast, onResumeChange]);
  async function pickPdf(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { onToast('error', 'PDF is over 2 MB. Compress it and try again.'); return; }
    let signature;
    try { signature = String.fromCharCode(...new Uint8Array(await file.slice(0, 5).arrayBuffer())); }
    catch { onToast('error', 'Could not read this PDF file.'); return; }
    if (file.type !== 'application/pdf' || signature !== '%PDF-') { onToast('error', 'Choose a valid PDF: its type must be application/pdf and its content must start with %PDF-.'); return; }
    const reader = new FileReader();
    reader.onload = () => setPendingPdf({ data: reader.result, fileName: file.name, size: file.size });
    reader.onerror = () => onToast('error', 'Could not read this PDF file.');
    reader.readAsDataURL(file);
  }
  async function saveResume() {
    setBusy(true);
    const updatedAt = Date.now();
    let nextData = pdfData;
    if (mode === 'link' && !httpsUrl(link)) { onToast('error', 'Resume link must start with https://.'); setBusy(false); return; }
    if (mode === 'upload' && pendingPdf) {
      const savedPdf = await writePath('media/resume', pendingPdf.data);
      if (savedPdf.error) { onToast('error', savedPdf.error); setBusy(false); return; }
      nextData = pendingPdf.data;
    }
    if (mode === 'upload' && !nextData) { onToast('error', 'Choose a PDF file before saving.'); setBusy(false); return; }
    const meta = {
      ...(resume || {}),
      mode,
      link: mode === 'link' ? link.trim() : (resume?.link || ''),
      fileName: pendingPdf && mode === 'upload' ? pendingPdf.fileName : (resume?.fileName || ''),
      size: pendingPdf && mode === 'upload' ? pendingPdf.size : (resume?.size || 0),
      downloadName: cleanDownloadName(downloadName),
      ...(mode === 'link' ? { directDownloadUrl: driveDownloadUrl(link) } : {}),
      updatedAt,
      ...(mode === 'upload' ? { pdfUpdatedAt: updatedAt } : { linkUpdatedAt: updatedAt })
    };
    const result = await writePath('profile/resume', meta);
    if (result.error) onToast('error', result.error);
    else {
      const nameResult = await writePath('profile/resume/downloadName', meta.downloadName);
      if (nameResult.error) onToast('error', nameResult.error);
      else { setResume(meta); setDownloadName(meta.downloadName); setPdfData(nextData); setLink(meta.link); setPendingPdf(null); onResumeChange(meta); onToast('success', 'Saved'); }
    }
    setBusy(false);
  }
  async function makeActive(source) {
    const meta = { ...resume, mode: source, updatedAt: Date.now() };
    const result = await writePath('profile/resume', meta);
    if (result.error) onToast('error', result.error);
    else { setResume(meta); setMode(source); onResumeChange(meta); onToast('success', `${source === 'upload' ? 'PDF' : 'Link'} is now active on the public site.`); }
  }
  function previewPdf() {
    if (!pdfData) return;
    const url = URL.createObjectURL(pdfBlob(pdfData));
    window.open(url, '_blank', 'noopener,noreferrer');
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  function previewLink() { if (resume?.link) window.open(resume.link, '_blank', 'noopener,noreferrer'); }
  function downloadPdf() {
    if (!pdfData) return;
    const url = URL.createObjectURL(pdfBlob(pdfData));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = cleanDownloadName(resume?.downloadName || downloadName);
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  async function confirmRemove() {
    setBusy(true);
    if (removeSource === 'upload') {
      const result = await removePath('media/resume');
      if (result.error) { onToast('error', result.error); setBusy(false); setRemoveSource(null); return; }
      setPdfData(''); setPendingPdf(null);
      const meta = { ...resume, mode: resume?.mode === 'upload' ? (resume?.link ? 'link' : '') : resume?.mode, fileName: '', size: 0, pdfUpdatedAt: 0, updatedAt: Date.now() };
      const saved = await writePath('profile/resume', meta);
      if (saved.error) onToast('error', saved.error);
      else { setResume(meta); onResumeChange(meta); onToast('success', 'Saved PDF removed.'); }
    } else {
      const meta = { ...resume, mode: resume?.mode === 'link' ? (pdfData ? 'upload' : '') : resume?.mode, link: '', directDownloadUrl: '', linkUpdatedAt: 0, updatedAt: Date.now() };
      const saved = await writePath('profile/resume', meta);
      if (saved.error) onToast('error', saved.error);
      else { setResume(meta); setLink(''); onResumeChange(meta); onToast('success', 'Saved resume link removed.'); }
    }
    setRemoveSource(null); setBusy(false);
  }
  const pdfExists = Boolean(pdfData && resume?.fileName);
  const linkExists = Boolean(resume?.link);
  const fileName = pendingPdf?.fileName || resume?.fileName || '';
  const fileSize = pendingPdf?.size || resume?.size || 0;
  const updatedPdf = resume?.pdfUpdatedAt || resume?.updatedAt;
  function previewActive() { if (resume?.mode === 'link') previewLink(); else if (pdfExists) previewPdf(); }
  const activeSource = resume?.mode === 'link' && linkExists ? 'Link' : resume?.mode === 'upload' && pdfExists ? 'PDF' : '';
  return <section className="resume-section">
    <div className="about-resume-options" role="group" aria-label="Resume source to edit">
      {[['link', 'Link', 'Use a hosted resume link.', 'link'], ['upload', 'Upload PDF', 'Upload a PDF file.', 'file-text']].map(([value, label, help, icon]) =>
        <button key={value} type="button" className={`about-resume-option ${mode === value ? 'is-selected' : ''}`}
          aria-pressed={mode === value} onClick={() => setMode(value)}>
          <Icon name={icon} /><span><strong>{label}</strong><small>{help}</small></span>
          {mode === value && <Icon name="check" />}
        </button>)}
    </div>
    {mode === 'upload' ? <>
      <TextField label="Download file name" value={downloadName} onChange={event => setDownloadName(event.target.value)} hint={`Default: ${defaultDownloadName(profileName)}`} />
      <div>
        <button type="button" className={`about-drop-zone ${dragOver ? 'is-dragging' : ''}`} onClick={() => pdfInput.current?.click()}
          onDragOver={event => { event.preventDefault(); setDragOver(true); }} onDragLeave={() => setDragOver(false)}
          onDrop={event => { event.preventDefault(); setDragOver(false); void pickPdf(event.dataTransfer.files[0]); }}>
          <Icon name="upload" />Choose PDF or drop it here · max 2 MB
        </button>
        <input ref={pdfInput} type="file" accept="application/pdf" hidden onChange={event => {
          const file = event.target.files?.[0]; event.target.value = ''; void pickPdf(file);
        }} />
        {fileName && <p>{fileName} · {(fileSize / 1024).toFixed(0)} KB{!pendingPdf && updatedPdf ? ` · Updated ${new Date(updatedPdf).toLocaleDateString()}` : ' · Not saved'}</p>}
      </div>
    </> : <>
      <TextField label="Resume URL" value={link} onChange={event => setLink(event.target.value)} hint="Link must start with https://." />
      <p className="field-hint">Google Drive links must be shared as 'Anyone with the link'.</p>
    </>}
    <div className="about-footer">
      <span className="about-dirty" aria-live="polite">{dirty ? 'Unsaved changes' : ''}</span>
      <Button variant="primary" onClick={saveResume} disabled={busy || !canSave}>{busy ? 'Saving…' : 'Save resume'}</Button>
    </div>
    <div className="resume-cards">
      <article className="resume-card">
        <div className="resume-card-text">
          <h3>Current resume <Chip tone={activeSource ? 'success' : 'neutral'}>{activeSource || 'None'}</Chip></h3>
          <p className="resume-link-url" title={activeSource === 'Link' ? resume?.link : resume?.fileName}>
            {activeSource === 'Link' ? resume.link : activeSource === 'PDF' ? (resume.fileName || 'Uploaded PDF') : 'No active resume'}
          </p>
        </div>
        {activeSource && <div className="resume-card-actions">
          <Button onClick={previewActive}>Preview</Button>
          {activeSource === 'PDF' && <Button variant="ghost" onClick={downloadPdf}>Download</Button>}
          <Button variant="ghost" className="about-danger" onClick={() => setRemoveSource(activeSource === 'PDF' ? 'upload' : 'link')}>Remove</Button>
        </div>}
      </article>
      {((pdfExists && activeSource !== 'PDF') || (linkExists && activeSource !== 'Link')) && <details>
        <summary>Other saved resume sources</summary>
        {pdfExists && activeSource !== 'PDF' && <div className="resume-card">
          <span>PDF � {resume.fileName}</span>
          <div className="resume-card-actions">
            <Button onClick={previewPdf}>Preview</Button>
            <Button variant="ghost" onClick={downloadPdf}>Download</Button>
            <Button variant="ghost" disabled={busy} onClick={() => makeActive('upload')}>Make active</Button>
            <Button variant="ghost" className="about-danger" onClick={() => setRemoveSource('upload')}>Remove</Button>
          </div>
        </div>}
        {linkExists && activeSource !== 'Link' && <div className="resume-card">
          <span>Link</span>
          <div className="resume-card-actions">
            <Button onClick={previewLink}>Preview</Button>
            <Button variant="ghost" disabled={busy} onClick={() => makeActive('link')}>Make active</Button>
            <Button variant="ghost" className="about-danger" onClick={() => setRemoveSource('link')}>Remove</Button>
          </div>
        </div>}
      </details>}
    </div>
    {removeSource && <ConfirmDialog className="about-confirm" title={removeSource === 'upload' ? 'Remove saved PDF?' : 'Remove saved resume link?'} onCancel={() => setRemoveSource(null)} onConfirm={confirmRemove} />}
  </section>;
}

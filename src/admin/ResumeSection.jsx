// Manages separate PDF and link resume sources and their active public selection.
import { useEffect, useState } from 'react';
import { useUnsavedWork } from '../shared/useUnsavedWork.js';
import { readPath, removePath, writePath } from '../shared/db.js';
import TextField from './components/TextField.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import FileChooser from './components/FileChooser.jsx';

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
export default function ResumeSection({ profileName, onToast, onResumeChange }) {
  const [resume, setResume] = useState(null);
  const [pdfData, setPdfData] = useState('');
  const [mode, setMode] = useState('upload');
  const [link, setLink] = useState('');
  const [downloadName, setDownloadName] = useState(defaultDownloadName(profileName));
  const [busy, setBusy] = useState(false);
  const [pendingPdf, setPendingPdf] = useState(null);
  const [removeSource, setRemoveSource] = useState(null);
  useUnsavedWork(Boolean(pendingPdf) || mode !== (resume?.mode || 'upload') || link !== (resume?.link || '') ||
    downloadName !== cleanDownloadName(resume?.downloadName || defaultDownloadName(profileName)));
  useEffect(() => {
    Promise.all([readPath('profile/resume'), readPath('media/resume')]).then(([meta, data]) => {
      if (meta.error) onToast('error', meta.error);
      else if (meta.data) { setResume(meta.data); setMode(meta.data.mode || 'upload'); setLink(meta.data.link || ''); setDownloadName(cleanDownloadName(meta.data.downloadName || defaultDownloadName(profileName))); onResumeChange(meta.data); }
      if (data.error) onToast('error', data.error); else setPdfData(data.data || '');
    });
  }, [onToast, onResumeChange]);
  async function pickPdf(event) {
    const file = event.target.files?.[0]; event.target.value = '';
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { onToast('error', 'PDF is over 2 MB. Compress it and try again.'); return; }
    const signature = String.fromCharCode(...new Uint8Array(await file.slice(0, 5).arrayBuffer()));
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
    if (mode === 'link' && !/^https:\/\//i.test(link.trim())) { onToast('error', 'Resume link must start with https://.'); setBusy(false); return; }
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
      updatedAt,
      ...(mode === 'upload' ? { pdfUpdatedAt: updatedAt } : { linkUpdatedAt: updatedAt })
    };
    const result = await writePath('profile/resume', meta);
    if (result.error) onToast('error', result.error);
    else {
      const nameResult = await writePath('profile/resume/downloadName', meta.downloadName);
      if (nameResult.error) onToast('error', nameResult.error);
      else { setResume(meta); setDownloadName(meta.downloadName); setPdfData(nextData); setLink(meta.link); setPendingPdf(null); onResumeChange(meta); onToast('success', `${mode === 'upload' ? 'PDF' : 'Resume link'} saved and set active.`); }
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
      const meta = { ...resume, mode: resume?.mode === 'link' ? (pdfData ? 'upload' : '') : resume?.mode, link: '', linkUpdatedAt: 0, updatedAt: Date.now() };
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
  return <section className="resume-section"><h2>Resume</h2>
    <fieldset className="resume-mode"><legend>Choose source to edit</legend><label><input type="radio" name="resume-mode" checked={mode === 'upload'} onChange={() => setMode('upload')} /> Upload a PDF</label><label><input type="radio" name="resume-mode" checked={mode === 'link'} onChange={() => setMode('link')} /> Use a link</label></fieldset>
    <TextField label="Download file name" value={downloadName} onChange={event => setDownloadName(event.target.value)} hint={`Default: ${defaultDownloadName(profileName)}`} />
    {mode === 'upload' ? <div className="form-field"><span className="field-label">PDF file (max 2 MB)</span><FileChooser label="Choose PDF" fileName={fileName} size={fileSize} saved={!pendingPdf && pdfExists} onChange={pickPdf} /></div> : <TextField label="Resume URL" value={link} onChange={event => setLink(event.target.value)} hint="Link must start with https://." />}
    <button type="button" onClick={saveResume} disabled={busy}>{busy ? 'Saving…' : 'Save resume'}</button>
    <div className="resume-cards">
      <article className="resume-card"><div className="resume-card-text"><h3>PDF {resume?.mode === 'upload' && pdfExists && <span className="active-resume-badge">Active on the public site</span>}</h3><p className="resume-filename" title={resume?.fileName || ''}>{resume?.fileName || 'No PDF saved'}{pdfExists && <> · {(resume.size / 1024).toFixed(0)} KB · Updated {new Date(updatedPdf).toLocaleDateString()}</>}</p></div><div className="resume-card-actions">{pdfExists && <button type="button" className="secondary-action" onClick={previewPdf}>Preview</button>}{pdfExists && <button type="button" className="secondary-action" onClick={downloadPdf}>Download</button>}{pdfExists && resume?.mode !== 'upload' && <button type="button" className="secondary-action" onClick={() => makeActive('upload')} disabled={busy}>Make active</button>}{pdfExists && <button type="button" className="danger-button" onClick={() => setRemoveSource('upload')}>Remove</button>}</div></article>
      <article className="resume-card"><div className="resume-card-text"><h3>Link {resume?.mode === 'link' && linkExists && <span className="active-resume-badge">Active on the public site</span>}</h3><p className="resume-link-url" title={resume?.link || ''}>{resume?.link || 'No resume link saved'}</p></div><div className="resume-card-actions">{linkExists && <button type="button" className="secondary-action" onClick={previewLink}>Preview</button>}{linkExists && resume?.mode !== 'link' && <button type="button" className="secondary-action" onClick={() => makeActive('link')} disabled={busy}>Make active</button>}{linkExists && <button type="button" className="danger-button" onClick={() => setRemoveSource('link')}>Remove</button>}</div></article>
    </div>
    {removeSource && <ConfirmDialog title={removeSource === 'upload' ? 'Remove saved PDF?' : 'Remove saved resume link?'} onCancel={() => setRemoveSource(null)} onConfirm={confirmRemove} />}
  </section>;
}

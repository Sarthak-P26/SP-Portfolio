// Edits the public profile fields stored at /profile.
import { useCallback, useEffect, useRef, useState } from 'react';
import { pushItem, readPath, removePath, writePath, writePaths } from '../shared/db.js';
import { contactErrors, profileChanges } from './profileChanges.js';
import { useUnsavedWork } from '../shared/useUnsavedWork.js';
import useFormBack from '../shared/useFormBack.js';
import { nextOrder } from '../shared/nextOrder.js';
import TextField from './components/TextField.jsx';
import TextArea from './components/TextArea.jsx';
import Toggle from './components/Toggle.jsx';
import Toast from './components/Toast.jsx';
import ImagePicker from './components/ImagePicker.jsx';
import Modal from './components/Modal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import CustomIconPicker from './components/CustomIconPicker.jsx';
import PageHeader from './components/PageHeader.jsx';
import LinkIcon from './components/LinkIcon.jsx';
import ResumeSection from './ResumeSection.jsx';
import AboutTabs, { AboutSection } from './AboutSections.jsx';
import PortfolioPhotoSlot from './PortfolioPhotoSlot.jsx';
import { GrowingAbout } from './ProfileExtras.jsx';
import { detectedPlatform, linkUrlError, normalizedLinkUrl } from '../shared/linkUrls.js';
import { Button, EmptyState, Icon, Skeleton } from './dashboard/primitives.jsx';
import './aboutSections.css';

const emptyProfile = { name: '', headline: '', tagline: '', about: '', location: '', email: '', phone: '', openToWork: '', openToWorkEnabled: false, desiredRoles: [] };
const linkTypes = ['GitHub', 'LinkedIn', 'X (Twitter)', 'Instagram', 'YouTube', 'LeetCode', 'Kaggle', 'HackerRank', 'Medium', 'Telegram', 'WhatsApp', 'Email', 'Website', 'Resume', 'Other'];
function normalizeProfile(value) {
  return Object.fromEntries(Object.entries(emptyProfile).map(([field, fallback]) => [
    field, Array.isArray(fallback) ? (Array.isArray(value?.[field]) ? value[field].filter(item => typeof item === 'string') : []) : typeof value?.[field] === typeof fallback ? value[field] : fallback
  ]));
}

export default function AboutPage() {
  const formBack = useFormBack();
  const [profile, setProfile] = useState(emptyProfile);
  const [savedProfile, setSavedProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [photoThumb, setPhotoThumb] = useState('');
  const [photoFull, setPhotoFull] = useState('');
  const [focus, setFocus] = useState({ x: 50, y: 50 });
  const [storage, setStorage] = useState({});
  const [heroEncoding, setHeroEncoding] = useState(null);
  const [photoState, setPhotoState] = useState({ saving: false, error: false });
  const [heroCutout, setHeroCutout] = useState('');
  const [links, setLinks] = useState([]);
  const [resumeMeta, setResumeMeta] = useState(null);
  const [resumeState, setResumeState] = useState({ dirty: false, saving: false });
  const onResumeDirty = useCallback((dirty, saving) => setResumeState({ dirty, saving }), []);
  const [linkModal, setLinkModal] = useState(null);
  const [linkDraft, setLinkDraft] = useState({ type: 'GitHub', label: '', url: '', published: true, order: 0 });
  const [linkError, setLinkError] = useState('');
  const [linkSaving, setLinkSaving] = useState(false);
  const [linkSaveError, setLinkSaveError] = useState(false);
  const [deleteLink, setDeleteLink] = useState(null);
  const dirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);
  const initialLink = useRef('');
  useUnsavedWork(dirty || Boolean(linkModal && JSON.stringify(linkDraft) !== initialLink.current));
  const closeToast = () => setToast(null);
  const showToast = useCallback((type, message) => setToast({ type, message }), []);

  useEffect(() => {
    let active = true;
    Promise.all([readPath('profile'), readPath('profile/photoThumb'), readPath('media/profilePhoto'), readPath('media/heroCutout'), readPath('links'), readPath('profile/resume')]).then(([result, photoResult, fullPhotoResult, heroResult, linksResult, resumeResult]) => {
      if (!active) return;
      if ([result, photoResult, fullPhotoResult, heroResult, linksResult, resumeResult].some(item => item.error)) {
        setLoadError(true); setLoading(false); return;
      }
      setLoadError(false);
      if (result.error) setToast({ type: 'error', message: result.error });
      if (photoResult.error) setToast({ type: 'error', message: photoResult.error });
      if (fullPhotoResult.error) setToast({ type: 'error', message: fullPhotoResult.error });
      if (heroResult.error) setToast({ type: 'error', message: heroResult.error });
      if (linksResult.error) setToast({ type: 'error', message: linksResult.error });
      if (resumeResult.error) setToast({ type: 'error', message: resumeResult.error });
      setFocus({ x: Number.isFinite(result.data?.focusX) ? result.data.focusX : 50,
        y: Number.isFinite(result.data?.focusY) ? result.data.focusY : 50 });
      setStorage({ profile: result.data?.photoStorage, hero: result.data?.heroStorage });
      setHeroEncoding(result.data?.heroEncoding || null);
      const loaded = normalizeProfile(result.data);
      setProfile(loaded);
      setSavedProfile(loaded);
      setPhotoThumb(photoResult.data || '');
      setPhotoFull(fullPhotoResult.data || '');
      setHeroCutout(heroResult.data || '');
      setLinks(Object.entries(linksResult.data || {}).map(([id, item]) => ({ ...item, id })).sort((a, b) => (a.order || 0) - (b.order || 0)));
      setResumeMeta(resumeResult.data || null);
      setLoading(false);
    });
    return () => { active = false; };
  }, [loadAttempt]);

  function update(field, value) { setProfile(current => ({ ...current, [field]: value })); }
  function profileErrors() {
    const nextErrors = contactErrors(profile);
    if (!profile.name.trim()) nextErrors.name = 'Name is required.';
    if (!profile.headline.trim()) nextErrors.headline = 'Headline is required.';
    if (profile.tagline.trim() && profile.tagline.trim().split(/\s+/).length > 40) nextErrors.tagline = 'Tagline must be 40 words or fewer.';
    return nextErrors;
  }
  function validateField(field) {
    const issue = profileErrors()[field];
    setErrors(current => ({ ...current, [field]: issue }));
  }
  function validate() {
    const issues = profileErrors();
    setErrors(issues);
    return Object.keys(issues).length === 0;
  }
  async function saveProfile(event) {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const changes = profileChanges(profile, savedProfile);
    const result = Object.keys(changes).length ? await writePaths(changes) : { error: null };
    if (result.error) setToast({ type: 'error', message: result.error });
    else { setSavedProfile(profile); setToast({ type: 'success', message: 'Saved' }); }
    setSaving(false);
  }

  async function savePhoto(image) {
    const result = await writePaths({ 'profile/photoThumb': image?.thumbnail || null, 'media/profilePhoto': image?.preview || null,
      'profile/photoStorage': image ? (image.original ? 'original' : image.downscaled ? 'downscaled' : 'processed') : null });
    const failed = result.error ? result : null;
    if (failed) setToast({ type: 'error', message: failed.error });
    else { setPhotoThumb(image?.thumbnail || ''); setPhotoFull(image?.preview || '');
      setStorage(current => ({ ...current, profile: image ? (image.original ? 'original' : image.downscaled ? 'downscaled' : 'processed') : null }));
      setToast({ type: 'success', message: image ? 'Profile photo saved.' : 'Profile photo removed.' }); }
    return !failed;
  }
  async function saveHeroCutout(image) {
    const result = await writePaths({ 'media/heroCutout': image?.preview || null, 'media/heroCutoutThumb': image?.thumbnail || null,
      'profile/heroStorage': image ? (image.original ? 'original' : image.downscaled ? 'downscaled' : 'processed') : null,
      'profile/heroEncoding': image?.heroEncoding || null });
    if (result.error) setToast({ type: 'error', message: result.error });
    else { setHeroCutout(image?.preview || '');
      setHeroEncoding(image?.heroEncoding || null);
      setStorage(current => ({ ...current, hero: image ? (image.original ? 'original' : image.downscaled ? 'downscaled' : 'processed') : null }));
      setToast({ type: 'success', message: image ? 'Hero cutout saved.' : 'Hero cutout removed.' }); }
    return !result.error;
  }
  async function saveImageWithStatus(save, image) {
    setPhotoState({ saving: true, error: false });
    try { const success = await save(image); setPhotoState({ saving: false, error: !success }); return success; }
    catch { setPhotoState({ saving: false, error: true }); setToast({ type: 'error', message: 'Could not save image.' }); return false; }
  }

  async function saveFocus(next) {
    const result = await writePaths({ 'profile/focusX': next.x, 'profile/focusY': next.y });
    if (result.error) { setToast({ type: 'error', message: result.error }); return false; }
    setFocus(next); return true;
  }

  function openLinkEditor(link = null) {
    const draft = link ? { ...link } : { type: 'GitHub', label: 'GitHub', url: '', published: true, order: nextOrder(links), iconData: '' };
    setLinkError('');
    setLinkSaveError(false);
    initialLink.current = JSON.stringify(draft);
    setLinkDraft(draft);
    setLinkModal(link || { isNew: true });
  }
  async function saveLink(event) {
    event.preventDefault();
    if (!linkDraft.label?.trim()) { setToast({ type: 'error', message: 'Enter a label for this link.' }); return; }
    if (linkDraft.type === 'Resume' && links.some(item => item.type === 'Resume' && item.id !== linkModal.id)) { setToast({ type: 'error', message: 'Only one Resume link is allowed.' }); return; }
    if (linkDraft.type === 'Other' && !linkDraft.label.trim()) { setToast({ type: 'error', message: 'Enter a label for this link type.' }); return; }
    if (linkDraft.type === 'Resume' && !resumeMeta) { setToast({ type: 'error', message: 'Add a resume above before creating a Resume link.' }); return; }
    const issue = linkUrlError(linkDraft.type, linkDraft.url);
    if (issue) { setLinkError(issue); return; }
    const value = { ...linkDraft, url: normalizedLinkUrl(linkDraft.type, linkDraft.url), order: Number(linkDraft.order) || 0 };
    if (linkDraft.type === 'Resume') { value.url = ''; if (!value.label.trim()) value.label = 'Resume'; }
    delete value.id;
    delete value.isNew;
    const iconData = value.iconData || '';
    delete value.iconData;
    setLinkSaving(true);
    setLinkSaveError(false);
    try {
    const result = linkModal.isNew ? await pushItem('links', value) : await writePath(`links/${linkModal.id}`, value);
    if (result.error) { setLinkSaveError(true); setToast({ type: 'error', message: result.error }); return; }
    const itemId = linkModal.isNew ? result.data : linkModal.id;
    const iconResult = iconData ? await writePath(`links/${itemId}/iconData`, iconData) : await removePath(`links/${itemId}/iconData`);
    if (iconResult.error) { setLinkSaveError(true); setToast({ type: 'error', message: iconResult.error }); return; }
    setLinks(current => {
      const savedLink = { ...value, iconData, id: itemId };
      const next = linkModal.isNew ? [...current, savedLink] : current.map(item => item.id === linkModal.id ? savedLink : item);
      return next.sort((a, b) => a.order - b.order);
    });
    setLinkModal(null);
    setToast({ type: 'success', message: 'Saved' });
    } catch {
      setLinkSaveError(true); setToast({ type: 'error', message: 'Could not save link.' });
    } finally { setLinkSaving(false); }
  }
  function changePlatform(type) {
    setLinkError('');
    setLinkDraft(current => ({ ...current, type,
      label: linkModal?.isNew && current.label === current.type ? type : current.label,
      ...(type === 'Resume' ? { url: '' } : {}) }));
  }
  function changeUrl(value, detect = false) {
    setLinkError('');
    const platform = detect ? detectedPlatform(value) : null;
    setLinkDraft(current => ({ ...current, url: value,
      ...(platform ? { type: platform, label: linkModal?.isNew && current.label === current.type ? platform : current.label } : {}) }));
  }
  async function toggleLink(link) {
    setLinkSaving(true); setLinkSaveError(false);
    try {
    const result = await writePath(`links/${link.id}/published`, !link.published);
    if (result.error) { setLinkSaveError(true); setToast({ type: 'error', message: result.error }); return; }
    setLinks(current => current.map(item => item.id === link.id ? { ...item, published: !item.published } : item));
    } finally { setLinkSaving(false); }
  }
  async function confirmDeleteLink() {
    setLinkSaving(true); setLinkSaveError(false);
    try {
    const result = await removePath(`links/${deleteLink.id}`);
    if (result.error) { setLinkSaveError(true); setToast({ type: 'error', message: result.error }); }
    else { setLinks(current => current.filter(item => item.id !== deleteLink.id)); setToast({ type: 'success', message: 'Link deleted.' }); }
    setDeleteLink(null);
    } finally { setLinkSaving(false); }
  }
  async function moveLink(index, direction) {
    const next = [...links];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    setLinkSaving(true); setLinkSaveError(false);
    try {
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, order) => ({ ...item, order }));
    const updates = await Promise.all(ordered.map(item => writePath(`links/${item.id}/order`, item.order)));
    const failed = updates.find(result => result.error);
    if (failed) { setLinkSaveError(true); setToast({ type: 'error', message: failed.error }); }
    else { setLinks(ordered); setToast({ type: 'success', message: 'Link order saved.' }); }
    } finally { setLinkSaving(false); }
  }

  if (loading) return <section className="about-workspace"><PageHeader title="About & Links" subtitle="This is what visitors see on your portfolio." /><Skeleton variant="block" label="Loading About and Links" /></section>;
  if (loadError) return <section className="about-workspace"><PageHeader title="About & Links" subtitle="This is what visitors see on your portfolio." /><EmptyState icon="alert" title="Could not load this page."
    hint="Check your connection and try again." action={<Button onClick={() => { setLoading(true); setLoadAttempt(value => value + 1); }}>Retry</Button>} /></section>;
  return <section className="profile-editor about-workspace">
    <PageHeader className="about-heading" title="About & Links" subtitle="This is what visitors see on your portfolio." />
    <AboutTabs>
    <AboutSection id="about-profile" title="Profile" help="Edit your public introduction." dirty={dirty} saving={saving} error={Object.values(errors).some(Boolean)}>
    <form noValidate onSubmit={saveProfile} {...formBack}>
    <h3>Basics</h3>
    <div className="about-field-grid"><TextField label="Name" value={profile.name} onChange={event => update('name', event.target.value)} required hint="Your name as it appears on your portfolio." onBlur={() => validateField('name')} error={errors.name} />
    <TextField label="Headline" value={profile.headline} onChange={event => update('headline', event.target.value)} required hint="For example: Software Developer." onBlur={() => validateField('headline')} error={errors.headline} /></div>
    <TextArea label="Tagline" rows={3} value={profile.tagline} onChange={event => update('tagline', event.target.value)} hint="Keep it to 40 words or fewer." wordLimit={40} onBlur={() => validateField('tagline')} error={errors.tagline} />
    <GrowingAbout value={profile.about} onChange={event => update('about', event.target.value)} />
    <h3>Contact</h3><p className="field-hint">Everything here is publicly readable.</p>
    <TextField label="Public email" type="email" value={profile.email} onChange={event => update('email', event.target.value)} hint="This email will be shown publicly." onBlur={() => validateField('email')} error={errors.email} />
    <div className="about-field-grid">
      <TextField label="Location" value={profile.location} onChange={event => update('location', event.target.value)} hint="City, region, or country." />
      <TextField label="Phone (optional)" type="tel" value={profile.phone} onBlur={() => validateField('phone')} error={errors.phone} onChange={event => update('phone', event.target.value)} hint="Leave blank to hide your phone number." />
    </div>
    <h3>Availability</h3>
    <div className="about-availability">
      <Toggle label="Show open to work" checked={profile.openToWorkEnabled} onChange={event => update('openToWorkEnabled', event.target.checked)} hint="Turn the open to work message on or off." />
      <div className={profile.openToWorkEnabled ? '' : 'is-dimmed'}><TextField label="Open to work text" value={profile.openToWork} onChange={event => update('openToWork', event.target.value)} hint="For example: Open to internships." /></div>
    </div>
    <div className="about-footer"><span className="about-dirty" aria-live="polite">{dirty ? 'Unsaved changes' : ''}</span>
      <Button variant="primary" type="submit" disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save'}</Button>
</div>
  </form></AboutSection>
  <AboutSection id="about-photos" title="Photos" help="Photo changes save immediately." saving={photoState.saving} error={photoState.error} immediate><section className="profile-photo-section about-photo-grid">
    <PortfolioPhotoSlot kind="profile" image={photoFull} thumbnail={photoThumb} storage={storage.profile} focus={focus} onFocus={saveFocus} onChange={image => saveImageWithStatus(savePhoto, image)} />
    <PortfolioPhotoSlot kind="hero" image={heroCutout} storage={storage.hero} encoding={heroEncoding} onChange={image => saveImageWithStatus(saveHeroCutout, image)} />
    </section></AboutSection>
  <AboutSection id="about-resume" title="Resume" help="Choose the resume visitors can open." dirty={resumeState.dirty} saving={resumeState.saving}>
    <ResumeSection profileName={profile.name} onToast={showToast} onResumeChange={setResumeMeta} onDirtyChange={onResumeDirty} />
    </AboutSection>
  <AboutSection id="about-links" title="Links" help="Manage the links visitors can open."
    action={<Button variant="primary" className="about-add-link" onClick={() => openLinkEditor()}>Add link</Button>}>
    {links.length === 0 ? <EmptyState icon="external-link" title="No links yet. Add GitHub and LinkedIn first." /> :
      <ul className="about-links-list">{links.map((link, index) => <li key={link.id} className="about-link-row">
        <span className="about-brand-icon"><LinkIcon link={link} /></span>
        <div className="about-link-copy"><strong>{link.label || link.type}</strong>
          <span title={link.url || ''}>{link.type === 'Resume' ? 'Resume' : link.url}</span></div>
        <div className="about-link-controls">
          <label className="about-published"><input type="checkbox" role="switch" checked={Boolean(link.published)}
            aria-label={`Publish ${link.label || link.type}`} onChange={() => void toggleLink(link)} /> Published</label>
          <div className="about-actions">
            <Button variant="secondary" className="about-arrow-button" disabled={index === 0} aria-label="Move up" title="Move up" onClick={() => void moveLink(index, -1)}><Icon name="up" /></Button>
            <Button variant="secondary" className="about-arrow-button" disabled={index === links.length - 1} aria-label="Move down" title="Move down" onClick={() => void moveLink(index, 1)}><Icon name="down" /></Button>
            <Button variant="secondary" onClick={() => openLinkEditor(link)}>Edit</Button>
          </div>
        </div>
      </li>)}</ul>}
  </AboutSection>
  </AboutTabs>
  {linkModal && <Modal className="about-link-editor" title={linkModal.isNew ? 'Add social link' : 'Edit social link'} onClose={() => { if (JSON.stringify(linkDraft) === initialLink.current || window.confirm('Discard link changes?')) setLinkModal(null); }}><form noValidate onSubmit={saveLink}>
    <div className="form-field"><label htmlFor="link-type">Platform</label><select id="link-type" value={linkDraft.type} onChange={event => changePlatform(event.target.value)}>{linkTypes.map(type => <option key={type} disabled={type === 'Resume' && links.some(item => item.type === 'Resume' && item.id !== linkModal.id)}>{type}</option>)}</select></div>
    <TextField label={linkDraft.type === 'Other' ? 'Your link label' : 'Label'} value={linkDraft.label} onChange={event => setLinkDraft(current => ({ ...current, label: event.target.value }))} required hint="Text shown to visitors." />
    <CustomIconPicker value={linkDraft.iconData || ''} onChange={iconData => setLinkDraft(current => ({ ...current, iconData }))} />
    {linkDraft.type === 'Resume' ? <p>The Resume link opens the resume saved above.</p> : <>
      <TextField label={linkDraft.type === 'Email' ? 'Email address' : 'URL'} value={linkDraft.url || ''}
        onChange={event => changeUrl(event.target.value)} onPaste={event => {
          const value = event.clipboardData.getData('text').trim();
          if (detectedPlatform(value)) { event.preventDefault(); changeUrl(value, true); }
        }} onBlur={() => setLinkError(linkUrlError(linkDraft.type, linkDraft.url || ''))}
        required error={linkError} hint={linkDraft.type === 'Email' ? 'An email address creates a mailto link.' : 'Use an https:// URL.'} />
    </>}
    <Toggle label="Published" checked={linkDraft.published} onChange={event => setLinkDraft(current => ({ ...current, published: event.target.checked }))} hint="Only published links are visible publicly." />
    <div className="button-row"><Button variant="primary" type="submit">Save link</Button><Button onClick={() => { if (JSON.stringify(linkDraft) === initialLink.current || window.confirm('Discard link changes?')) setLinkModal(null); }}>Cancel</Button></div>
    {!linkModal.isNew && <Button variant="ghost" className="about-danger" onClick={() => {
      const target = linkModal; setLinkModal(null); setDeleteLink(target);
    }}>Delete link</Button>}
  </form></Modal>}
  {deleteLink && <ConfirmDialog className="about-confirm" title="Are you sure?" onCancel={() => setDeleteLink(null)} onConfirm={confirmDeleteLink} />}
  <Toast type={toast?.type} message={toast?.message} onClose={closeToast} /></section>;
}

// Edits the public profile fields stored at /profile.
import { useCallback, useEffect, useRef, useState } from 'react';
import { pushItem, readPath, removePath, writePath, writePaths } from '../shared/db.js';
import { profileChanges } from './profileChanges.js';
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
import LinkIcon from './components/LinkIcon.jsx';
import ResumeSection from './ResumeSection.jsx';

const emptyProfile = { name: '', headline: '', tagline: '', about: '', location: '', email: '', phone: '', openToWork: '', openToWorkEnabled: false };
const linkTypes = ['GitHub', 'LinkedIn', 'X (Twitter)', 'Instagram', 'YouTube', 'LeetCode', 'Kaggle', 'HackerRank', 'Medium', 'Telegram', 'WhatsApp', 'Email', 'Website', 'Resume', 'Other'];
const linkMarks = { GitHub: 'GH', LinkedIn: 'in', 'X (Twitter)': '𝕏', Instagram: '◎', YouTube: '▶', LeetCode: 'LC', Kaggle: 'K', HackerRank: 'H', Medium: 'M', Telegram: '➤', WhatsApp: '☎', Email: '@', Website: '↗', Other: '↗' };
function inferLinkType(url) {
  let host = '';
  try { host = new URL(url).hostname.toLowerCase().replace(/^www\./, ''); } catch { return null; }
  if (host === 'github.com') return 'GitHub';
  if (host === 'linkedin.com') return 'LinkedIn';
  if (host === 'x.com' || host === 'twitter.com') return 'X (Twitter)';
  if (host === 'instagram.com') return 'Instagram';
  if (host === 'youtube.com' || host === 'youtu.be') return 'YouTube';
  if (host === 'leetcode.com') return 'LeetCode';
  if (host === 'kaggle.com') return 'Kaggle';
  if (host === 'hackerrank.com') return 'HackerRank';
  if (host === 'medium.com') return 'Medium';
  if (host === 't.me' || host === 'telegram.me') return 'Telegram';
  if (host === 'wa.me' || host === 'whatsapp.com') return 'WhatsApp';
  return null;
}
function normalizeProfile(value) {
  return Object.fromEntries(Object.entries(emptyProfile).map(([field, fallback]) => [
    field, typeof value?.[field] === typeof fallback ? value[field] : fallback
  ]));
}

export default function AboutPage() {
  const formBack = useFormBack();
  const [profile, setProfile] = useState(emptyProfile);
  const [savedProfile, setSavedProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const [photoThumb, setPhotoThumb] = useState('');
  const [photoFull, setPhotoFull] = useState('');
  const [heroCutout, setHeroCutout] = useState('');
  const [links, setLinks] = useState([]);
  const [resumeMeta, setResumeMeta] = useState(null);
  const [linkModal, setLinkModal] = useState(null);
  const [linkDraft, setLinkDraft] = useState({ type: 'GitHub', label: '', url: '', published: true, order: 0 });
  const [deleteLink, setDeleteLink] = useState(null);
  const previousHash = useRef(window.location.hash);
  const restoringHash = useRef(false);
  const dirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);
  const initialLink = useRef('');
  useUnsavedWork(dirty || Boolean(linkModal && JSON.stringify(linkDraft) !== initialLink.current));
  const closeToast = () => setToast(null);
  const showToast = useCallback((type, message) => setToast({ type, message }), []);

  useEffect(() => {
    let active = true;
    Promise.all([readPath('profile'), readPath('profile/photoThumb'), readPath('media/profilePhoto'), readPath('media/heroCutout'), readPath('links'), readPath('profile/resume')]).then(([result, photoResult, fullPhotoResult, heroResult, linksResult, resumeResult]) => {
      if (!active) return;
      if (result.error) setToast({ type: 'error', message: result.error });
      if (photoResult.error) setToast({ type: 'error', message: photoResult.error });
      if (fullPhotoResult.error) setToast({ type: 'error', message: fullPhotoResult.error });
      if (heroResult.error) setToast({ type: 'error', message: heroResult.error });
      if (linksResult.error) setToast({ type: 'error', message: linksResult.error });
      if (resumeResult.error) setToast({ type: 'error', message: resumeResult.error });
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
  }, []);

  useEffect(() => {
    function warnBeforeLeave(event) { if (dirty) { event.preventDefault(); event.returnValue = ''; } }
    function guardLinkClick(event) {
      const link = event.target.closest('a[href^="#/"]');
      if (dirty && link && !window.confirm('You have unsaved changes. Leave this page?')) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    function guardHashNavigation() {
      const nextHash = window.location.hash;
      if (restoringHash.current) { restoringHash.current = false; return; }
      if (dirty && !window.confirm('You have unsaved changes. Leave this page?')) {
        restoringHash.current = true;
        window.location.hash = previousHash.current;
      } else previousHash.current = nextHash;
    }
    window.addEventListener('beforeunload', warnBeforeLeave);
    document.addEventListener('click', guardLinkClick, true);
    window.addEventListener('hashchange', guardHashNavigation, true);
    return () => { window.removeEventListener('beforeunload', warnBeforeLeave); document.removeEventListener('click', guardLinkClick, true); window.removeEventListener('hashchange', guardHashNavigation, true); };
  }, [dirty]);

  function update(field, value) { setProfile(current => ({ ...current, [field]: value })); }
  function validate() {
    const nextErrors = {};
    if (!profile.name.trim()) nextErrors.name = 'Name is required.';
    if (!profile.headline.trim()) nextErrors.headline = 'Headline is required.';
    if (profile.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) nextErrors.email = 'Enter a valid email address.';
    if (profile.tagline.trim() && profile.tagline.trim().split(/\s+/).length > 40) nextErrors.tagline = 'Tagline must be 40 words or fewer.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }
  async function saveProfile(event) {
    event.preventDefault();
    if (!validate()) return;
    setSaving(true);
    const changes = profileChanges(profile, savedProfile);
    const result = Object.keys(changes).length ? await writePaths(changes) : { error: null };
    if (result.error) setToast({ type: 'error', message: result.error });
    else { setSavedProfile(profile); setToast({ type: 'success', message: 'Profile saved.' }); }
    setSaving(false);
  }

  async function savePhoto(image) {
    const result = image
      ? await Promise.all([writePath('profile/photoThumb', image.thumbnail), writePath('media/profilePhoto', image.preview)])
      : await Promise.all([removePath('profile/photoThumb'), removePath('media/profilePhoto')]);
    const failed = result.find(item => item.error);
    if (failed) setToast({ type: 'error', message: failed.error });
    else { setPhotoThumb(image?.thumbnail || ''); setPhotoFull(image?.preview || ''); setToast({ type: 'success', message: image ? 'Profile photo saved.' : 'Profile photo removed.' }); }
  }
  async function saveHeroCutout(image) {
    const result = image ? await writePath('media/heroCutout', image.preview) : await removePath('media/heroCutout');
    if (result.error) setToast({ type: 'error', message: result.error });
    else { setHeroCutout(image?.preview || ''); setToast({ type: 'success', message: image ? 'Hero cutout saved.' : 'Hero cutout removed.' }); }
  }
  function openLinkEditor(link = null) {
    const draft = link ? { ...link } : { type: 'GitHub', label: '', url: '', published: true, order: nextOrder(links), iconData: '' };
    initialLink.current = JSON.stringify(draft);
    setLinkDraft(draft);
    setLinkModal(link || { isNew: true });
  }
  async function saveLink(event) {
    event.preventDefault();
    if (linkDraft.type === 'Resume' && links.some(item => item.type === 'Resume' && item.id !== linkModal.id)) { setToast({ type: 'error', message: 'Only one Resume link is allowed.' }); return; }
    if (linkDraft.type === 'Other' && !linkDraft.label.trim()) { setToast({ type: 'error', message: 'Enter a label for this link type.' }); return; }
    if (linkDraft.type === 'Resume' && !resumeMeta) { setToast({ type: 'error', message: 'Add a resume above before creating a Resume link.' }); return; }
    const validUrl = linkDraft.type === 'Resume' || (linkDraft.type === 'Email' ? /^mailto:/i.test(linkDraft.url.trim()) : /^https:\/\//i.test(linkDraft.url.trim()));
    if (!validUrl) { setToast({ type: 'error', message: linkDraft.type === 'Email' ? 'Email links must start with mailto:.' : 'Link URLs must start with https://.' }); return; }
    const value = { ...linkDraft, order: Number(linkDraft.order) || 0 };
    if (linkDraft.type === 'Resume') { value.url = ''; if (!value.label.trim()) value.label = 'Resume'; }
    delete value.id;
    delete value.isNew;
    const iconData = value.iconData || '';
    delete value.iconData;
    const result = linkModal.isNew ? await pushItem('links', value) : await writePath(`links/${linkModal.id}`, value);
    if (result.error) { setToast({ type: 'error', message: result.error }); return; }
    const itemId = linkModal.isNew ? result.data : linkModal.id;
    const iconResult = iconData ? await writePath(`links/${itemId}/iconData`, iconData) : await removePath(`links/${itemId}/iconData`);
    if (iconResult.error) { setToast({ type: 'error', message: iconResult.error }); return; }
    setLinks(current => {
      const savedLink = { ...value, iconData, id: itemId };
      const next = linkModal.isNew ? [...current, savedLink] : current.map(item => item.id === linkModal.id ? savedLink : item);
      return next.sort((a, b) => a.order - b.order);
    });
    setLinkModal(null);
    setToast({ type: 'success', message: linkModal.isNew ? 'Link added.' : 'Link updated.' });
  }
  async function confirmDeleteLink() {
    const result = await removePath(`links/${deleteLink.id}`);
    if (result.error) setToast({ type: 'error', message: result.error });
    else { setLinks(current => current.filter(item => item.id !== deleteLink.id)); setToast({ type: 'success', message: 'Link deleted.' }); }
    setDeleteLink(null);
  }
  async function moveLink(index, direction) {
    const next = [...links];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    const ordered = next.map((item, order) => ({ ...item, order }));
    const updates = await Promise.all(ordered.map(item => writePath(`links/${item.id}/order`, item.order)));
    const failed = updates.find(result => result.error);
    if (failed) setToast({ type: 'error', message: failed.error });
    else { setLinks(ordered); setToast({ type: 'success', message: 'Link order saved.' }); }
  }

  if (loading) return <section><h1>About &amp; Links</h1><p role="status">Loading profile…</p></section>;
  return <section className="profile-editor"><h1>About &amp; Links</h1><form onSubmit={saveProfile} {...formBack}>
    <TextField label="Name" value={profile.name} onChange={event => update('name', event.target.value)} required hint="Your name as it appears on your portfolio." error={errors.name} />
    <TextField label="Headline" value={profile.headline} onChange={event => update('headline', event.target.value)} required hint="For example: Software Developer." error={errors.headline} />
    <TextArea label="Tagline" value={profile.tagline} onChange={event => update('tagline', event.target.value)} hint="Keep it to 40 words or fewer." wordLimit={40} error={errors.tagline} />
    <TextArea label="About paragraph" value={profile.about} onChange={event => update('about', event.target.value)} hint="Write a little about yourself." />
    <TextField label="Location" value={profile.location} onChange={event => update('location', event.target.value)} hint="City, region, or country." />
    <TextField label="Public email" type="email" value={profile.email} onChange={event => update('email', event.target.value)} hint="This email will be shown publicly." error={errors.email} />
    <TextField label="Phone (optional)" type="tel" value={profile.phone} onChange={event => update('phone', event.target.value)} hint="Leave blank to hide your phone number." />
    <TextField label="Open to work text" value={profile.openToWork} onChange={event => update('openToWork', event.target.value)} hint="For example: Open to internships." />
    <Toggle label="Show open to work" checked={profile.openToWorkEnabled} onChange={event => update('openToWorkEnabled', event.target.checked)} hint="Turn the open to work message on or off." />
    <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
  </form>
  <section className="profile-photo-section"><h2>Profile photo</h2><ImagePicker kind="photo" label="Profile photo" hint="The original image is preserved. A small preview is generated." initialImage={photoFull} initialThumbnail={photoThumb} onChange={savePhoto} /><ImagePicker kind="logo" label="Hero cutout (transparent background)" hint="Optional transparent hero image; saved separately." initialImage={heroCutout} maxWidth={Infinity} maxHeight={1400} showThumbnail={false} onChange={saveHeroCutout} /></section>
  <ResumeSection profileName={profile.name} onToast={showToast} onResumeChange={setResumeMeta} />
  <section className="social-links-section"><div className="section-heading"><h2>Social links</h2><button type="button" onClick={() => openLinkEditor()}>Add link</button></div>
    {links.length === 0 ? <p>No social links yet.</p> : <ul className="social-link-list">{links.map((link, index) => <li key={link.id}><span className="social-link-title"><LinkIcon link={link} /><strong>{link.type === 'Other' ? (link.label || 'Other link') : (link.label || link.type)}</strong> · {link.type} · {link.published ? 'Published' : 'Hidden'} · Order {link.order}</span><div className="button-row"><button type="button" className="secondary-action" disabled={index === 0} aria-label={`Move ${link.label} up`} onClick={() => moveLink(index, -1)}>↑</button><button type="button" className="secondary-action" disabled={index === links.length - 1} aria-label={`Move ${link.label} down`} onClick={() => moveLink(index, 1)}>↓</button><button type="button" className="secondary-action" onClick={() => openLinkEditor(link)}>Edit</button><button type="button" className="danger-button" onClick={() => setDeleteLink(link)}>Delete</button></div></li>)}</ul>}
  </section>
  {linkModal && <Modal title={linkModal.isNew ? 'Add social link' : 'Edit social link'} onClose={() => setLinkModal(null)}><form onSubmit={saveLink}>
    <div className="form-field"><label htmlFor="link-type">Type</label><select id="link-type" value={linkDraft.type} onChange={event => setLinkDraft(current => ({ ...current, type: event.target.value, ...(event.target.value === 'Resume' ? { label: 'Resume', url: '' } : {}) }))}>{linkTypes.map(type => <option key={type} disabled={type === 'Resume' && links.some(item => item.type === 'Resume' && item.id !== linkModal.id)}>{type}</option>)}</select></div>
    <TextField label={linkDraft.type === 'Other' ? 'Your link label' : 'Label'} value={linkDraft.label} onChange={event => setLinkDraft(current => ({ ...current, label: event.target.value }))} required hint="Text shown to visitors." />
    <CustomIconPicker value={linkDraft.iconData || ''} onChange={iconData => setLinkDraft(current => ({ ...current, iconData }))} />
    {linkDraft.type === 'Resume' ? <p>The Resume link opens the resume saved above.</p> : <TextField label="URL" value={linkDraft.url} onChange={event => setLinkDraft(current => ({ ...current, url: event.target.value, type: inferLinkType(event.target.value) || current.type }))} required hint={linkDraft.type === 'Email' ? 'Use mailto:address@example.com.' : 'Use an https:// URL.'} />}
    <Toggle label="Published" checked={linkDraft.published} onChange={event => setLinkDraft(current => ({ ...current, published: event.target.checked }))} hint="Only published links are visible publicly." />
    <TextField label="Order number" type="number" value={linkDraft.order} onChange={event => setLinkDraft(current => ({ ...current, order: event.target.value }))} hint="Smaller numbers appear first." />
    <div className="button-row"><button type="submit">Save link</button><button type="button" className="secondary-action" onClick={() => setLinkModal(null)}>Cancel</button></div>
  </form></Modal>}
  {deleteLink && <ConfirmDialog title="Are you sure?" onCancel={() => setDeleteLink(null)} onConfirm={confirmDeleteLink} />}
  <Toast type={toast?.type} message={toast?.message} onClose={closeToast} /></section>;
}

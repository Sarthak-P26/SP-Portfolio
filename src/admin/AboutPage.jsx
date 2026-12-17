// Edits the public profile fields stored at /profile.
import { useEffect, useRef, useState } from 'react';
import { readPath, writePath } from '../shared/db.js';
import TextField from './components/TextField.jsx';
import TextArea from './components/TextArea.jsx';
import Toggle from './components/Toggle.jsx';
import Toast from './components/Toast.jsx';

const emptyProfile = { name: '', headline: '', tagline: '', about: '', location: '', email: '', phone: '', openToWork: '', openToWorkEnabled: false };
function normalizeProfile(value) { return { ...emptyProfile, ...(value || {}) }; }

export default function AboutPage() {
  const [profile, setProfile] = useState(emptyProfile);
  const [savedProfile, setSavedProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState(null);
  const previousHash = useRef(window.location.hash);
  const restoringHash = useRef(false);
  const dirty = JSON.stringify(profile) !== JSON.stringify(savedProfile);
  const closeToast = () => setToast(null);

  useEffect(() => {
    let active = true;
    readPath('profile').then(result => {
      if (!active) return;
      if (result.error) setToast({ type: 'error', message: result.error });
      const loaded = normalizeProfile(result.data);
      setProfile(loaded);
      setSavedProfile(loaded);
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
    const result = await writePath('profile', profile);
    if (result.error) setToast({ type: 'error', message: result.error });
    else { setSavedProfile(profile); setToast({ type: 'success', message: 'Profile saved.' }); }
    setSaving(false);
  }

  if (loading) return <section><h1>About &amp; Links</h1><p role="status">Loading profile…</p></section>;
  return <section className="profile-editor"><h1>About &amp; Links</h1><form onSubmit={saveProfile}>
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
  </form><Toast type={toast?.type} message={toast?.message} onClose={closeToast} /></section>;
}

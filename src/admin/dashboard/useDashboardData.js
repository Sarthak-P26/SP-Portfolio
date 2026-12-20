import { useEffect, useState } from 'react';
import { auth } from '../../shared/firebase.js';
import { firebaseConfig } from '../../shared/firebase-config.js';
import { readPath, subscribePath } from '../../shared/db.js';
import { READINESS_TARGETS, resumeIsSet, summarizeProjects } from './readiness.js';
import { subscribeVisitorStats } from './visitorSubscription.js';

const loading = { status: 'loading' };
const ready = data => ({ status: 'ready', data });
const failed = { status: 'error' };

// Shallow reads return keys without downloading image values.
async function shallowKeys(path) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error('Not signed in');
  const url = new URL(`${firebaseConfig.databaseURL}/${path}.json`);
  url.searchParams.set('shallow', 'true');
  url.searchParams.set('auth', token);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error('Count unavailable');
    const value = await response.json();
    return value && typeof value === 'object' ? Object.keys(value) : [];
  } finally { clearTimeout(timeout); }
}

async function readValue(path) {
  const result = await readPath(path);
  if (result.error) throw new Error('Read unavailable');
  return result.data;
}

async function publishedCount(path, ids) {
  const flags = await Promise.all(ids.map(id => readValue(`${path}/${id}/published`)));
  return flags.filter(flag => flag === true).length;
}

async function socialLinkCount() {
  const ids = await shallowKeys('links');
  const links = await Promise.all(ids.map(async id => {
    const [published, type] = await Promise.all([readValue(`links/${id}/published`), readValue(`links/${id}/type`)]);
    return published === true && Boolean(type) && type !== 'Resume';
  }));
  return links.filter(Boolean).length;
}

export default function useDashboardData(active, setProjectCount, setCertificateCount, retrySharedInbox) {
  const [projects, setProjects] = useState(loading);
  const [certificates, setCertificates] = useState(loading);
  const [inbox, setInbox] = useState(loading);
  const [profile, setProfile] = useState(loading);
  const [skills, setSkills] = useState(loading);
  const [education, setEducation] = useState(loading);
  const [visitors, setVisitors] = useState(loading);
  const [profileFields, setProfileFields] = useState(loading);
  const [resume, setResume] = useState(loading);
  const [links, setLinks] = useState(loading);
  const [publishedSkills, setPublishedSkills] = useState(loading);
  const [publishedEducation, setPublishedEducation] = useState(loading);
  const [publishedCertificates, setPublishedCertificates] = useState(loading);
  const [visitorAttempt, setVisitorAttempt] = useState(0);

  // These two reads also supply the sidebar. Dashboard widgets share their summaries.
  async function loadProjects() {
    setProjects(loading);
    try {
      const summary = summarizeProjects(Object.values(await readValue('projects') || {}));
      setProjects(ready(summary));
      setProjectCount(summary.total);
    } catch { setProjects(failed); }
  }
  async function loadCertificates() {
    setCertificates(loading); setPublishedCertificates(loading);
    try {
      const records = Object.values(await readValue('certificates') || {});
      setCertificates(ready(records.length));
      setPublishedCertificates(ready(certificatePublishedCount(records)));
      setCertificateCount(records.length);
    } catch { setCertificates(failed); setPublishedCertificates(failed); }
  }
  async function loadProfile() {
    setProfile(loading);
    try {
      const [name, photo, focusX, focusY] = await Promise.all([readValue('profile/name'), readValue('profile/photoThumb'), readValue('profile/focusX'), readValue('profile/focusY')]);
      setProfile(ready({ name: name || '', photo: photo || '', focusX, focusY }));
    } catch { setProfile(failed); }
  }
  async function loadFields() {
    setProfileFields(loading);
    try {
      const fields = READINESS_TARGETS.profileFields;
      const values = await Promise.all(fields.map(field => readValue(`profile/${field}`)));
      setProfileFields(ready(Object.fromEntries(fields.map((field, index) => [field, values[index]]))));
    } catch { setProfileFields(failed); }
  }
  async function loadResume() {
    setResume(loading);
    try { setResume(ready(resumeIsSet(await readValue('profile/resume')))); } catch { setResume(failed); }
  }
  async function loadSkills() {
    setSkills(loading);
    try {
      const groups = await shallowKeys('skills');
      const items = await Promise.all(groups.map(id => shallowKeys(`skills/${encodeURIComponent(id)}/items`)));
      setSkills(ready(items.reduce((sum, list) => sum + list.length, 0)));
    } catch { setSkills(failed); }
  }
  async function loadPublishedSkills() {
    setPublishedSkills(loading);
    try { setPublishedSkills(ready((await shallowKeys('publicSkills')).length)); } catch { setPublishedSkills(failed); }
  }
  async function loadEducation() {
    setEducation(loading); setPublishedEducation(loading);
    try {
      const ids = await shallowKeys('education');
      setEducation(ready(ids.length));
      try { setPublishedEducation(ready(await publishedCount('education', ids))); }
      catch { setPublishedEducation(failed); }
    } catch { setEducation(failed); setPublishedEducation(failed); }
  }
  async function loadLinks() {
    setLinks(loading);
    try { setLinks(ready(await socialLinkCount())); } catch { setLinks(failed); }
  }
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    let unsubscribe;
    setVisitors(loading);
    function fail() { if (!cancelled) setVisitors(failed); }
    async function start() {
      try {
        if (import.meta.env.DEV) {
          const mode = new URLSearchParams(window.location.search).get('demo');
          if (['empty', 'data', 'error', 'loading'].includes(mode)) {
            const { visitorDemo } = await import('./visitorDemo.js');
            const { visitorDate } = await import('../../shared/visitorCounter.js');
            if (!cancelled) setVisitors(visitorDemo(mode, visitorDate()));
            return;
          }
        }
        if (cancelled) return;
        unsubscribe = subscribeVisitorStats(subscribePath, value => { if (!cancelled) setVisitors(ready(value)); }, fail);
      } catch { fail(); }
    }
    void start();
    return () => { cancelled = true; unsubscribe?.(); };
  }, [active, visitorAttempt]);

  useEffect(() => { void loadProjects(); void loadCertificates(); }, [setProjectCount, setCertificateCount]);
  useEffect(() => {
    if (!active) return;
    void loadProfile(); void loadFields(); void loadResume();
    void loadSkills(); void loadPublishedSkills(); void loadEducation(); void loadLinks();
  }, [active]);

  const states = { projects, certificates, inbox, profile, skills, education, visitors, profileFields, resume, links,
    publishedSkills, publishedEducation, publishedCertificates };
  const loaders = { projects: loadProjects, certificates: loadCertificates, inbox: retrySharedInbox, profile: loadProfile,
    skills: loadSkills, education: loadEducation, visitors: () => setVisitorAttempt(value => value + 1), profileFields: loadFields, resume: loadResume,
    links: loadLinks, publishedSkills: loadPublishedSkills, publishedEducation: loadEducation, publishedCertificates: loadCertificates };
  function retry(keys) {
    const tasks = new Set(keys.filter(key => states[key]?.status === 'error').map(key => loaders[key]).filter(Boolean));
    for (const load of tasks) void load();
  }
  return {
    ...states, readiness: { profileFields, resume, links, publishedSkills, publishedEducation, publishedCertificates },
    setProjects, setCertificates, setInbox, setPublishedCertificates, retry
  };
}

export function certificatePublishedCount(records) { return records.filter(record => record.published).length; }
export { summarizeProjects as projectSummary } from './readiness.js';
export { ready, failed };

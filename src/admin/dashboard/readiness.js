import { formatNumber } from './widgetState.js';

// Adjust these targets to change the readiness checklist.
export const READINESS_TARGETS = {
  profileFields: ['name', 'headline', 'tagline', 'about', 'location', 'email'],
  profileSplit: 3,
  socialLinks: 1,
  publishedProjects: 3,
  publishedSkills: 5,
  publishedEducation: 1,
  publishedCertificates: 1,
  maxMissingSources: 0
};

const filled = value => typeof value === 'string' && Boolean(value.trim());

export function summarizeProjects(records) {
  const published = records.filter(project => project.published);
  return {
    total: records.length, published: published.length, hidden: records.length - published.length,
    missingSource: published.filter(project => !filled(project.sourceUrl)).length
  };
}

export function resumeIsSet(resume) {
  return resume?.mode === 'upload' || (resume?.mode === 'link' && filled(resume.link));
}

export function readinessPercent(checks) {
  return checks.length ? Math.round(checks.filter(check => check.done === true).length / checks.length * 100) : 0;
}

// The dashboard checklist and its KPI share these ordered checks.
export function nextStepsChecks(input, targets = READINESS_TARGETS) {
  const profileCheck = (id, title, fields) => {
    const missing = input.profileFields ? fields.filter(field => !filled(input.profileFields[field])) : null;
    return {
      id, title, done: missing ? missing.length === 0 : null, href: '#/about-links', action: 'Improve',
      hint: missing == null ? 'Waiting for profile details.' : missing.length ? `Add ${missing.join(', ')}.` : 'Done'
    };
  };
  const flag = (id, title, value, href, action, hint) => ({
    id, title, done: value == null ? null : Boolean(value), href, action,
    hint: value == null ? 'Waiting for information.' : value ? 'Done' : hint
  });
  const count = (id, title, value, target, href, hidden, noun, plural = `${noun}s`, article = 'a') => ({
    id, title, done: value == null ? null : value >= target, href,
    action: hidden > 0 ? 'Publish' : 'Add',
    hint: value == null ? 'Waiting for publication status.' : value >= target ? 'Done' :
      `${formatNumber(value)} of ${formatNumber(target)} needed. ${hidden > 0 ? `Publish ${formatNumber(hidden)} hidden ${hidden === 1 ? noun : plural}.` : `Add ${article} ${noun}.`}`
  });
  const missingSources = input.projects?.missingSource;
  return [
    profileCheck('profile', 'Profile details', targets.profileFields.slice(0, targets.profileSplit)),
    profileCheck('contact', 'About and contact', targets.profileFields.slice(targets.profileSplit)),
    flag('photo', 'Profile photo', input.photo, '#/about-links', 'Add', 'Add a profile photo.'),
    flag('resume', 'Resume', input.resume, '#/about-links', 'Add', 'Set a resume for visitors.'),
    count('links', 'Social link', input.links, targets.socialLinks, '#/about-links', 0, 'social link'),
    count('projects', 'Published projects', input.projects?.published, targets.publishedProjects, '#/projects', input.projects?.hidden, 'project'),
    count('skills', 'Published skills', input.skills, targets.publishedSkills, '#/skills', input.unpublishedSkills, 'skill'),
    count('education', 'Published education', input.education, targets.publishedEducation, '#/education',
      input.educationTotal == null || input.education == null ? 0 : input.educationTotal - input.education, 'education entry', 'education entries', 'an'),
    count('certificates', 'Published certificates', input.certificates, targets.publishedCertificates, '#/certificates', input.unpublishedCertificates, 'certificate'),
    {
      id: 'sources', title: 'Project source links', href: '#/projects', action: 'Improve',
      done: missingSources == null ? null : missingSources <= targets.maxMissingSources,
      hint: missingSources == null ? 'Waiting for project information.' : missingSources <= targets.maxMissingSources ? 'Done' :
        `${formatNumber(missingSources)} published project${missingSources === 1 ? '' : 's'} missing a source link. Add it.`
    }
  ];
}

// Convert widget states to plain values while preserving unavailable reads.
export function readinessInput(data) {
  const value = state => state?.status === 'ready' ? state.data : undefined;
  const projects = value(data.projects);
  const certificates = value(data.certificates);
  const publishedCertificates = value(data.readiness.publishedCertificates);
  const skills = value(data.skills);
  const publishedSkills = value(data.readiness.publishedSkills);
  const profile = value(data.profile);
  return {
    profileFields: value(data.readiness.profileFields),
    photo: profile ? Boolean(profile.photo) : undefined,
    resume: value(data.readiness.resume),
    links: value(data.readiness.links),
    projects, skills: publishedSkills,
    education: value(data.readiness.publishedEducation), educationTotal: value(data.education),
    certificates: publishedCertificates,
    unpublishedCertificates: certificates == null || publishedCertificates == null ? undefined : Math.max(0, certificates - publishedCertificates),
    unpublishedSkills: skills == null || publishedSkills == null ? undefined : Math.max(0, skills - publishedSkills)
  };
}

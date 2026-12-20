import test from 'node:test';
import assert from 'node:assert/strict';
import { READINESS_TARGETS, nextStepsChecks, readinessPercent, resumeIsSet, summarizeProjects } from '../src/admin/dashboard/readiness.js';

test('readiness uses configured targets and links missing checks to their sections', () => {
  const input = {
    profileFields: { name: 'A', headline: 'B', tagline: 'C', about: 'D', location: 'E', email: 'F' },
    photo: true, resume: true, links: 1, projects: { published: 3, missingSource: 0 }, skills: 5, education: 1, certificates: 1
  };
  assert.equal(readinessPercent(nextStepsChecks(input)), 100);
  const checks = nextStepsChecks({ ...input, skills: 4, profileFields: { ...input.profileFields, email: ' ' } });
  assert.equal(readinessPercent(checks), 80);
  assert.equal(checks.find(check => check.id === 'skills').href, '#/skills');
  assert.match(checks.find(check => check.id === 'contact').hint, /email/);
  assert.equal(nextStepsChecks(input, { ...READINESS_TARGETS, publishedSkills: 6 }).find(check => check.id === 'skills').done, false);
});

test('unavailable reads remain unknown', () => {
  const checks = nextStepsChecks({});
  assert.ok(checks.every(check => check.done === null));
  assert.equal(readinessPercent(checks), 0);
});

test('project summaries identify hidden and incomplete published projects', () => {
  const projects = summarizeProjects([
    { published: true, summary: ' ', sourceUrl: '' },
    { published: true, summary: 'Summary', sourceUrl: 'https://example.com' },
    { published: false }
  ]);
  assert.deepEqual(projects, { total: 3, published: 2, hidden: 1, missingSource: 1 });
  assert.equal(nextStepsChecks({ projects }).find(check => check.id === 'sources').done, false);
});

test('resume readiness follows the active source', () => {
  assert.equal(resumeIsSet(null), false);
  assert.equal(resumeIsSet({ mode: 'link', link: ' ' }), false);
  assert.equal(resumeIsSet({ mode: 'link', link: 'https://example.com' }), true);
  assert.equal(resumeIsSet({ mode: 'upload' }), true);
});

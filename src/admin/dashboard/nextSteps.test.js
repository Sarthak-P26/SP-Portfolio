import test from 'node:test';
import assert from 'node:assert/strict';
import { nextStepsChecks, readinessPercent, READINESS_TARGETS } from './readiness.js';

const complete = {
  profileFields: { name: 'A', headline: 'B', tagline: 'C', about: 'D', location: 'E', email: 'F' },
  photo: true, resume: true, links: 3, projects: { published: 4, hidden: 0, missingSource: 0 },
  skills: 6, unpublishedSkills: 0, education: 2, educationTotal: 2, certificates: 3, unpublishedCertificates: 0
};

test('next steps have ten ordered checks and the KPI uses their percentage', () => {
  const checks = nextStepsChecks(complete);
  assert.equal(checks.length, 10);
  assert.equal(readinessPercent(checks), 100);
  assert.deepEqual(checks.map(check => check.id), [
    'profile', 'contact', 'photo', 'resume', 'links', 'projects', 'skills', 'education', 'certificates', 'sources'
  ]);
  assert.ok(checks.every(check => check.hint === 'Done'));
});

test('unfinished counts say needed and offer the appropriate action', () => {
  const checks = nextStepsChecks({ ...complete, projects: { published: 2, hidden: 1, missingSource: 1 }, skills: 4 });
  assert.equal(checks.find(check => check.id === 'projects').hint, '2 of 3 needed. Publish 1 hidden project.');
  assert.equal(checks.find(check => check.id === 'projects').action, 'Publish');
  assert.equal(checks.find(check => check.id === 'skills').action, 'Add');
  assert.equal(checks.find(check => check.id === 'sources').action, 'Improve');
  assert.equal(readinessPercent(checks), 70);
});

test('unknown data remains unknown and targets are configurable', () => {
  assert.ok(nextStepsChecks({}).every(check => check.done === null));
  const checks = nextStepsChecks(complete, { ...READINESS_TARGETS, publishedSkills: 8 });
  assert.equal(checks.find(check => check.id === 'skills').done, false);
  assert.equal(checks.find(check => check.id === 'links').hint, 'Done');
});

test('checklist thresholds include exact and above-target counts', () => {
  const cases = [
    ['links', 'links', READINESS_TARGETS.socialLinks],
    ['skills', 'skills', READINESS_TARGETS.publishedSkills],
    ['education', 'education', READINESS_TARGETS.publishedEducation],
    ['certificates', 'certificates', READINESS_TARGETS.publishedCertificates]
  ];
  for (const [id, field, target] of cases) {
    for (const [value, done] of [[target - 1, false], [target, true], [target + 1, true]]) {
      const checks = nextStepsChecks({ ...complete, [field]: value });
      const check = checks.find(item => item.id === id);
      assert.equal(check.done, done, `${id} at ${value}`);
      if (done) assert.equal(check.hint, 'Done');
    }
  }
  for (const [published, done] of [[2, false], [3, true], [4, true]]) {
    const checks = nextStepsChecks({ ...complete, projects: { published, missingSource: 0 } });
    assert.equal(checks.find(check => check.id === 'projects').done, done);
  }
  assert.equal(readinessPercent([{ done: true }, { done: false }, { done: null }]), 33);
  assert.equal(readinessPercent([]), 0);
});

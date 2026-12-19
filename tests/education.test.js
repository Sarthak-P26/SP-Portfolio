import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyEducation, validateEducation, educationRecord, educationLabel, educationDateRange } from '../src/shared/education.js';

const college = { ...emptyEducation, college: ' College ', university: ' University ', degree: ' B.Tech ', branch: ' AI & DS ' };

test('requires the college, university, degree and branch', () => {
  assert.equal(Object.keys(validateEducation(emptyEducation)).length, 4);
  assert.deepEqual(validateEducation(college), {});
});

test('accepts optional year or month dates and validates results', () => {
  assert.deepEqual(validateEducation({ ...college, startDate: '2022-08', result: '8.5' }), {});
  const errors = validateEducation({ ...college, status: 'completed', completionDate: '2026-13', resultType: 'percentage', result: '101' });
  assert.ok(errors.completionDate);
  assert.ok(errors.result);
});

test('clears fields that do not apply to the selected status', () => {
  const record = educationRecord({ ...college, id: 'old', status: 'completed', semester: '8th Semester', showCertificate: true });
  assert.equal(record.college, 'College');
  assert.equal(record.semester, '');
  assert.equal(record.showCertificate, false);
  assert.equal(record.id, undefined);
  assert.equal(educationRecord({ ...college, completionDate: '2026' }).completionDate, '2026');
});

test('formats compact status and result labels', () => {
  assert.equal(educationLabel({ ...college, semester: '8th Semester', result: '8.5' }), 'Currently studying · 8th Semester · CGPA 8.5');
  assert.equal(educationLabel({ ...college, status: 'completed', completionDate: '2026', resultType: 'percentage', result: '85' }), 'Completed · 85%');
  assert.equal(educationDateRange({ startDate: '2023-08', completionDate: '2027-08' }), 'Aug 2023 – Aug 2027');
  assert.equal(educationDateRange({ startDate: '2023-08', status: 'studying' }), 'Aug 2023 – Present');
});

test('keeps an optional degree image choice while studying', () => {
  const record = educationRecord({ ...college, hasCertificate: true, showCertificate: true });
  assert.equal(record.hasCertificate, true);
  assert.equal(record.showCertificate, true);
});

test('rejects a completion month before the start month in the same year', () => {
  assert.ok(validateEducation({ ...college, startDate: '2026-08', completionDate: '2026-01' }).completionDate);
});

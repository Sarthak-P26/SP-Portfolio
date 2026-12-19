import test from 'node:test';
import assert from 'node:assert/strict';
import { certificateRecord, certificateSkills, emptyCertificate, validateCertificate } from '../src/shared/certificates.js';

const valid = { ...emptyCertificate, name: 'Python Essentials', issuer: 'Cisco', issueDate: '2025-06' };

test('requires a name, issuer and valid issue month', () => {
  assert.deepEqual(Object.keys(validateCertificate(emptyCertificate)), ['name', 'issuer', 'issueDate']);
  assert.deepEqual(validateCertificate(valid), {});
  assert.ok(validateCertificate({ ...valid, issueDate: '2025-13' }).issueDate);
});

test('validates expiry, description length and verification links', () => {
  assert.ok(validateCertificate({ ...valid, noExpiry: false, expiryDate: '2025-05' }).expiryDate);
  assert.ok(validateCertificate({ ...valid, description: 'x'.repeat(251) }).description);
  assert.ok(validateCertificate({ ...valid, verificationUrl: 'not a URL' }).verificationUrl);
  assert.ok(validateCertificate({ ...valid, verificationUrl: 'http://example.com' }).verificationUrl);
  assert.deepEqual(validateCertificate({ ...valid, noExpiry: false, expiryDate: '2025-06', verificationUrl: 'https://example.com' }), {});
});

test('normalizes records and preserves linked skill references', () => {
  const result = certificateRecord({ ...valid, id: 'id', name: ' Python ', expiryDate: '2027-01', skillRefs: ['g/s', 'g/s'] });
  assert.equal(result.name, 'Python');
  assert.equal(result.expiryDate, '');
  assert.deepEqual(result.skillRefs, ['g/s']);
  assert.equal(result.id, undefined);
});

test('resolves skills by stable group and item IDs', () => {
  const skills = certificateSkills({ g: { name: 'Languages', published: true, items: {
    s: { name: 'Python', published: true, iconData: 'icon' }
  } } });
  assert.deepEqual(skills, [{ key: 'g/s', name: 'Python', group: 'Languages', icon: 'icon', published: true }]);
});

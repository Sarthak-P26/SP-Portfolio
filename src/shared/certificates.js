// Certificate fields shared by the editor and future portfolio themes.
export const emptyCertificate = {
  name: '', issuer: '', issueDate: '', expiryDate: '', noExpiry: true,
  credentialId: '', verificationUrl: '', description: '', skillRefs: [],
  published: false, hasImage: false, logo: ''
};

export function validateCertificate(value) {
  const errors = {};
  if (!value.name?.trim()) errors.name = 'Certificate name is required.';
  if (!value.issuer?.trim()) errors.issuer = 'Issuing organization is required.';
  const validMonth = text => /^\d{4}-(0[1-9]|1[0-2])$/.test(text || '');
  if (!validMonth(value.issueDate)) errors.issueDate = 'Choose an issue month and year.';
  if (!value.noExpiry && !validMonth(value.expiryDate)) errors.expiryDate = 'Choose an expiry month and year.';
  else if (!value.noExpiry && value.expiryDate < value.issueDate) errors.expiryDate = 'Expiry cannot be before issue.';
  if (value.description?.trim().length > 250) errors.description = 'Use at most 250 characters.';
  if (value.verificationUrl?.trim()) {
    try {
      const url = new URL(value.verificationUrl.trim());
      if (url.protocol !== 'https:') errors.verificationUrl = 'Enter an HTTPS URL.';
    } catch { errors.verificationUrl = 'Enter a valid HTTPS URL.'; }
  }
  return errors;
}

export function certificateRecord(value) {
  const record = { ...emptyCertificate, ...value };
  for (const key of ['name', 'issuer', 'issueDate', 'expiryDate', 'credentialId', 'verificationUrl', 'description']) {
    record[key] = String(record[key] || '').trim();
  }
  if (record.noExpiry) record.expiryDate = '';
  record.skillRefs = [...new Set(record.skillRefs || [])];
  delete record.id;
  delete record.order;
  delete record.updatedAt;
  return record;
}

export function certificateSkills(groups) {
  return Object.entries(groups || {}).flatMap(([groupId, group]) =>
    Object.entries(group.items || {}).map(([id, skill]) => ({
      key: `${groupId}/${id}`, name: skill.name, icon: skill.iconData || '', group: group.name,
      published: Boolean(group.published && skill.published)
    }))
  );
}

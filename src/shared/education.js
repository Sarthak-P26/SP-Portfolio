// Shared education fields and validation for the editor and portfolio.
export const emptyEducation = {
  college: '', university: '', degree: '', branch: '', status: 'studying',
  semester: '', startDate: '', completionDate: '', resultType: 'cgpa', result: '',
  description: '', logo: '', hasCertificate: false, showCertificate: false, published: false
};

export function validateEducation(value) {
  const errors = {};
  for (const field of ['college', 'university', 'degree', 'branch']) {
    if (!value[field]?.trim()) errors[field] = 'This field is required.';
  }
  for (const field of ['startDate', 'completionDate']) {
    if (value[field] && !/^\d{4}(-(?:0[1-9]|1[0-2]))?$/.test(value[field].trim())) {
      errors[field] = 'Use YYYY or YYYY-MM.';
    }
  }
  const start = value.startDate?.trim() || '';
  const end = value.completionDate?.trim() || '';
  if (start && end && (end.slice(0, 4) < start.slice(0, 4) ||
    (start.length === 7 && end.length === 7 && end < start))) {
    errors.completionDate = 'Completion cannot be before the start date.';
  }
  if (value.result?.trim()) {
    const number = Number(value.result);
    if (!Number.isFinite(number) || number < 0 || (value.resultType === 'percentage' && number > 100)) {
      errors.result = value.resultType === 'percentage' ? 'Enter a percentage from 0 to 100.' : 'Enter a valid CGPA.';
    }
  }
  return errors;
}

export function educationRecord(value) {
  const result = { ...emptyEducation, ...value };
  delete result.id;
  delete result.order;
  delete result.updatedAt;
  for (const field of ['college', 'university', 'degree', 'branch', 'semester', 'startDate', 'completionDate', 'result', 'description']) {
    result[field] = String(result[field] || '').trim();
  }
  if (result.status !== 'studying') result.semester = '';
  if (!result.hasCertificate) result.showCertificate = false;
  return result;
}

export function educationLabel(entry) {
  const status = entry.status === 'completed' ? 'Completed' : 'Currently studying';
  const result = entry.result ? (entry.resultType === 'percentage' ? `${entry.result}%` : `CGPA ${entry.result}`) : '';
  return [status, entry.status === 'studying' ? entry.semester : '', result].filter(Boolean).join(' · ');
}

export function formatEducationDate(value) {
  if (!value) return '';
  const match = value.trim().match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if (!match) return value.trim();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[Number(match[2]) - 1]} ${match[1]}`;
}

export function educationDateRange(entry) {
  const start = formatEducationDate(entry.startDate);
  const end = formatEducationDate(entry.completionDate);
  if (start && end) return `${start} – ${end}`;
  if (start && entry.status === 'studying') return `${start} – Present`;
  return start || end;
}

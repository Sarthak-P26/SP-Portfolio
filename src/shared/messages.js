// Validates visitor messages before they are sent to the database.
export const emptyMessage = { name: '', email: '', subject: '', message: '' };

export function validateMessage(value) {
  const errors = {};
  const name = String(value.name || '').trim();
  const email = String(value.email || '').trim();
  const subject = String(value.subject || '').trim();
  const message = String(value.message || '').trim();
  if (!name) errors.name = 'Enter your name.';
  else if (name.length > 100) errors.name = 'Use 100 characters or fewer.';
  if (!email) errors.email = 'Enter your email address.';
  else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (subject.length > 160) errors.subject = 'Use 160 characters or fewer.';
  if (!message) errors.message = 'Enter a message.';
  else if (message.length > 5000) errors.message = 'Use 5,000 characters or fewer.';
  return errors;
}

export function messageRecord(value, createdAt = Date.now()) {
  return {
    name: String(value.name || '').trim(),
    email: String(value.email || '').trim(),
    subject: String(value.subject || '').trim(),
    message: String(value.message || '').trim(),
    createdAt,
    read: false,
    important: false
  };
}

export function sortMessages(records) {
  return Object.entries(records || {})
    .map(([id, record]) => ({ ...record, id }))
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0));
}

export function newestMessageId(messages, candidateIds) {
  const candidates = new Set(candidateIds || []);
  return messages
    .filter(message => candidates.has(message.id))
    .sort((a, b) => Number(b.createdAt || 0) - Number(a.createdAt || 0))[0]?.id || null;
}

export function filterMessages(messages, filter = 'all', search = '') {
  const query = search.trim().toLowerCase();
  return messages.filter(item => {
    const matchesFilter = filter === 'all' || (filter === 'unread' ? !item.read : filter === 'read' ? item.read : filter === 'important' ? item.important : true);
    const matchesQuery = !query || [item.name, item.email, item.subject, item.message].some(value => String(value || '').toLowerCase().includes(query));
    return matchesFilter && matchesQuery;
  });
}

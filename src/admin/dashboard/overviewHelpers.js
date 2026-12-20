import { kolkataDateKey, previousDateKey } from './dashboardHelpers.js';

function timestamp(value) {
  const time = Number(value);
  return Number.isFinite(time) && time > 0 && time <= 8640000000000000 ? time : null;
}

export function relativeMessageTime(value, now) {
  const time = timestamp(value);
  if (time == null) return 'Unknown time';
  const elapsed = Math.max(0, now.getTime() - time);
  const minute = 60 * 1000;
  if (elapsed < minute) return 'Just now';
  const units = [
    ['year', 365 * 24 * 60 * minute], ['month', 30 * 24 * 60 * minute],
    ['week', 7 * 24 * 60 * minute], ['day', 24 * 60 * minute], ['hour', 60 * minute], ['minute', minute]
  ];
  const [unit, size] = units.find(([, size]) => elapsed >= size);
  return new Intl.RelativeTimeFormat('en', { numeric: 'always' }).format(-Math.floor(elapsed / size), unit);
}

export function inboxSummary(messages, now) {
  const today = kolkataDateKey(now);
  const weekday = new Date(`${today}T12:00:00Z`).getUTCDay();
  const weekStart = previousDateKey(today, (weekday + 6) % 7);
  const thisWeek = messages.filter(message => {
    const time = timestamp(message.createdAt);
    if (time == null) return false;
    const date = kolkataDateKey(new Date(time));
    return date >= weekStart && date <= today;
  }).length;
  return {
    total: messages.length, thisWeek, unread: messages.filter(message => !message.read).length,
    latest: [...messages].sort((a, b) => (timestamp(b.createdAt) || 0) - (timestamp(a.createdAt) || 0)).slice(0, 3)
  };
}

export function contentRows(data) {
  const value = state => state?.status === 'ready' ? state.data : null;
  const projects = value(data.projects);
  const pairs = [
    ['Projects', 'folder', '#/projects', projects?.total, projects?.published, ['projects']],
    ['Skills', 'code', '#/skills', value(data.skills), value(data.publishedSkills), ['skills', 'publishedSkills']],
    ['Certificates', 'award', '#/certificates', value(data.certificates), value(data.publishedCertificates), ['certificates', 'publishedCertificates']],
    ['Education', 'book', '#/education', value(data.education), value(data.publishedEducation), ['education', 'publishedEducation']]
  ];
  return pairs.map(([title, icon, href, total, published, keys]) => ({
    title, icon, href, keys, published, hidden: total == null || published == null ? null : Math.max(0, total - published)
  }));
}

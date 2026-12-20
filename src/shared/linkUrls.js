const domains = {
  GitHub: ['github.com'], LinkedIn: ['linkedin.com'], 'X (Twitter)': ['x.com', 'twitter.com'],
  LeetCode: ['leetcode.com'], Kaggle: ['kaggle.com'], Instagram: ['instagram.com'],
  YouTube: ['youtube.com', 'youtu.be'], HackerRank: ['hackerrank.com'], Medium: ['medium.com'],
  Telegram: ['t.me', 'telegram.me'], WhatsApp: ['whatsapp.com', 'wa.me']
};

export function httpsUrl(value = '') {
  try { const url = new URL(value.trim()); return url.protocol === 'https:' && !url.username && !url.password ? url : null; }
  catch { return null; }
}

export function detectedPlatform(value = '') {
  if (/^(mailto:)?[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value.trim())) return 'Email';
  const url = httpsUrl(value);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  return Object.entries(domains).find(([, hosts]) => hosts.some(domain => host === domain || host.endsWith('.' + domain)))?.[0] || 'Website';
}

export function linkUrlError(type, value = '') {
  if (type === 'Resume') return '';
  if (type === 'Email') return /^(mailto:)?[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value.trim()) ? '' : 'Enter a valid email address.';
  const url = httpsUrl(value);
  if (!url) return 'Enter a valid https:// URL.';
  if (domains[type] && !domains[type].some(domain => url.hostname === domain || url.hostname.endsWith('.' + domain))) {
    return `This URL does not match ${type}.`;
  }
  return '';
}

export function normalizedLinkUrl(type, value = '') {
  const trimmed = value.trim();
  return type === 'Email' ? 'mailto:' + trimmed.replace(/^mailto:/i, '') : trimmed;
}

export function driveDownloadUrl(value) {
  const url = httpsUrl(value);
  if (!url || url.hostname !== 'drive.google.com') return '';
  const id = url.pathname.match(/^\/file\/d\/([a-zA-Z0-9_-]+)/)?.[1] || url.searchParams.get('id');
  return id && /^[a-zA-Z0-9_-]+$/.test(id) ? `https://drive.google.com/uc?export=download&id=${id}` : '';
}

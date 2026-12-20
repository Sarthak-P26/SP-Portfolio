// Use the same calendar date for every visitor, regardless of their time zone.
export function visitorDate(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit'
  }).formatToParts(now);
  const part = type => parts.find(item => item.type === type).value;
  return `${part('year')}-${part('month')}-${part('day')}`;
}

export function isLocalHostname(hostname) {
  const host = hostname.toLowerCase();
  return host === 'localhost' || host.endsWith('.localhost') ||
    host === '0.0.0.0' || host === '::1' || host === '[::1]' || /^127\./.test(host);
}

// IDs identify local drafts and gallery items. They are not used as secrets.
let sequence = 0;

export function createId(browserCrypto = globalThis.crypto) {
  try {
    if (typeof browserCrypto?.randomUUID === 'function') return browserCrypto.randomUUID();
  } catch { /* Some browsers expose the API but disallow its use. */ }

  // getRandomValues also works on most browsers over a local HTTP connection.
  try {
    if (typeof browserCrypto?.getRandomValues === 'function') {
      const bytes = browserCrypto.getRandomValues(new Uint8Array(16));
      return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    }
  } catch { /* Fall back when crypto is unavailable. */ }

  // Older browsers can still create distinct local UI IDs.
  sequence += 1;
  return `local-${Date.now().toString(36)}-${sequence.toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function wordCount(value) {
  const text = String(value ?? '').trim();
  return text ? text.split(/\s+/).length : 0;
}

export function sameValue(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}

export function resumeDraftDirty({ pendingPdf, mode, link, downloadName, saved, defaultName, cleanName }) {
  return Boolean(pendingPdf) || mode !== (saved?.mode || 'upload') || link !== (saved?.link || '') ||
    downloadName !== cleanName(saved?.downloadName || defaultName);
}

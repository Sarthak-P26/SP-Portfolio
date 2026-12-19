// Older resume records may have a mode and link without a filename.
export function resumeDestination(resume) {
  if (resume?.mode === 'link' && resume.link?.trim()) return resume.link.trim();
  if (resume?.mode === 'upload') return '#resume';
  return '';
}

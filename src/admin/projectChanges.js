// Determines which fields an edit needs to send to the database.
export function changedProjectFields(draft, base, technologyQuery, removeLegacyVideo) {
  const fields = new Set(Object.keys(draft).filter(field => draft[field] !== base[field]));
  if (technologyQuery.trim()) fields.add('technologies');
  if (fields.has('technologies')) fields.add('technologyIcons');
  if (removeLegacyVideo || fields.has('videoUrl')) fields.add('videoFile');
  return [...fields];
}

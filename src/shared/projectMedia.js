// Keeps project gallery ordering and saved captions consistent.
export function moveGalleryItem(items, index, direction) {
  const target = index + direction;
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function cleanGallery(items) {
  return items.filter(item => item.image).map(item => ({ ...item, caption: (item.caption || '').trim() }));
}

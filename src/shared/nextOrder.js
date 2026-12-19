// Append after the highest saved position, even when deletions leave gaps.
export function nextOrder(items) {
  return Math.max(-1, ...items.map(item => Number.isFinite(item.order) ? item.order : -1)) + 1;
}

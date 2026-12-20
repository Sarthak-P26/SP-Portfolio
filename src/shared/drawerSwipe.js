export function isDrawerDrag(horizontal, vertical) {
  return horizontal < -8 && Math.abs(horizontal) > Math.abs(vertical) * 1.5;
}

export function drawerOffset(horizontal, width) {
  return Math.max(-width, Math.min(0, horizontal));
}

// A short, quick flick or a longer drag dismisses the drawer.
export function shouldCloseDrawer(start, end, width, elapsed) {
  if (!start || !end) return false;
  const horizontal = start.x - end.x;
  const vertical = Math.abs(start.y - end.y);
  const distance = width ? Math.min(width * 0.3, 100) : 60;
  const flick = elapsed > 0 && horizontal >= 32 && horizontal / elapsed >= 0.55;
  return (horizontal >= distance || flick) && horizontal > vertical * 1.5;
}

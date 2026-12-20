let locks = 0;
let previousOverflow;

// Multiple overlays can coexist. Restore scrolling after the last one closes.
export function lockDocumentScroll() {
  if (locks++ === 0) {
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  let released = false;
  return () => {
    if (released) return;
    released = true;
    if (--locks === 0) document.body.style.overflow = previousOverflow;
  };
}

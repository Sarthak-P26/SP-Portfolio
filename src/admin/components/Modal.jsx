// Reusable dialog with Escape, backdrop, scroll locking, and internal scrolling.
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import useOverlayHistory from '../../shared/useOverlayHistory.js';
import { lockDocumentScroll } from '../../shared/documentScrollLock.js';
const openDialogs = [];
export default function Modal({ title, onClose, children, className = '', historyEntry = true, suppressRestoreOutline = false }) {
  const panel = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useOverlayHistory(historyEntry, onClose);
  useEffect(() => {
    const element = panel.current;
    const previousFocus = document.activeElement;
    const keyboardFocus = previousFocus?.matches?.(':focus-visible');
    openDialogs.push(element);
    const unlockScroll = lockDocumentScroll();
    element.querySelector('button')?.focus();
    function onKeyDown(event) {
      if (openDialogs[openDialogs.length - 1] !== element) return;
      if (event.key === 'Escape') { event.preventDefault(); close.current(); }
      if (event.key === 'Tab') {
        const controls = [...element.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)')];
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => {
      const index = openDialogs.indexOf(element);
      if (index >= 0) openDialogs.splice(index, 1);
      unlockScroll();
      window.removeEventListener('keydown', onKeyDown);
      if (previousFocus?.isConnected) {
        if (!keyboardFocus || suppressRestoreOutline) {
          previousFocus.classList.add('restore-pointer-focus');
          previousFocus.addEventListener('blur', () => previousFocus.classList.remove('restore-pointer-focus'), { once: true });
        }
        previousFocus.focus?.({ preventScroll: true });
      }
    };
  }, []);
  return <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}><section ref={panel} className={`modal-panel ${className}`} role="dialog" aria-modal="true" aria-label={title}><header className="modal-header"><h2>{title}</h2><button type="button" className="icon-button" aria-label="Close dialog" onClick={onClose}><X aria-hidden="true" /></button></header><div className="modal-content" tabIndex={className === 'education-editor' ? 0 : undefined}>{children}</div></section></div>;
}

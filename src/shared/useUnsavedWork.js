import { useEffect } from 'react';

const dirtyForms = new Set();

export function useUnsavedWork(dirty) {
  useEffect(() => {
    if (!dirty) return;
    const id = Symbol();
    dirtyForms.add(id);
    function warnOnClose(event) { event.preventDefault(); event.returnValue = ''; }
    window.addEventListener('beforeunload', warnOnClose);
    return () => { dirtyForms.delete(id); window.removeEventListener('beforeunload', warnOnClose); };
  }, [dirty]);
}

export function warnBeforeForcedLogout() {
  if (dirtyForms.size) window.alert('You have unsaved changes. Your session has ended. Unsaved changes may be lost.');
}

export function hasUnsavedWork() { return dirtyForms.size > 0; }

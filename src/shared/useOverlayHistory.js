// Keep transient editors and menus on the current route when Back is used.
import { useEffect, useRef } from 'react';

let nextEntry = 0;
let pendingRelease = null;

export default function useOverlayHistory(enabled, onDismiss) {
  const dismiss = useRef(onDismiss);
  dismiss.current = onDismiss;
  useEffect(() => {
    if (!enabled) return;
    const entry = `${Date.now()}-${++nextEntry}`;
    const url = window.location.href;
    let dismissed = false;
    const state = { ...window.history.state, portfolioDialog: entry };
    // An editor may replace a menu in the same render.
    if (pendingRelease && window.history.state?.portfolioDialog === pendingRelease) {
      pendingRelease = null;
      window.history.replaceState(state, '', url);
    } else window.history.pushState(state, '', url);

    function onPopState(event) {
      if (event.state?.portfolioDialog === entry) return;
      dismissed = true;
      dismiss.current();
    }
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (dismissed || window.location.href !== url || window.history.state?.portfolioDialog !== entry) return;
      pendingRelease = entry;
      queueMicrotask(() => {
        if (pendingRelease !== entry) return;
        pendingRelease = null;
        if (window.location.href === url && window.history.state?.portfolioDialog === entry) window.history.back();
      });
    };
  }, [enabled]);
}

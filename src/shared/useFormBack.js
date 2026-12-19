// Let Back leave a focused inline form while keeping its values on the page.
import { useState } from 'react';
import useOverlayHistory from './useOverlayHistory.js';

export default function useFormBack(enabled = true) {
  const [editing, setEditing] = useState(false);
  useOverlayHistory(enabled && editing, () => {
    document.activeElement?.blur?.();
    setEditing(false);
  });
  return {
    onFocusCapture(event) {
      if (enabled && event.target.matches('input, textarea, select, [contenteditable="true"]')) setEditing(true);
    },
    onBlurCapture(event) {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setEditing(false);
    }
  };
}

// Displays a success or error toast and hides it after four seconds.
import { useEffect } from 'react';
export default function Toast({ type = 'success', message, onClose }) {
  useEffect(() => { if (!message) return undefined; const timer = window.setTimeout(onClose, 4000); return () => window.clearTimeout(timer); }, [message, onClose]);
  if (!message) return null;
  return <div className={`toast toast-${type}`} role="status"><span>{message}</span><button type="button" className="toast-close" aria-label="Dismiss notification" onClick={onClose}>×</button></div>;
}

// Displays a success or error toast and hides it after four seconds.
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
export default function Toast({ type = 'success', message, onClose }) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!message || type === 'error') return undefined;
    const timer = window.setTimeout(() => close.current(), 4000);
    return () => window.clearTimeout(timer);
  }, [message, type]);
  if (!message) return null;
  return <div className={`toast toast-${type}`} role="status"><span>{message}</span><button type="button" className="toast-close" aria-label="Dismiss notification" onClick={onClose}><X aria-hidden="true" /></button></div>;
}

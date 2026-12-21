// Shows secondary skill or group actions in a compact, dismissible menu.
import { useEffect, useRef, useState } from 'react';
import { MoreHorizontal } from 'lucide-react';
import useOverlayHistory from '../../shared/useOverlayHistory.js';

export default function SkillActions({ name, actions }) {
  const [open, setOpen] = useState(false);
  const container = useRef(null);
  const trigger = useRef(null);
  useOverlayHistory(open, () => setOpen(false));
  useEffect(() => {
    if (!open) return;
    function dismiss(event) {
      if (!container.current?.contains(event.target)) setOpen(false);
    }
    function handleKey(event) {
      if (event.key === 'Escape') { setOpen(false); trigger.current?.focus(); }
    }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);
  return <div className="skill-actions" ref={container}>
    <button ref={trigger} type="button" className="skill-menu-trigger" aria-label={`More actions for ${name}`} title="More actions" aria-expanded={open} onClick={() => setOpen(current => !current)}><MoreHorizontal aria-hidden="true" /></button>
    {open && <div className="skill-action-menu">{actions.map(action => <button key={action.label} type="button" disabled={action.disabled} className={action.danger ? 'skill-menu-danger' : ''} onClick={() => { setOpen(false); action.run(); }}>{action.label}</button>)}</div>}
  </div>;
}

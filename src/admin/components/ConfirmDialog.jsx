// Reusable confirmation dialog for destructive actions.
import Modal from './Modal.jsx';
export default function ConfirmDialog({ onConfirm, onCancel, busy = false, title = 'Are you sure?', description = 'This action cannot be undone.', className = '' }) {
  return <Modal className={className} title={title} onClose={() => { if (!busy) onCancel(); }}><p>{description}</p><div className="button-row"><button type="button" className="danger-button" disabled={busy} onClick={onConfirm}>{busy ? 'Deleting…' : 'Delete'}</button><button type="button" className="secondary-action" disabled={busy} onClick={onCancel}>Cancel</button></div></Modal>;
}

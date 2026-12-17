// Reusable confirmation dialog for destructive actions.
import Modal from './Modal.jsx';
export default function ConfirmDialog({ onConfirm, onCancel, title = 'Are you sure?' }) {
  return <Modal title={title} onClose={onCancel}><p>This action cannot be undone.</p><div className="button-row"><button type="button" className="danger-button" onClick={onConfirm}>Delete</button><button type="button" className="secondary-action" onClick={onCancel}>Cancel</button></div></Modal>;
}

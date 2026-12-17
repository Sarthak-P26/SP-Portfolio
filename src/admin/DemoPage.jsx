// Temporary page for trying the reusable admin components.
import React, { useCallback, useState } from 'react';
import Modal from './components/Modal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';
import TextField from './components/TextField.jsx';
import TextArea from './components/TextArea.jsx';
import Toggle from './components/Toggle.jsx';
import ImagePicker from './components/ImagePicker.jsx';
export default function DemoPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [title, setTitle] = useState('Sample project');
  const [description, setDescription] = useState('A short description for this demo.');
  const [enabled, setEnabled] = useState(true);
  const closeToast = useCallback(() => setToast(null), []);
  return <div className="demo-page"><h2>Component demo</h2><p>Try each shared building block below.</p>
    <TextField label="Project title" hint="A short, clear name." value={title} onChange={event => setTitle(event.target.value)} />
    <TextArea label="Description" hint="Write a concise summary." value={description} onChange={event => setDescription(event.target.value)} wordLimit={250} />
    <Toggle label="Published" hint="Turn this sample setting on or off." checked={enabled} onChange={event => setEnabled(event.target.checked)} />
    <ImagePicker kind="screenshot" label="Project image" hint="Images use the sharp screenshot preset." onChange={image => image && setToast({ type: 'success', message: 'Image processed and ready for preview.' })} />
    <div className="button-row"><button onClick={() => setModalOpen(true)}>Open modal</button><button className="danger-button" onClick={() => setConfirmOpen(true)}>Show delete confirmation</button><button className="secondary-action" onClick={() => setToast({ type: 'success', message: 'Success toast example.' })}>Success toast</button><button className="secondary-action" onClick={() => setToast({ type: 'error', message: 'Error toast example.' })}>Error toast</button></div>
    <p>Database helpers are available from <code>src/shared/db.js</code>; this demo does not write data.</p>
    {modalOpen && <Modal title="Example modal" onClose={() => setModalOpen(false)}><p>This content scrolls inside the dialog when it is tall.</p></Modal>}
    {confirmOpen && <ConfirmDialog onCancel={() => setConfirmOpen(false)} onConfirm={() => { setConfirmOpen(false); setToast({ type: 'success', message: 'Demo delete confirmed.' }); }} />}
    <Toast type={toast?.type} message={toast?.message} onClose={closeToast} />
  </div>;
}

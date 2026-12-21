// Private reusable technology names and icons for admin editors.
import { useEffect, useState } from 'react';
import { readPath, writePaths } from '../../shared/db.js';
import { createId } from '../../shared/createId.js';
import { TechnologyIcon, technologyLogos } from '../../shared/technologies.jsx';
import { technologyCatalog } from '../../shared/technologyCatalog.js';
import CustomIconPicker from './CustomIconPicker.jsx';
import Modal from './Modal.jsx';
import ConfirmDialog from './ConfirmDialog.jsx';
import TextField from './TextField.jsx';
import SearchField from './SearchField.jsx';

export function libraryOptions(data) {
  return Object.entries(data || {}).filter(([, item]) => item.name?.trim())
    .map(([id, item]) => ({ key: `library:${id}`, name: item.name, iconData: item.iconData || '' }));
}

export default function TechnologyLibrary({ onOptionsChange }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  async function load() {
    setLoading(true); setError('');
    const result = await readPath('technologyLibrary');
    if (result.error) setError(result.error);
    else setItems(libraryOptions(result.data));
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { onOptionsChange?.(items); }, [items, onOptionsChange]);
  async function save(event) {
    event.preventDefault();
    const name = editing.name.trim();
    if (!name) { setError('Enter a technology name.'); return; }
    if (items.some(item => item.key !== editing.key && item.name.toLowerCase() === name.toLowerCase()) ||
      Object.keys(technologyLogos).some(key => key.toLowerCase() === name.toLowerCase())) {
      setError('This technology already has a library logo.'); return;
    }
    const id = editing.key?.slice(8) || createId();
    const value = { name, iconData: editing.iconData || '' };
    setBusy(true); setError('');
    const result = await writePaths({ [`technologyLibrary/${id}`]: value });
    if (result.error) setError(result.error);
    else { setItems(current => [...current.filter(item => item.key !== `library:${id}`), { ...value, key: `library:${id}` }]); setEditing(null); }
    setBusy(false);
  }
  async function remove() {
    setBusy(true); setError('');
    const result = await writePaths({ [`technologyLibrary/${deleting.key.slice(8)}`]: null });
    if (result.error) setError(result.error);
    else { setItems(current => current.filter(item => item.key !== deleting.key)); setDeleting(null); }
    setBusy(false);
  }
  const all = [...Object.keys(technologyLogos).map(name => ({ key: `builtin:${name}`, name })), ...items];
  const categoryFor = name => Object.keys(technologyCatalog).find(group => name in technologyCatalog[group]) ||
    (name ? 'Core technologies' : 'Custom');
  const visible = all.filter(item => item.name.toLowerCase().includes(search.trim().toLowerCase()) &&
    (category === 'All' || (item.key.startsWith('library:') ? 'Custom' : categoryFor(item.name)) === category))
    .sort((a, b) => a.name.localeCompare(b.name));
  return <section className="technology-library">
    <div className="workspace-heading"><div><h2>Technology library</h2><p>Reusable logos for projects and certificates. Library entries do not appear on the portfolio.</p></div>
      <button type="button" disabled={loading} onClick={() => { setError(''); setEditing({ name: '', iconData: '' }); }}>Add technology</button></div>
    <SearchField label="Search library" value={search} onChange={event => setSearch(event.target.value)} />
    <div className="form-field"><label htmlFor="technology-category">Category</label>
      <select id="technology-category" value={category} onChange={event => setCategory(event.target.value)}>
        {['All', 'Core technologies', ...Object.keys(technologyCatalog), 'Custom'].map(group => <option key={group}>{group}</option>)}
      </select></div>
    {loading ? <p role="status">Loading library…</p> : <div className="technology-library-grid">
      {visible.map(item => <article key={item.key} className="technology-library-item">
        <span className="certificate-skill-name"><TechnologyIcon name={item.name} iconData={item.iconData} />{item.name}</span>
        {item.key.startsWith('builtin:') ? <small>{categoryFor(item.name)}</small> : <div className="button-row">
          <button type="button" className="secondary-action" onClick={() => { setError(''); setEditing(item); }}>Edit</button>
          <button type="button" className="secondary-action" onClick={() => { setError(''); setDeleting(item); }}>Delete</button>
        </div>}
      </article>)}
      {!visible.length && <p>No matching technologies.</p>}
    </div>}
    {error && !editing && !deleting && <p role="alert">{error} <button type="button" onClick={load}>Retry</button></p>}
    {editing && <Modal title={editing.key ? 'Edit technology' : 'Add technology'} onClose={() => !busy && setEditing(null)}>
      <form onSubmit={save}><TextField label="Technology name" value={editing.name} onChange={event => setEditing({ ...editing, name: event.target.value })} />
        <CustomIconPicker value={editing.iconData} onChange={iconData => setEditing(current => ({ ...current, iconData }))} />
        {error && <p role="alert">{error}</p>}
        <div className="button-row"><button type="submit" disabled={busy}>Save technology</button>
          <button type="button" className="secondary-action" onClick={() => setEditing(null)}>Cancel</button></div>
      </form>
    </Modal>}
    {deleting && <ConfirmDialog title="Delete library technology?" description={`Remove ${deleting.name} from the library? Projects keep saved names, but certificate references may need updating.`}
      busy={busy} onCancel={() => setDeleting(null)} onConfirm={remove} />}
  </section>;
}

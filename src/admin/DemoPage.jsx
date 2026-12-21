import { useCallback, useState } from 'react';
import { ArrowDown, ArrowUp, MoreHorizontal, Plus, Save, Search, Settings, Trash2, X } from 'lucide-react';
import Badge from './components/Badge.jsx';
import Button from './components/Button.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import FileChooser from './components/FileChooser.jsx';
import Modal from './components/Modal.jsx';
import PageHeader from './components/PageHeader.jsx';
import SearchField from './components/SearchField.jsx';
import TextArea from './components/TextArea.jsx';
import TextField from './components/TextField.jsx';
import Toast from './components/Toast.jsx';
import Toggle from './components/Toggle.jsx';
import { TechnologyIcon } from '../shared/technologies.jsx';

function ThemeShowcase({ theme, onOpenModal, onConfirm, onToast }) {
  const [query, setQuery] = useState('');
  const [text, setText] = useState('A short, clear description for a portfolio project.');
  const [checked, setChecked] = useState(true);
  const [choice, setChoice] = useState('public');
  const [activeTab, setActiveTab] = useState('Overview');
  const [file, setFile] = useState(null);
  return <section className="demo-theme-preview" data-theme={theme} aria-label={`${theme} theme components`}>
    <PageHeader eyebrow={`Theme preview / ${theme}`} title={`${theme[0].toUpperCase()}${theme.slice(1)} components`}
      subtitle="Shared controls and states at the current token values."
      actions={<><Button variant="secondary"><Settings size={16} aria-hidden="true" /> Settings</Button><Button><Plus size={16} aria-hidden="true" /> Add item</Button></>} />
    <div className="demo-component-grid">
      <article className="demo-component-card"><h3>Buttons and states</h3>
        <div className="demo-button-row"><Button>Primary</Button><Button variant="secondary">Secondary</Button><Button variant="ghost">Ghost</Button><Button variant="danger">Danger</Button></div>
        <div className="demo-button-row"><Button iconOnly variant="secondary" aria-label="Save" title="Save"><Save aria-hidden="true" /></Button><Button variant="secondary" loading disabled>Saving</Button><Button disabled>Disabled</Button></div>
        <div className="demo-button-row"><Button variant="secondary" iconOnly aria-label="Move up" title="Move up"><ArrowUp aria-hidden="true" /></Button><Button variant="secondary" iconOnly aria-label="Move down" title="Move down"><ArrowDown aria-hidden="true" /></Button><Button variant="danger" iconOnly aria-label="Delete" title="Delete"><Trash2 aria-hidden="true" /></Button><Button variant="ghost" iconOnly aria-label="More actions" title="More actions"><MoreHorizontal aria-hidden="true" /></Button></div>
      </article>
      <article className="demo-component-card"><h3>Inputs and search</h3>
        <TextField label="Project name" hint="A short, clear name." value="Sample project" readOnly />
        <SearchField label="Search projects" placeholder="Name or technology" value={query} onChange={event => setQuery(event.target.value)} />
        <div className="form-field"><label htmlFor={`demo-select-${theme}`}>Category</label><select id={`demo-select-${theme}`} defaultValue="Design"><option>Design</option><option>Data Science</option></select></div>
        <TextField label="Disabled field" value="Unavailable right now" disabled />
      </article>
      <article className="demo-component-card"><h3>Text, errors and selection</h3>
        <TextArea label="Description" hint="Keep it concise." value={text} onChange={event => setText(event.target.value)} wordLimit={30} />
        <TextField label="Required URL" value="not-a-valid-url" error="Enter a valid URL." readOnly />
        <Toggle id={`demo-published-${theme}`} label="Published" hint="Visible on the public portfolio." checked={checked} onChange={event => setChecked(event.target.checked)} />
        <div className="demo-radio-options"><label className="demo-radio-card"><input type="radio" name={`visibility-${theme}`} checked={choice === 'public'} onChange={() => setChoice('public')} /><span><strong>Public</strong><small>Visible to visitors.</small></span></label><label className="demo-radio-card"><input type="radio" name={`visibility-${theme}`} checked={choice === 'private'} onChange={() => setChoice('private')} /><span><strong>Private</strong><small>Saved but hidden.</small></span></label></div>
        <label className="demo-check"><input type="checkbox" defaultChecked /> Feature this item</label>
      </article>
      <article className="demo-component-card"><h3>File and word count</h3>
        <FileChooser label="Choose PDF" fileName={file?.name || ''} size={file?.size || 0} onChange={event => setFile(event.target.files?.[0] || null)} />
        <p className="word-count">12 / 40 words</p>
        <div className="demo-technology-chip"><TechnologyIcon name="React" /> React <Button variant="ghost" iconOnly aria-label="Remove React" title="Remove React"><X aria-hidden="true" /></Button></div>
      </article>
      <article className="demo-component-card"><h3>Badges, chips and tabs</h3>
        <div className="demo-button-row"><Badge tone="success">Published</Badge><Badge>Unpublished</Badge><Badge tone="warning">Admin only</Badge><Badge tone="accent">New</Badge><Badge tone="success">Featured</Badge><Badge tone="important">Important</Badge></div>
        <div className="demo-button-row"><Button variant="secondary" className="filter-chip" aria-pressed="true">All projects</Button><Button variant="secondary" className="filter-chip" aria-pressed="false">Published</Button><Button variant="secondary" className="filter-chip" aria-pressed="false">Drafts</Button></div>
        <div className="demo-mini-tabs" role="tablist" aria-label="Demo tabs">{['Overview', 'Details', 'History'].map(tab => <button key={tab} type="button" role="tab" aria-selected={activeTab === tab} onClick={() => setActiveTab(tab)}>{tab}</button>)}</div>
      </article>
      <article className="demo-component-card"><h3>Cards, rows and progress</h3>
        <div className="demo-sample-card"><strong>Portfolio readiness</strong><span>7 of 10 steps complete</span><div className="progress-track demo-progress-meter"><span /></div></div>
        <div className="demo-sample-row"><span><TechnologyIcon name="React" /> React interface</span><Badge tone="success">Published</Badge></div>
        <div className="demo-button-row"><Button variant="secondary" onClick={() => onOpenModal(theme)}>Open dialog</Button><Button variant="secondary" onClick={() => onConfirm(theme)}>Confirm dialog</Button><Button variant="secondary" onClick={() => onToast('success', theme)}>Success toast</Button><Button variant="secondary" onClick={() => onToast('error', theme)}>Error toast</Button></div>
      </article>
      <article className="demo-component-card"><h3>Empty and loading states</h3>
        <div className="ui-empty-state"><Search size={20} aria-hidden="true" /><h3>No results found</h3><p>Try a different search term.</p></div>
        <div className="ui-skeleton-card"><div className="ui-skeleton" /><div className="ui-skeleton ui-skeleton-line" /><div className="ui-skeleton ui-skeleton-line" /></div>
      </article>
    </div>
  </section>;
}

export default function DemoPage() {
  const [overlay, setOverlay] = useState(null);
  const [toast, setToast] = useState(null);
  const closeToast = useCallback(() => setToast(null), []);
  function openOverlay(type, theme) { setOverlay({ type, theme }); }
  function notify(type, theme = document.documentElement.dataset.theme) { setToast({ type, theme, message: type === 'error' ? 'That action needs attention.' : 'Your changes were saved.' }); }
  return <div className="demo-page">
    <PageHeader eyebrow="Stage 2 / shared system" title="Component demo" subtitle="Review every shared control in both themes. This route never writes to the database." />
    <div className="demo-theme-stack"><ThemeShowcase theme="light" onOpenModal={theme => openOverlay('modal', theme)} onConfirm={theme => openOverlay('confirm', theme)} onToast={notify} />
      <ThemeShowcase theme="dark" onOpenModal={theme => openOverlay('modal', theme)} onConfirm={theme => openOverlay('confirm', theme)} onToast={notify} /></div>
    {overlay?.type === 'modal' && <div data-theme={overlay.theme}><Modal title={`${overlay.theme[0].toUpperCase()} theme dialog`} onClose={() => setOverlay(null)}>
      <p>This dialog shows the shared panel, close control, border and action treatment.</p><div className="button-row"><Button onClick={() => setOverlay(null)}>Done</Button><Button variant="secondary" onClick={() => setOverlay(null)}>Cancel</Button></div>
    </Modal></div>}
    {overlay?.type === 'confirm' && <div data-theme={overlay.theme}><ConfirmDialog title="Delete this sample?" description="This is a visual example; nothing will be deleted." onCancel={() => setOverlay(null)} onConfirm={() => { setOverlay(null); notify('success', overlay.theme); }} /></div>}
    {toast && <div data-theme={toast.theme}><Toast type={toast.type} message={toast.message} onClose={closeToast} /></div>}
  </div>;
}

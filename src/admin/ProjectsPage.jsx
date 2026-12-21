// Lists projects and manages their details, editing and publication status.
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ExternalLink } from 'lucide-react';
import { cachedPath, primeProjects, readPath, removePath, writePath, writePaths } from '../shared/db.js';
import { waitForProjectSave } from './projectSave.js';
import ProjectForm from './ProjectForm.jsx';
import SearchField from './components/SearchField.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';
import ProjectPresentation, { ProjectTechnologies as TechnologyList, ProjectArtwork } from '../shared/ProjectPresentation.jsx';
import { sortProjects, moveProject, moveProjectTo, withProjectOrders } from '../shared/projectOrder.js';
import { FaGithub, FaListOl, FaPlus } from 'react-icons/fa';
import Modal from './components/Modal.jsx';
import useOverlayHistory from '../shared/useOverlayHistory.js';
import useFormBack from '../shared/useFormBack.js';
import PageHeader from './components/PageHeader.jsx';

function projectList(data) {
  const list = Object.entries(data || {}).map(([id, project]) => ({ ...project, id }));
  return sortProjects(withProjectOrders(list));
}

function ProjectMark({ project }) {
  return <span className="workspace-project-mark"><ProjectArtwork project={project} /></span>;
}

function ProjectMenu({ project, busy, onEdit, onPublish, onFeature, onDelete }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState(() => window.matchMedia('(max-width: 600px)').matches);
  const menu = useRef(null);
  useOverlayHistory(open && !phone, () => setOpen(false));
  useEffect(() => {
    const screen = window.matchMedia('(max-width: 600px)');
    const update = () => setPhone(screen.matches);
    screen.addEventListener('change', update);
    return () => screen.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!open) return;
    function dismiss(event) { if (!menu.current?.contains(event.target)) setOpen(false); }
    function escape(event) { if (event.key === 'Escape') setOpen(false); }
    document.addEventListener('pointerdown', dismiss);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', dismiss);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);
  function run(action) { setOpen(false); action(); }
  const actions = <>
    <button type="button" disabled={busy} onClick={() => run(onEdit)}>Edit project</button>
    <button type="button" disabled={busy} onClick={() => run(onPublish)}>{project.published ? 'Hide from portfolio' : 'Publish to portfolio'}</button>
    <button type="button" disabled={busy || !project.published} onClick={() => run(onFeature)}>{project.featured ? 'Remove from featured' : 'Add to featured'}</button>
    {!project.published && <small>Publish first to feature.</small>}
    <button type="button" className="menu-delete" disabled={busy} onClick={() => run(onDelete)}>Delete</button>
  </>;
  return <div className="project-menu" ref={menu}>
    <button type="button" className="workspace-icon-action" aria-label={`Actions for ${project.name}`}
      aria-expanded={open} onClick={() => setOpen(current => !current)}>•••</button>
    {open && phone ? <Modal title="Project actions" className="phone-project-actions" onClose={() => setOpen(false)}>
      <p>{project.name}</p><div className="project-menu-panel">{actions}</div>
    </Modal> : open && <div className="project-menu-panel">
      <small>Quick actions</small>
      {actions}
    </div>}
  </div>;
}

export default function ProjectsPage({ startAdding, onCountChange, onRecordsChange }) {
  const [initialCache] = useState(() => cachedPath('projects'));
  const [projects, setProjects] = useState(() => initialCache ? projectList(initialCache.data) : []);
  const [view, setView] = useState(startAdding ? 'add' : 'list');
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(!initialCache);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const actionRunning = useRef(false);
  const [editOrigin, setEditOrigin] = useState('details');
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState('all');
  const [arrangement, setArrangement] = useState([]);
  const [arranging, setArranging] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const addFormBack = useFormBack(view === 'add');
  useOverlayHistory(view === 'edit' || arranging, () => {
    if (arranging) setArranging(false);
    else setView(editOrigin);
  });
  const selected = projects.find(project => project.id === selectedId);
  const deleteTarget = projects.find(project => project.id === deleteId);
  const filteredProjects = sortProjects(projects).filter(project => {
    const matchesText = [project.name, project.summary, ...(project.technologies || [])]
      .join(' ').toLowerCase().includes(search.trim().toLowerCase());
    const matchesVisibility = visibility === 'all' ||
      (visibility === 'admin' && !project.published) ||
      (visibility === 'listed' && project.published) ||
      (visibility === 'featured' && project.published && project.featured);
    return matchesText && matchesVisibility;
  });

  async function loadProjects() {
    if (!cachedPath('projects')) setLoading(true);
    const result = await readPath('projects');
    if (result.error && initialCache) {
      notify('error', 'Showing the last loaded projects. ' + result.error);
    } else if (result.error) setLoadError(result.error);
    else {
      const list = projectList(result.data);
      setProjects(list);
      onCountChange(list.length);
      setLoadError('');
    }
    setLoading(false);
  }

  useEffect(() => { loadProjects(); }, []);
  useEffect(() => { if (!loading && !loadError) onRecordsChange?.(projects); }, [projects, loading, loadError, onRecordsChange]);

  function updateList(list) {
    setProjects(list);
    primeProjects(list);
    onCountChange(list.length);
  }

  function notify(type, message) { setToast({ type, message }); }

  async function runAction(action, timeoutMessage) {
    if (!navigator.onLine) return { error: 'You are offline. Reconnect and try again.' };
    if (actionRunning.current) return { error: 'Another project action is still in progress.' };
    actionRunning.current = true;
    setBusy(true);
    try {
      return await waitForProjectSave(action(), 20000, timeoutMessage);
    } catch {
      return { error: 'The project action could not be completed. Please try again.' };
    } finally {
      actionRunning.current = false;
      setBusy(false);
    }
  }

  function backToList() {
    if (startAdding) window.location.hash = '/projects';
    else { setSelectedId(null); setView('list'); }
  }

  async function saveProject(value, draftId, changedFields) {
    const editing = view === 'edit';
    const order = editing ? selected.order : loading || loadError ? Date.now() : Math.max(-1, ...projects.map(project => project.order)) + 1;
    const record = { ...value, order, updatedAt: Date.now() };
    const id = editing ? selectedId : draftId;
    // Editing text should not upload unchanged screenshots or videos again.
    const changes = editing ? Object.fromEntries(changedFields.map(field => [field, record[field]])) : record;
    if (editing) changes.updatedAt = record.updatedAt;
    const result = await runAction(() => editing
      ? writePaths(Object.fromEntries(Object.entries(changes).map(([field, entry]) => [`projects/${id}/${field}`, entry])))
      : writePath(`projects/${id}`, record),
      'Save is taking too long. Your draft is kept. Check your connection before retrying; the save may still complete.');
    if (result.error) notify('error', result.error);
    else {
      const saved = editing ? { ...selected, ...changes, id } : { ...record, id };
      const next = sortProjects([...projects.filter(project => project.id !== id), saved]);
      if (loading || loadError) setProjects(next);
      else updateList(next);
      setSelectedId(id);
      setView(editing && editOrigin === 'list' ? 'list' : 'details');
      notify('success', editing ? 'Project updated.' : 'Project added.');
    }
    return !result.error;
  }

  function editProject(project, origin) {
    setSelectedId(project.id);
    setEditOrigin(origin);
    setView('edit');
  }

  async function toggleField(field, project = selected) {
    if (!project || busy) return;
    const value = !project[field];
    const changes = { [field]: value, updatedAt: Date.now() };
    if (field === 'published' && !value) changes.featured = false;
    const result = await runAction(() => writePaths(Object.fromEntries(Object.entries(changes)
      .map(([key, entry]) => [`projects/${project.id}/${key}`, entry]))),
      'The status change is taking too long. Refresh to check whether it completed.');
    if (result.error) notify('error', result.error);
    else {
      updateList(projects.map(item => item.id === project.id ? { ...item, ...changes } : item));
      notify('success', field === 'published'
        ? (value ? 'Project published.' : 'Project hidden.')
        : (value ? 'Project featured.' : 'Project unfeatured.'));
    }
  }

  async function deleteProject() {
    if (!deleteTarget || busy) return;
    const result = await runAction(() => removePath(`projects/${deleteTarget.id}`),
      'Deletion is taking too long. Refresh to check whether it completed.');
    if (result.error) notify('error', result.error);
    else {
      updateList(projects.filter(project => project.id !== deleteTarget.id));
      setDeleteId(null);
      backToList();
      notify('success', 'Project deleted.');
    }
  }

  function startArrange() {
    setArrangement(sortProjects(projects));
    setArranging(true);
  }

  async function saveArrangement() {
    const updates = Object.fromEntries(arrangement.map((project, index) => [`projects/${project.id}/order`, index]));
    const result = await runAction(() => writePaths(updates),
      'Saving the order is taking too long. Refresh to check whether it completed.');
    if (result.error) notify('error', result.error);
    else {
      updateList(arrangement.map((project, order) => ({ ...project, order })));
      setArranging(false);
      notify('success', 'Project order saved.');
    }
  }

  return <section className="projects-page">
    {loading && view !== 'add' ? <><PageHeader title="Projects" subtitle="Manage how your projects appear in your portfolio." /><p role="status">Loading projects…</p></> : loadError && view !== 'add'
      ? <><PageHeader title="Projects" subtitle="Manage how your projects appear in your portfolio." /><div role="alert"><p>{loadError}</p><button onClick={loadProjects}>Try again</button></div></>
      : <>
        {['list', 'details'].includes(view) && <>
          <PageHeader title="Projects" subtitle="Manage how your projects appear in your portfolio." actions={<div className="button-row">
              {!!projects.length && !arranging && <button type="button" className="workspace-arrange-button" onClick={startArrange}><FaListOl aria-hidden="true" /> Arrange projects</button>}
              {!arranging && <a className="project-add-link" href="#/add-project"><FaPlus aria-hidden="true" /> Add project</a>}
            </div>} />
          {arranging ? <section className="arrange-panel">
            <h2>Arrange projects</h2><p>Drag to reorder or choose a position. Saved order also applies to the public portfolio.</p>
            <ol className="arrange-list">{arrangement.map((project, index) => <li key={project.id} draggable={!busy}
              onDragStart={() => setDraggedId(project.id)} onDragEnd={() => setDraggedId(null)}
              onDragOver={event => event.preventDefault()} onDrop={event => {
                event.preventDefault();
                setArrangement(current => moveProjectTo(current, current.findIndex(item => item.id === draggedId), index));
                setDraggedId(null);
              }}>
              <span className="drag-grip" aria-hidden="true">⠿</span>
              <ProjectMark project={project} /><strong>{project.name}</strong>
              {!project.published && <small>Admin only</small>}
              <div className="button-row">
                <select aria-label={`Position for ${project.name}`} value={index}
                  onChange={event => setArrangement(current => moveProjectTo(current, index, Number(event.target.value)))}>
                  {arrangement.map((_, position) => <option key={position} value={position}>Position {position + 1}</option>)}
                </select>
                <button type="button" className="secondary-action" disabled={busy || index === 0}
                  aria-label={`Move ${project.name} up`} title="Move up" onClick={() => setArrangement(current => moveProject(current, index, -1))}><ArrowUp aria-hidden="true" /></button>
                <button type="button" className="secondary-action" disabled={busy || index === arrangement.length - 1}
                  aria-label={`Move ${project.name} down`} title="Move down" onClick={() => setArrangement(current => moveProject(current, index, 1))}><ArrowDown aria-hidden="true" /></button>
              </div>
            </li>)}</ol>
            <div className="button-row"><button type="button" disabled={busy} onClick={saveArrangement}>Save order</button>
              <button type="button" className="secondary-action" disabled={busy} onClick={() => setArranging(false)}>Cancel</button></div>
          </section> : <>
          {!!projects.length && <div className="project-list-filters">
            <SearchField label="Search projects" value={search} placeholder="Name or technology" onChange={event => setSearch(event.target.value)} />
          </div>}
          {!!projects.length && <div className="visibility-tabs" aria-label="Filter by visibility">
            {[['all', 'All'], ['admin', 'Admin only'], ['listed', 'Published'], ['featured', 'Featured']].map(([value, label]) =>
              <button type="button" key={value} aria-pressed={visibility === value} className="secondary-action" onClick={() => setVisibility(value)}>{label}</button>)}
          </div>}
          {!!projects.length && <p className="workspace-count">Showing {filteredProjects.length} of {projects.length} projects</p>}
          {projects.length === 0 ? <p>No projects yet. Add your first project to get started.</p> :
            filteredProjects.length === 0 ? <p>No projects match these filters.</p> :
            <div className="workspace-project-list">{filteredProjects.map(project => <article className="workspace-project-card" key={project.id}>
              <div className={`workspace-card-heading${project.logo ? ' has-artwork' : ''}`}><ProjectMark project={project} />
                <div><h2><button type="button" className="workspace-card-open" onClick={() => { setSelectedId(project.id); setView('details'); }}>{project.name}</button></h2><span className={`workspace-status ${project.published ? 'is-visible' : ''}`}>
                  {!project.published ? 'Admin only' : project.featured ? 'Published · Featured' : 'Published'}</span></div>
              </div>
              <p className="workspace-summary">{project.summary}</p>
              <TechnologyList project={{ ...project, technologies: (project.technologies || []).slice(0, 4) }} />
              {(project.technologies || []).length > 4 && <small className="workspace-extra-tech">+{project.technologies.length - 4} more technologies</small>}
              <div className="workspace-card-tools">
                <ProjectMenu project={project} busy={busy} onEdit={() => editProject(project, 'list')}
                  onPublish={() => toggleField('published', project)} onFeature={() => toggleField('featured', project)}
                  onDelete={() => setDeleteId(project.id)} />
              </div>
              <div className="workspace-card-footer">
                <button type="button" className="secondary-action" onClick={() => { setSelectedId(project.id); setView('details'); }}>View details</button>
                {project.sourceUrl && <a className="workspace-github-link" href={project.sourceUrl} target="_blank" rel="noreferrer"
                  aria-label={`See ${project.name} code on GitHub`}><FaGithub aria-hidden="true" /> See code on GitHub <ExternalLink aria-hidden="true" /></a>}
              </div>
            </article>)}</div>}
          </>}
        </>}
        {view === 'details' && selected && <Modal title="Project preview" className="workspace-preview" historyEntry onClose={backToList}>
          <ProjectPresentation project={selected} hideLinks>
            <div className="presentation-admin-actions">
              <div className="project-visibility-controls">
                <h3>Portfolio visibility</h3>
                <p>Choose where this project appears in your public portfolio.</p>
                <label><strong>Publish to portfolio</strong>
                  <input type="checkbox" checked={Boolean(selected.published)} disabled={busy} onChange={() => toggleField('published')} /></label>
                <label><strong>Feature project</strong>
                  <input type="checkbox" checked={Boolean(selected.featured && selected.published)} disabled={busy || !selected.published} onChange={() => toggleField('featured')} /></label>
                {busy && <small role="status">Saving changes…</small>}
              </div>
              <div className="project-preview-buttons">
                <button type="button" disabled={busy} onClick={() => editProject(selected, 'details')}>Edit project</button>
                {selected.sourceUrl && <a className="preview-source-link" href={selected.sourceUrl} target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" /> Source code <ExternalLink aria-hidden="true" /></a>}
                {selected.demoUrl && <a className="preview-source-link" href={selected.demoUrl} target="_blank" rel="noreferrer">Live demo <ExternalLink aria-hidden="true" /></a>}
                <button type="button" className="danger-button" disabled={busy} onClick={() => setDeleteId(selected.id)}>Delete</button>
              </div>
            </div>
          </ProjectPresentation>
        </Modal>}
        {(view === 'add' || (view === 'edit' && selected)) && <div className="project-editor-page" {...addFormBack}>
          <PageHeader title={view === 'edit' ? 'Edit project' : 'Add project'} />
          <ProjectForm key={view === 'edit' ? selectedId : 'new'} project={view === 'edit' ? selected : null}
            onSave={saveProject} busy={busy}
            onCancel={() => view === 'edit' ? setView(editOrigin) : backToList()} />
        </div>}
      </>}
    {deleteTarget && <ConfirmDialog busy={busy} title="Delete project?" description={`Delete “${deleteTarget.name}”? This cannot be undone.`}
      onCancel={() => { if (!busy) setDeleteId(null); }} onConfirm={deleteProject} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}

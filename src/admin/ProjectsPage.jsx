// Lists projects and manages their details, editing and publication status.
import { useEffect, useState } from 'react';
import { pushItem, readPath, removePath, writePath } from '../shared/db.js';
import ProjectForm from './ProjectForm.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import Toast from './components/Toast.jsx';
import { TechnologyIcon } from '../shared/technologies.jsx';
import ProjectGallery from '../shared/ProjectGallery.jsx';

function TechnologyList({ project }) {
  return <div className="technology-chips">{(project.technologies || []).map(name => {
    const icon = project.technologyIcons?.find(item => item.name === name)?.iconData;
    return <span className="technology-chip" key={name}><TechnologyIcon name={name} iconData={icon} />{name}</span>;
  })}</div>;
}

function projectList(data) {
  return Object.entries(data || {}).map(([id, project]) => ({ ...project, id }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export default function ProjectsPage({ startAdding, onCountChange, leaveCheck }) {
  const [projects, setProjects] = useState([]);
  const [view, setView] = useState(startAdding ? 'add' : 'list');
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState('all');
  const selected = projects.find(project => project.id === selectedId);
  const filteredProjects = projects.filter(project => {
    const matchesText = [project.name, project.summary, ...(project.technologies || [])]
      .join(' ').toLowerCase().includes(search.trim().toLowerCase());
    const matchesVisibility = visibility === 'all' ||
      (visibility === 'admin' && !project.published) ||
      (visibility === 'listed' && project.published && !project.featured) ||
      (visibility === 'featured' && project.published && project.featured);
    return matchesText && matchesVisibility;
  });

  async function loadProjects() {
    setLoading(true);
    const result = await readPath('projects');
    if (result.error) setLoadError(result.error);
    else {
      const list = projectList(result.data);
      setProjects(list);
      onCountChange(list.length);
      setLoadError('');
    }
    setLoading(false);
  }

  useEffect(() => { loadProjects(); }, []);

  function updateList(list) {
    setProjects(list);
    onCountChange(list.length);
  }

  function notify(type, message) { setToast({ type, message }); }

  function backToList() {
    if (startAdding) window.location.hash = '/projects';
    else { setSelectedId(null); setView('list'); }
  }

  async function saveProject(value) {
    setBusy(true);
    const editing = view === 'edit';
    const result = editing
      ? await writePath(`projects/${selectedId}`, value)
      : await pushItem('projects', value);
    if (result.error) notify('error', result.error);
    else {
      const id = editing ? selectedId : result.data;
      const saved = { ...value, id };
      updateList([...projects.filter(project => project.id !== id), saved]
        .sort((a, b) => a.name.localeCompare(b.name)));
      setSelectedId(id);
      setView('details');
      notify('success', editing ? 'Project updated.' : 'Project added.');
    }
    setBusy(false);
  }

  async function toggleField(field) {
    if (!selected || busy) return;
    setBusy(true);
    const value = !selected[field];
    const result = await writePath(`projects/${selected.id}/${field}`, value);
    if (result.error) notify('error', result.error);
    else {
      updateList(projects.map(project => project.id === selected.id ? { ...project, [field]: value } : project));
      notify('success', field === 'published'
        ? (value ? 'Project published.' : 'Project hidden.')
        : (value ? 'Project featured.' : 'Project unfeatured.'));
    }
    setBusy(false);
  }

  async function deleteProject() {
    if (!selected || busy) return;
    setBusy(true);
    const result = await removePath(`projects/${selected.id}`);
    if (result.error) notify('error', result.error);
    else {
      updateList(projects.filter(project => project.id !== selected.id));
      setConfirmDelete(false);
      backToList();
      notify('success', 'Project deleted.');
    }
    setBusy(false);
  }

  return <section className="projects-page">
    {loading ? <p role="status">Loading projects…</p> : loadError
      ? <div role="alert"><p>{loadError}</p><button onClick={loadProjects}>Try again</button></div>
      : <>
        {view === 'list' && <>
          <div className="section-heading">
            <h1>Projects</h1><a className="project-add-link" href="#/add-project">Add project</a>
          </div>
          {!!projects.length && <div className="project-list-filters">
            <label>Search projects<input type="search" value={search} placeholder="Name or technology" onChange={event => setSearch(event.target.value)} /></label>
            <label>Visibility<select value={visibility} onChange={event => setVisibility(event.target.value)}>
              <option value="all">All projects</option><option value="admin">Admin only</option>
              <option value="listed">Portfolio projects</option><option value="featured">Featured projects</option>
            </select></label>
          </div>}
          {projects.length === 0 ? <p>No projects yet. Add your first project to get started.</p> :
            filteredProjects.length === 0 ? <p>No projects match these filters.</p> :
            <div className="project-list">{filteredProjects.map(project => <article className="project-card" key={project.id}>
              <h2>{project.name}</h2>
              <p>{project.summary}</p>
              <TechnologyList project={project} />
              <p className="project-status">{!project.published ? 'Admin only' : project.featured ? 'Featured projects' : 'Portfolio projects'}</p>
              <button type="button" onClick={() => { setSelectedId(project.id); setView('details'); }}>View details</button>
            </article>)}</div>}
        </>}
        {view === 'details' && selected && <>
          <button className="secondary-action" type="button" onClick={backToList}>Back to projects</button>
          <article className="project-card project-details">
            <h1>{selected.name}</h1>
            {selected.logo && <img className="project-logo" src={selected.logo} alt={`${selected.name} logo`} />}
            <p>{selected.summary}</p>
            {selected.description && <><h2>Description</h2><p className="project-description">{selected.description}</p></>}
            {selected.problem && <><h2>Problem</h2><p className="project-description">{selected.problem}</p></>}
            {selected.solution && <><h2>Solution</h2><p className="project-description">{selected.solution}</p></>}
            <h2>Technologies</h2><TechnologyList project={selected} />
            {!!selected.features?.length && <section><h2>Key features</h2>
              <ul className="project-feature-list">{selected.features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>
            </section>}
            <ProjectGallery title="Screenshots" items={selected.screenshots} />
            <ProjectGallery title="Architecture diagrams" items={selected.architectureImages || (selected.architecture ? [{ image: selected.architecture, caption: 'Architecture' }] : [])} />
            <ProjectGallery title="Workflow diagrams" items={selected.workflowImages || (selected.workflow ? [{ image: selected.workflow, caption: 'Workflow' }] : [])} />
            {selected.videoUrl && <p><a href={selected.videoUrl} target="_blank" rel="noreferrer">Demo video</a></p>}
            {selected.videoFile?.data && <div className="project-video-preview"><h2>Demo video</h2>
              <video controls preload="metadata" src={selected.videoFile.data} /></div>}
            {selected.demoUrl && <p><a href={selected.demoUrl} target="_blank" rel="noreferrer">Live demo</a></p>}
            {selected.sourceUrl && <p><a href={selected.sourceUrl} target="_blank" rel="noreferrer">GitHub repository</a></p>}
            <p className="project-status">{!selected.published ? 'Admin only' : selected.featured ? 'Portfolio and featured section' : 'Portfolio projects list'}</p>
            <div className="button-row">
              <button type="button" disabled={busy} onClick={() => setView('edit')}>Edit</button>
              <button type="button" className="secondary-action" disabled={busy} onClick={() => toggleField('published')}>{selected.published ? 'Hide' : 'Publish'}</button>
              <button type="button" className="secondary-action" disabled={busy || !selected.published} onClick={() => toggleField('featured')}>{selected.featured ? 'Unfeature' : 'Feature'}</button>
              <button type="button" className="danger-button" disabled={busy} onClick={() => setConfirmDelete(true)}>Delete</button>
            </div>
          </article>
        </>}
        {(view === 'add' || (view === 'edit' && selected)) && <div className="project-editor-page">
          <h1>{view === 'edit' ? 'Edit project' : 'Add project'}</h1>
          <ProjectForm key={view === 'edit' ? selectedId : 'new'} project={view === 'edit' ? selected : null}
            onSave={saveProject} busy={busy} leaveCheck={leaveCheck}
            onCancel={() => view === 'edit' ? setView('details') : backToList()} />
        </div>}
      </>}
    {confirmDelete && selected && <ConfirmDialog title="Delete project?" description={`Delete “${selected.name}”? This cannot be undone.`}
      onCancel={() => { if (!busy) setConfirmDelete(false); }} onConfirm={deleteProject} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}

// Shared project form for adding and editing saved project information.
import { useEffect, useRef, useState } from 'react';
import TextField from './components/TextField.jsx';
import TextArea from './components/TextArea.jsx';
import ImagePicker, { prepareScreenshot } from './components/ImagePicker.jsx';
import { readPath } from '../shared/db.js';
import { technologyLogos, TechnologyIcon } from '../shared/technologies.jsx';
import { moveGalleryItem, cleanGallery } from '../shared/projectMedia.js';
import { projectVisibility, visibilityFlags } from '../shared/projectVisibility.js';

function diagramList(images, oldImage, prefix) {
  return images || (oldImage ? [{ id: prefix, image: oldImage, caption: '' }] : []);
}

function FormSection({ title, description, open = false, children }) {
  return <details className="project-form-panel" open={open || undefined}>
    <summary><strong>{title}</strong><span>{description}</span></summary>
    <div className="project-panel-content">{children}</div>
  </details>;
}

function GalleryItem({ item, index, count, singular, busy, onUpdate, onMove, onRemove, onBusy }) {
  const [error, setError] = useState('');
  async function chooseImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setError('');
    onBusy(item.id, true);
    try {
      const image = await prepareScreenshot(file);
      onUpdate({ image, fileName: file.name });
    } catch (issue) { setError(issue.message || 'Could not read this image.'); }
    finally { onBusy(item.id, false); }
  }
  return <section className="project-media-item">
    <div className="media-thumbnail">
      {item.image ? <img src={item.image} alt={item.caption || `${singular} ${index + 1}`} loading="lazy" /> : <span>No image selected</span>}
    </div>
    <div className="media-item-heading"><strong>{singular} {index + 1}</strong></div>
    {item.fileName && <small className="media-filename" title={item.fileName}>{item.fileName}</small>}
    <label className="file-button">{item.image ? 'Replace image' : 'Choose image'}
      <input type="file" accept="image/*" disabled={busy} onChange={chooseImage} />
    </label>
    {error && <small className="field-error" role="alert">{error}</small>}
    <TextField label={`Caption for ${singular.toLowerCase()} ${index + 1}`} value={item.caption || ''}
      onChange={event => onUpdate({ caption: event.target.value })} placeholder="Optional caption" />
    <div className="media-item-actions">
      <button type="button" className="secondary-action" disabled={busy || index === 0} onClick={() => onMove(-1)} aria-label={`Move ${singular} ${index + 1} earlier`}>↑</button>
      <button type="button" className="secondary-action" disabled={busy || index === count - 1} onClick={() => onMove(1)} aria-label={`Move ${singular} ${index + 1} later`}>↓</button>
      <button type="button" className="secondary-action" disabled={busy} onClick={onRemove}>Remove</button>
    </div>
  </section>;
}

function MediaGallery({ title, singular, items, onChange, onBusy, busy, bulk = false }) {
  const [message, setMessage] = useState('');
  const [captions, setCaptions] = useState('');
  async function addFiles(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (!files.length) return;
    onBusy(title, true);
    setMessage('');
    const added = [];
    const failed = [];
    for (const file of files) {
      try {
        added.push({ id: crypto.randomUUID(), image: await prepareScreenshot(file), caption: '', fileName: file.name });
      } catch { failed.push(file.name); }
    }
    onChange(current => [...current, ...added]);
    setMessage(`${added.length} images added.${failed.length ? ` Could not add ${failed.join(', ')}. Use readable images under 10 MB each.` : ''}`);
    onBusy(title, false);
  }
  function update(id, changes) {
    onChange(current => current.map(item => item.id === id ? { ...item, ...changes } : item));
  }
  function move(index, direction) {
    onChange(current => moveGalleryItem(current, index, direction));
  }
  return <div className="project-gallery-editor">
    <p>Images appear in the order shown below. Add a caption to explain each one.</p>
    {bulk && <label className="file-button">Choose multiple images<input type="file" accept="image/*" multiple disabled={busy} onChange={addFiles} /></label>}
    {message && <p role="status">{message}</p>}
    {bulk && !!items.length && <details className="gallery-captions"><summary>Enter captions in bulk</summary>
      <TextArea label={`${title} captions`} value={captions} onChange={event => setCaptions(event.target.value)} hint="One caption per line, in image order." />
      <button type="button" className="secondary-action" disabled={busy} onClick={() => {
        const lines = captions.split('\n');
        onChange(current => current.map((item, index) => index < lines.length ? { ...item, caption: lines[index].trim() } : item));
      }}>Apply captions</button>
    </details>}
    <div className="project-media-grid">{items.map((item, index) => <GalleryItem key={item.id}
      item={item} index={index} count={items.length} singular={singular} busy={busy} onBusy={onBusy}
      onUpdate={changes => update(item.id, changes)} onMove={direction => move(index, direction)}
      onRemove={() => onChange(current => current.filter(entry => entry.id !== item.id))} />)}</div>
    <button type="button" className="secondary-action" disabled={busy}
      onClick={() => onChange([...items, { id: crypto.randomUUID(), image: '', caption: '' }])}>Add {singular.toLowerCase()}</button>
  </div>;
}

function makeDraft(project) {
  return {
    name: project?.name || '',
    summary: project?.summary || '',
    description: project?.description || '',
    problem: project?.problem || '',
    solution: project?.solution || '',
    technologies: (project?.technologies || []).join(', '),
    demoUrl: project?.demoUrl || '',
    sourceUrl: project?.sourceUrl || '',
    featured: Boolean(project?.featured),
    published: project ? Boolean(project.published) : false,
    logo: project?.logo || '',
    screenshots: project?.screenshots || [],
    architectureImages: diagramList(project?.architectureImages, project?.architecture, 'architecture'),
    workflowImages: diagramList(project?.workflowImages, project?.workflow, 'workflow'),
    videoUrl: project?.videoUrl || '',
    videoFile: project?.videoFile || null,
    features: (project?.features || []).join('\n')
  };
}

function isWebUrl(value) {
  try {
    const url = new URL(value);
    return ['https:', 'http:'].includes(url.protocol) && Boolean(url.hostname);
  } catch { return false; }
}

async function readVideo(file) {
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (String.fromCharCode(...header.slice(4, 8)) !== 'ftyp') throw new Error('Choose a valid MP4 file.');
  const data = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the video.'));
    reader.readAsDataURL(file);
  });
  return { name: file.name, size: file.size, data: data.replace(/^data:[^;]*;/, 'data:video/mp4;') };
}

export default function ProjectForm({ project, onSave, onCancel, busy, leaveCheck }) {
  const [draft, setDraft] = useState(() => makeDraft(project));
  const [errors, setErrors] = useState({});
  const [skills, setSkills] = useState([]);
  const [skillsError, setSkillsError] = useState('');
  const [videoError, setVideoError] = useState('');
  const [technologyQuery, setTechnologyQuery] = useState('');
  const [processing, setProcessing] = useState({});
  const formRef = useRef(null);
  const imagesBusy = Object.values(processing).some(Boolean);
  const initialDraft = useRef(JSON.stringify(draft));
  const dirty = JSON.stringify(draft) !== initialDraft.current || Boolean(technologyQuery.trim());

  useEffect(() => {
    let active = true;
    readPath('skills').then(result => {
      if (!active) return;
      if (result.error) { setSkillsError('Could not load Skills suggestions. You can still type a technology.'); return; }
      const items = Object.values(result.data || {}).flatMap(group => Object.values(group.items || {}));
      const unique = new Map();
      items.forEach(item => {
        if (item.name?.trim() && !unique.has(item.name.trim().toLowerCase())) unique.set(item.name.trim().toLowerCase(), item);
      });
      setSkills([...unique.values()]);
    });
    return () => { active = false; };
  }, []);

  const selectedTechnologies = draft.technologies.split(',').map(item => item.trim()).filter(Boolean);
  const availableSkills = [...skills, ...Object.keys(technologyLogos)
    .filter(name => !skills.some(skill => skill.name.toLowerCase() === name.toLowerCase()))
    .map(name => ({ name }))];
  const suggestions = technologyQuery.trim() ? availableSkills.filter(skill =>
    skill.name.toLowerCase().includes(technologyQuery.trim().toLowerCase()) &&
    !selectedTechnologies.some(name => name.toLowerCase() === skill.name.toLowerCase())
  ).slice(0, 8) : [];

  function addTechnology(value) {
    const name = value.trim().replace(/,/g, '');
    if (!name) return;
    if (!selectedTechnologies.some(item => item.toLowerCase() === name.toLowerCase())) {
      change('technologies', [...selectedTechnologies, name].join(', '));
    }
    setTechnologyQuery('');
  }

  useEffect(() => {
    const check = () => !dirty || window.confirm('Discard your unsaved project changes?');
    leaveCheck.current = check;
    function warnBeforeUnload(event) {
      if (dirty) { event.preventDefault(); event.returnValue = ''; }
    }
    window.addEventListener('beforeunload', warnBeforeUnload);
    return () => {
      if (leaveCheck.current === check) leaveCheck.current = null;
      window.removeEventListener('beforeunload', warnBeforeUnload);
    };
  }, [dirty, leaveCheck]);

  function change(field, value) {
    setDraft(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: '' }));
  }

  useEffect(() => {
    if (!Object.values(errors).some(Boolean)) return;
    const invalid = formRef.current?.querySelector('[aria-invalid="true"]');
    let panel = invalid?.closest('details');
    while (panel) {
      panel.open = true;
      panel = panel.parentElement?.closest('details');
    }
    invalid?.focus();
  }, [errors]);

  function imageBusy(id, busy) {
    setProcessing(current => ({ ...current, [id]: busy }));
  }

  async function selectVideo(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setVideoError('');
    const { videoFile, ...otherData } = draft;
    const estimatedBytes = new Blob([JSON.stringify(otherData)]).size + 4 * Math.ceil(file.size / 3) + 1024;
    if (estimatedBytes > 12 * 1024 * 1024) {
      setVideoError('This video and the other project data exceed the 12 MB storage budget. Use a smaller video or a hosted URL.');
      return;
    }
    imageBusy('video', true);
    try { change('videoFile', await readVideo(file)); }
    catch (error) { setVideoError(error.message); }
    finally { imageBusy('video', false); }
  }

  function changeGallery(field, update) {
    setDraft(current => ({ ...current, [field]: typeof update === 'function' ? update(current[field]) : update }));
  }

  function submit(event) {
    event.preventDefault();
    const technologies = [...new Set([...draft.technologies.split(','), technologyQuery].map(item => item.trim()).filter(Boolean))];
    const summary = draft.summary.trim();
    const nextErrors = {};
    if (!draft.name.trim()) nextErrors.name = 'Enter a project name.';
    if (!summary) nextErrors.summary = 'Enter a short summary.';
    else if (summary.split(/\s+/).length > 250) nextErrors.summary = 'Use 250 words or fewer.';
    if (!technologies.length) nextErrors.technologies = 'Enter at least one technology.';
    for (const field of ['demoUrl', 'sourceUrl', 'videoUrl']) {
      if (draft[field].trim() && !isWebUrl(draft[field].trim())) nextErrors[field] = 'Enter a valid http:// or https:// URL.';
    }
    const screenshots = cleanGallery(draft.screenshots);
    const value = {
      ...draft, name: draft.name.trim(), summary, description: draft.description.trim(),
      problem: draft.problem.trim(), solution: draft.solution.trim(),
      technologies, technologyIcons: technologies.map(name => ({
        name, iconData: skills.find(skill => skill.name.toLowerCase() === name.toLowerCase())?.iconData
          || project?.technologyIcons?.find(item => item.name.toLowerCase() === name.toLowerCase())?.iconData || ''
      })), demoUrl: draft.demoUrl.trim(), sourceUrl: draft.sourceUrl.trim(),
      videoUrl: draft.videoUrl.trim(), screenshots,
      architectureImages: cleanGallery(draft.architectureImages),
      workflowImages: cleanGallery(draft.workflowImages),
      features: draft.features.split(/\r?\n/).map(item => item.trim()).filter(Boolean)
    };
    // Realtime Database limits individual SDK writes to 16 MB.
    if (new Blob([JSON.stringify(value)]).size > 12 * 1024 * 1024) {
      nextErrors.media = 'Project data is over 12 MB. Reduce media size or use a hosted video URL.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    onSave(value);
  }

  function cancel() {
    if (leaveCheck.current && !leaveCheck.current()) return;
    leaveCheck.current = null;
    onCancel();
  }

  return <form ref={formRef} className="project-form" onSubmit={submit} noValidate>
    <p className="project-form-intro">Start with the overview. Open the other sections as you need them.</p>
    {Object.values(errors).some(Boolean) && <p className="field-error" role="alert">Please review the highlighted fields or storage message before saving.</p>}
    <FormSection title="Project overview" description="Name, summary and description" open>
    <TextField label="Project name" value={draft.name} error={errors.name} onChange={event => change('name', event.target.value)} required />
    <TextArea label="Short summary" value={draft.summary} wordLimit={250} error={errors.summary} onChange={event => change('summary', event.target.value)} required />
    <TextArea label="Project description (optional)" value={draft.description} onChange={event => change('description', event.target.value)} />
    </FormSection>
    <FormSection title="Problem and solution" description="Explain the motivation and your approach">
      <TextArea label="Problem (optional)" value={draft.problem} hint="What problem were you trying to solve?" onChange={event => change('problem', event.target.value)} />
      <TextArea label="Solution (optional)" value={draft.solution} hint="How does your project solve it?" onChange={event => change('solution', event.target.value)} />
    </FormSection>
    <FormSection title="Technologies and key features" description="Choose logos and list the main features">
    <div className="project-technologies">
      <TextField label="Technologies" value={technologyQuery} hint="Type to find a saved skill, or add a new technology."
        error={errors.technologies} onChange={event => setTechnologyQuery(event.target.value)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ',') { event.preventDefault(); addTechnology(technologyQuery); }
        }} />
      {skillsError && <small className="field-hint">{skillsError}</small>}
      <details className="technology-browser"><summary>Browse technology logos</summary>
        <div className="technology-chips">{availableSkills.filter(skill => !selectedTechnologies.some(name => name.toLowerCase() === skill.name.toLowerCase())).map(skill =>
          <button type="button" className="secondary-action" key={skill.name} onClick={() => addTechnology(skill.name)}>
            <TechnologyIcon name={skill.name} iconData={skill.iconData} /> {skill.name}
          </button>)}</div>
      </details>
      {!!suggestions.length && <ul className="technology-suggestions">{suggestions.map(skill =>
        <li key={skill.name}><button type="button" className="secondary-action" onClick={() => addTechnology(skill.name)}>
          <TechnologyIcon name={skill.name} iconData={skill.iconData} />{skill.name}
        </button></li>)}</ul>}
      {technologyQuery.trim() && !availableSkills.some(skill => skill.name.toLowerCase() === technologyQuery.trim().toLowerCase()) &&
        <button type="button" className="secondary-action" onClick={() => addTechnology(technologyQuery)}>Add “{technologyQuery.trim()}”</button>}
      <div className="selected-technologies">
      <strong>Selected technologies</strong>
      {selectedTechnologies.length === 0 && <small>No technologies selected yet.</small>}
      <div className="technology-chips">{selectedTechnologies.map((name, index) => {
        const skill = skills.find(item => item.name.toLowerCase() === name.toLowerCase());
        const savedIcon = project?.technologyIcons?.find(item => item.name.toLowerCase() === name.toLowerCase())?.iconData;
        return <span className="technology-chip" key={name}>
          <TechnologyIcon name={name} iconData={skill?.iconData || savedIcon} />{name}
          <button type="button" aria-label={`Remove ${name}`} onClick={() => change('technologies', selectedTechnologies.filter((_, i) => i !== index).join(', '))}>×</button>
        </span>;
      })}</div></div>
    </div>
    <TextArea label="Key features" value={draft.features} onChange={event => change('features', event.target.value)}
      hint="Enter one feature per line. Each line appears as a separate feature." />
    </FormSection>
    <FormSection title="Links and demo video" description="Repository, live demo and optional MP4">
    <TextField label="Live demo URL (optional)" type="url" value={draft.demoUrl} error={errors.demoUrl} onChange={event => change('demoUrl', event.target.value)} />
    <TextField label="GitHub repository URL (optional)" type="url" value={draft.sourceUrl} error={errors.sourceUrl} hint="Paste the link to your source repository." onChange={event => change('sourceUrl', event.target.value)} />
    <TextField label="Demo video URL (optional)" type="url" value={draft.videoUrl} error={errors.videoUrl} onChange={event => change('videoUrl', event.target.value)} hint="Link to a hosted demo video." />
    <div className="form-field">
      <span className="field-label">Upload demo video (optional)</span>
      <small className="field-hint">Video shares the project’s 12 MB stored-data budget with images and text. Use a hosted URL for larger files.</small>
      <label className="file-button">Choose MP4<input type="file" accept="video/mp4,.mp4" disabled={imagesBusy} onChange={selectVideo} /></label>
      {draft.videoFile && <div className="project-video-preview">
        <video controls preload="metadata" src={draft.videoFile.data} />
        <p>{draft.videoFile.name}</p>
        <button type="button" className="secondary-action" onClick={() => change('videoFile', null)}>Remove video</button>
      </div>}
      {videoError && <small className="field-error" role="alert">{videoError}</small>}
    </div>
    </FormSection>
    <FormSection title="Images and diagrams" description="Logo, screenshots, architecture and workflow">
    <ImagePicker label="Project logo (optional)" kind="logo" showThumbnail={false} initialImage={draft.logo} onBusyChange={busy => imageBusy('logo', busy)} onChange={image => change('logo', image?.preview || '')} />
    <FormSection title={`Screenshots (${draft.screenshots.length})`} description="Upload several screens together">
      <MediaGallery title="Screenshots" singular="Screenshot" items={draft.screenshots} onChange={items => changeGallery('screenshots', items)} onBusy={imageBusy} busy={imagesBusy} bulk />
    </FormSection>
    <FormSection title={`Architecture (${draft.architectureImages.length})`} description="Add diagrams individually">
      <MediaGallery title="Architecture diagrams" singular="Architecture diagram" items={draft.architectureImages} onChange={items => changeGallery('architectureImages', items)} onBusy={imageBusy} busy={imagesBusy} />
    </FormSection>
    <FormSection title={`Workflow (${draft.workflowImages.length})`} description="Add process diagrams individually">
      <MediaGallery title="Workflow diagrams" singular="Workflow diagram" items={draft.workflowImages} onChange={items => changeGallery('workflowImages', items)} onBusy={imageBusy} busy={imagesBusy} />
    </FormSection>
    </FormSection>
    {errors.media && <p className="field-error" role="alert">{errors.media}</p>}
    <div className="project-review" aria-live="polite">
      <strong>Project summary</strong>
      <span>{draft.name.trim() || 'Untitled project'} · {selectedTechnologies.length} technologies · {draft.screenshots.length} screenshots</span>
      <small>{!draft.published ? 'Admin only' : draft.featured ? 'Portfolio and featured section' : 'Portfolio projects list'}</small>
    </div>
    <FormSection title="Portfolio visibility" description="Public visibility and featured selection" open>
      <p>Choose where this project should appear when the public portfolio is built.</p>
      <div className="visibility-options">{[
        { value: 'admin', title: 'Admin only', text: 'Keep the project here while you work on it.' },
        { value: 'listed', title: 'Portfolio projects', text: 'Include it in the public projects list.' },
        { value: 'featured', title: 'Featured projects', text: 'Include it in the projects list and highlight it in a separate featured section.' }
      ].map(option => <label className="visibility-option" key={option.value}>
        <input type="radio" name="project-visibility" checked={projectVisibility(draft) === option.value}
          onChange={() => setDraft(current => ({ ...current, ...visibilityFlags(option.value) }))} />
        <span><strong>{option.title}</strong><small>{option.text}</small></span>
      </label>)}</div>
    </FormSection>
    <div className="button-row">
      <button type="submit" disabled={busy || imagesBusy}>{busy ? 'Saving…' : 'Save project'}</button>
      <button type="button" className="secondary-action" onClick={cancel} disabled={busy}>Cancel</button>
    </div>
  </form>;
}

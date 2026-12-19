// Project presentation shared by the admin preview and public portfolio.
import { TechnologyIcon } from './technologies.jsx';
import ProjectGallery from './ProjectGallery.jsx';
import ProjectVideo from './ProjectVideo.jsx';
import { FaGithub, FaExternalLinkAlt } from 'react-icons/fa';

export function ProjectTechnologies({ project, expanded = false }) {
  return <div className={`technology-chips${expanded ? ' presentation-technologies' : ''}`}>{(project.technologies || []).map(name => {
    const icon = project.technologyIcons?.find(item => item.name === name)?.iconData;
    return <span className="technology-chip" key={name}><TechnologyIcon name={name} iconData={icon} />{name}</span>;
  })}</div>;
}

export function ProjectArtwork({ project }) {
  const initials = project.name.trim().split(/\s+/).slice(0, 2).map(word => word[0]).join('').toUpperCase();
  return <span className="project-artwork">{project.logo ? <img src={project.logo} alt="" loading="lazy" decoding="async" /> : <span aria-hidden="true">{initials}</span>}</span>;
}

export default function ProjectPresentation({ project, children, hideLinks = false }) {
  const architecture = project.architectureImages || (project.architecture ? [{ image: project.architecture }] : []);
  const workflow = project.workflowImages || (project.workflow ? [{ image: project.workflow }] : []);
  return <article className="project-presentation">
    <header className="presentation-hero">
      <ProjectArtwork project={project} />
      <div><p className="presentation-eyebrow">Project overview</p><h2>{project.name}</h2><p>{project.summary}</p></div>
    </header>
    {children}
    {!hideLinks && <div className="presentation-links">
      {project.sourceUrl && <a href={project.sourceUrl} target="_blank" rel="noreferrer"><FaGithub /> Source code</a>}
      {project.demoUrl && <a href={project.demoUrl} target="_blank" rel="noreferrer"><FaExternalLinkAlt /> Live demo</a>}
    </div>}
    {(project.description || project.problem || project.solution) && <section className="presentation-section">
      <h3>About the project</h3>
      {project.description && <p>{project.description}</p>}
      <div className="presentation-columns">
        {project.problem && <div><h4>Problem</h4><p>{project.problem}</p></div>}
        {project.solution && <div><h4>Solution</h4><p>{project.solution}</p></div>}
      </div>
    </section>}
    {!!project.technologies?.length && <section className="presentation-section"><h3>Technology stack</h3><ProjectTechnologies project={project} expanded /></section>}
    {!!project.features?.length && <section className="presentation-section"><h3>Key features</h3>
      <ul className="project-feature-list">{project.features.map((feature, index) => <li key={index}>{feature}</li>)}</ul>
    </section>}
    {!!(architecture.length || workflow.length) && <div className="presentation-section presentation-diagrams">
      {!!architecture.length && <ProjectGallery title="Architecture" items={architecture} />}
      {!!workflow.length && <ProjectGallery title="Workflow" items={workflow} />}
    </div>}
    {!!project.screenshots?.length && <div className="presentation-section"><ProjectGallery title="Screenshots" items={project.screenshots} /></div>}
    <ProjectVideo file={project.videoFile} url={project.videoUrl} poster={project.screenshots?.[0]?.image} />
  </article>;
}

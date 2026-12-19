// Displays published projects in the order selected in the admin workspace.
import { useState } from 'react';
import { sortProjects, withProjectOrders } from './projectOrder.js';
import ProjectPresentation, { ProjectArtwork, ProjectTechnologies } from './ProjectPresentation.jsx';
import Modal from '../admin/components/Modal.jsx';
import { FaGithub } from 'react-icons/fa';

export default function PortfolioProjects({ projects }) {
  const [selected, setSelected] = useState(null);
  const ordered = sortProjects(withProjectOrders(projects)).filter(project => project.published);
  const featured = ordered.filter(project => project.featured);
  if (!ordered.length) return null;

  function cards(items) {
    return <div className="portfolio-project-grid">{items.map(project => <article className="portfolio-project-card" key={project.id}>
      <button type="button" className="portfolio-card-content" onClick={() => setSelected(project)}>
      <ProjectArtwork project={project} />
      <strong>{project.name}</strong>
      <span>{project.summary}</span>
      <ProjectTechnologies project={{ ...project, technologies: (project.technologies || []).slice(0, 4) }} />
      <span className="portfolio-details-label">View details →</span>
      </button>
      {project.sourceUrl && <a className="portfolio-code-link" href={project.sourceUrl} target="_blank" rel="noreferrer"><FaGithub aria-hidden="true" /> See code on GitHub ↗</a>}
    </article>)}</div>;
  }

  return <section className="portfolio-projects">
    {featured.length > 0 && <><h2>Featured projects</h2>{cards(featured)}</>}
    <h2>Projects</h2>{cards(ordered)}
    {selected && <Modal title="Project details" className="workspace-preview" historyEntry onClose={() => setSelected(null)}>
      <ProjectPresentation project={selected} />
    </Modal>}
  </section>;
}

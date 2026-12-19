// Compact ordered gallery for project details and future public portfolio pages.
import { useState } from 'react';
import Modal from '../admin/components/Modal.jsx';

export default function ProjectGallery({ title, items }) {
  const [active, setActive] = useState(null);
  if (!items?.length) return null;
  const isDiagram = title === 'Architecture' || title === 'Workflow';
  return <section className={`project-gallery-section ${isDiagram ? 'diagram-gallery' : 'screenshot-gallery'}`}>
    <div className="gallery-heading"><h2>{title}</h2><span>{items.length} {items.length === 1 ? 'image' : 'images'}</span></div>
    <div className="project-gallery">{items.map((item, index) => <figure key={item.id || index}>
      <button type="button" className="gallery-image-button" onClick={() => setActive(index)} aria-label={`View ${title} image ${index + 1}`}>
        <img src={item.thumbnail || item.image} loading="lazy" alt={item.caption || `${title} ${index + 1}`} />
      </button>
      <figcaption><strong>{title === 'Screenshots' ? 'Screenshot' : title} {index + 1}</strong>
        {item.caption && <span>{item.caption}</span>}</figcaption>
    </figure>)}</div>
    {active !== null && items[active] && <Modal title={`${title} · ${active + 1} of ${items.length}`} className="gallery-viewer" historyEntry onClose={() => setActive(null)}>
      <img src={items[active].image} alt={items[active].caption || `${title} ${active + 1}`} />
      {items[active].caption && <p>{items[active].caption}</p>}
      <div className="button-row">
        <button type="button" className="secondary-action" disabled={active === 0} onClick={() => setActive(active - 1)}>Previous</button>
        <button type="button" className="secondary-action" disabled={active === items.length - 1} onClick={() => setActive(active + 1)}>Next</button>
      </div>
    </Modal>}
  </section>;
}

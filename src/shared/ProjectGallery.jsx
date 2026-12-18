// Compact ordered gallery for project details and future public portfolio pages.
import { useState } from 'react';
import Modal from '../admin/components/Modal.jsx';

export default function ProjectGallery({ title, items }) {
  const [active, setActive] = useState(null);
  if (!items?.length) return null;
  return <section className="project-gallery-section"><h2>{title}</h2>
    <div className="project-gallery">{items.map((item, index) => <figure key={item.id || index}>
      <button type="button" className="gallery-image-button" onClick={() => setActive(index)} aria-label={`View ${title} image ${index + 1}`}>
        <img src={item.image} loading="lazy" alt={item.caption || `${title} ${index + 1}`} />
      </button>
      {item.caption && <figcaption>{item.caption}</figcaption>}
    </figure>)}</div>
    {active !== null && items[active] && <Modal title={`${title} · ${active + 1} of ${items.length}`} className="gallery-viewer" onClose={() => setActive(null)}>
      <img src={items[active].image} alt={items[active].caption || `${title} ${active + 1}`} />
      {items[active].caption && <p>{items[active].caption}</p>}
      <div className="button-row">
        <button type="button" className="secondary-action" disabled={active === 0} onClick={() => setActive(active - 1)}>Previous</button>
        <button type="button" className="secondary-action" disabled={active === items.length - 1} onClick={() => setActive(active + 1)}>Next</button>
      </div>
    </Modal>}
  </section>;
}

// Public skills come from a flat, published-only projection.
import { useEffect, useState } from 'react';
import { readPublishedPath } from './db.js';
import { TechnologyIcon } from './technologies.jsx';

export default function PortfolioSkills() {
  const [skills, setSkills] = useState([]);
  useEffect(() => {
    let active = true;
    readPublishedPath('publicSkills').then(result => {
      if (active && !result.error) setSkills(Object.entries(result.data || {})
        .map(([id, skill]) => ({ ...skill, id }))
        .filter(skill => skill.published)
        .sort((a, b) => (a.groupOrder || 0) - (b.groupOrder || 0) || (a.order || 0) - (b.order || 0) || a.name.localeCompare(b.name)));
    });
    return () => { active = false; };
  }, []);
  if (!skills.length) return null;

  const groups = new Map();
  for (const skill of skills) {
    const label = skill.groupName || '';
    if (!groups.has(label)) groups.set(label, []);
    groups.get(label).push(skill);
  }
  return <section className="portfolio-skills">
    <h2>Skills</h2>
    <div className="portfolio-skills-groups">
      {[...groups].map(([label, entries]) => <div className="portfolio-skill-group" key={label || 'individual'}>
        {label && <h3>{label}</h3>}
        <ul className="portfolio-skill-list">{entries.map(skill => <li key={skill.id} title={skill.note || skill.name}>
          <TechnologyIcon name={skill.name} iconData={skill.iconData} /><span>{skill.name}</span>
        </li>)}</ul>
      </div>)}
    </div>
  </section>;
}

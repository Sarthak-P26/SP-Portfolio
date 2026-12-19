// Load compact published education entries for the public portfolio.
import { useEffect, useState } from 'react';
import { readPath } from './db.js';
import EducationCard from './EducationCard.jsx';

export default function PortfolioEducation() {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    let active = true;
    readPath('education').then(result => {
      if (active && !result.error) setEntries(Object.entries(result.data || {})
        .map(([id, entry]) => ({ ...entry, id })).filter(entry => entry.published)
        .sort((a, b) => (a.order || 0) - (b.order || 0)));
    });
    return () => { active = false; };
  }, []);
  if (!entries.length) return null;
  return <section className="portfolio-education"><h2>Education</h2>
    <div className="education-list">{entries.map(entry => <EducationCard key={entry.id} entry={entry} />)}</div>
  </section>;
}

// Search saved skills and built-in technologies with reusable selection chips.
import { useState } from 'react';
import { X } from 'lucide-react';
import { technologyLogos, TechnologyIcon } from '../../shared/technologies.jsx';

export function technologyOptions(saved = []) {
  const options = [];
  for (const item of saved) {
    if (item.name && !options.some(option => option.key === item.key)) options.push(item);
  }
  for (const name of Object.keys(technologyLogos)) {
    if (!options.some(option => option.name.toLowerCase() === name.toLowerCase())) options.push({ key: `builtin:${name}`, name });
  }
  return options;
}

export function technologyChoice(key, options) {
  return options.find(item => item.key === key) ||
    (key.startsWith('custom:') ? { key, name: key.slice(7) } :
      key.startsWith('builtin:') ? { key, name: key.slice(8) } : null);
}

export function TechnologyPicker({ label = 'Related skills', options, selected = [], onChange, error, query: suppliedQuery, onQueryChange, single = false }) {
  const [localQuery, setLocalQuery] = useState('');
  const [picked, setPicked] = useState('');
  const query = suppliedQuery ?? localQuery;
  const setQuery = onQueryChange || setLocalQuery;
  const text = query.trim();
  const chosen = selected.map(key => technologyChoice(key, options)).filter(Boolean);
  const matches = text ? options.filter((item, index) => item.name.toLowerCase().includes(text.toLowerCase()) &&
    options.findIndex(other => other.name.toLowerCase() === item.name.toLowerCase()) === index &&
    !chosen.some(choice => choice.name.toLowerCase() === item.name.toLowerCase())).slice(0, 8) : [];
  const existing = options.find(item => item.name.toLowerCase() === text.toLowerCase());
  const alreadyChosen = chosen.some(item => item.name.toLowerCase() === text.toLowerCase());
  function add(key) {
    if (single) {
      const name = technologyChoice(key, options)?.name || text;
      setPicked(name); setQuery(name); return;
    }
    onChange([...selected, key]); setQuery('');
  }
  function addText() { if (text && !alreadyChosen) add(existing?.key || `custom:${text}`); }
  return <div className="technology-picker">
    <label htmlFor={`technology-search-${label.replace(/\W/g, '').toLowerCase()}`}>{label}</label>
    <input id={`technology-search-${label.replace(/\W/g, '').toLowerCase()}`} value={query}
      placeholder="Type a skill or technology" autoComplete="off" aria-invalid={Boolean(error)}
      onChange={event => { setPicked(''); setQuery(event.target.value); }} onKeyDown={event => {
        if (event.key === 'Enter' || (!single && event.key === ',')) { event.preventDefault(); if (!single) addText(); }
      }} />
    {!!matches.length && (!single || picked !== query) && <ul className="technology-picker-results">{matches.map(item => <li key={item.key}>
      <button type="button" onClick={() => add(item.key)}><TechnologyIcon name={item.name} iconData={item.iconData} />{item.name}</button>
    </li>)}</ul>}
    {!single && text && !existing && !alreadyChosen && <button type="button" className="secondary-action" onClick={addText}>Add “{text}”</button>}
    <div className="technology-picker-chips">{selected.map(key => {
      const item = technologyChoice(key, options);
      return <span className="technology-picker-chip" key={key}>
        {item ? <><TechnologyIcon name={item.name} iconData={item.iconData} />{item.name}</> : 'Removed skill'}
        <button type="button" className="icon-only-button" aria-label={`Remove ${item?.name || 'skill'}`} title={`Remove ${item?.name || 'skill'}`} onClick={() => onChange(selected.filter(value => value !== key))}><X aria-hidden="true" /></button>
      </span>;
    })}</div>
    {error && <small className="field-error">{error}</small>}
  </div>;
}

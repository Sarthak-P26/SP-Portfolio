import { Search } from 'lucide-react';

export default function SearchField({ label, className = '', ...props }) {
  return <label className={`ui-search-field ${className}`.trim()}>
    <span className="ui-search-label">{label}</span>
    <Search size={16} aria-hidden="true" />
    <input type="search" aria-label={label} {...props} />
  </label>;
}

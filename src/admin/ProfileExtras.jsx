import React, { useLayoutEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Button, Chip } from './dashboard/primitives.jsx';
import { wordCount } from './formValues.js';

const suggestions = ['Software Developer', 'Data Analyst', 'Full-stack Developer', 'Python Developer'];

export function GrowingAbout({ value, onChange }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const node = ref.current;
    function fit() {
      if (!node) return;
      node.style.height = 'auto';
      node.style.height = `${node.scrollHeight}px`;
    }
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [value]);
  const words = wordCount(value);
  return <div className="form-field"><label htmlFor="about-paragraph">About</label>
    <textarea ref={ref} id="about-paragraph" rows={6} value={value} onChange={onChange} />
    <small className="field-hint">Write a little about yourself. 60-120 words reads best.</small>
    <small className="word-count">{words} words</small>
  </div>;
}

export function RoleChips({ roles, onChange }) {
  const [draft, setDraft] = useState('');
  function add(value) {
    const role = value.trim().slice(0, 40);
    if (!role || roles.length >= 5 || roles.some(item => item.toLowerCase() === role.toLowerCase())) return;
    onChange([...roles, role]); setDraft('');
  }
  return <div className="form-field"><label htmlFor="desired-role">Roles I'm looking for (optional)</label>
    <div className="about-role-list">{roles.map(role => <Chip key={role}>{role}
      <button type="button" className="icon-only-button" aria-label={`Remove ${role}`} title={`Remove ${role}`} onClick={() => onChange(roles.filter(item => item !== role))}><X aria-hidden="true" /></button>
    </Chip>)}</div>
    <div className="about-role-list"><input id="desired-role" value={draft} maxLength={40} disabled={roles.length >= 5}
      onChange={event => setDraft(event.target.value)} onKeyDown={event => {
        if (event.key === 'Enter') { event.preventDefault(); add(draft); }
      }} /><Button disabled={!draft.trim() || roles.length >= 5} onClick={() => add(draft)}>Add role</Button></div>
    <small className="field-hint">Up to 5 roles, 40 characters each.</small>
    <div className="about-role-list">{suggestions.filter(role => !roles.some(item => item.toLowerCase() === role.toLowerCase()))
      .map(role => <Button key={role} variant="ghost" disabled={roles.length >= 5} onClick={() => add(role)}>{role}</Button>)}</div>
  </div>;
}

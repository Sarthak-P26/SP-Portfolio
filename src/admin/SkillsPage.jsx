// Manages skill groups and their nested skill items in Realtime Database.
import { useEffect, useState } from 'react';
import { pushItem, readPath, removePath, writePath } from '../shared/db.js';
import TextField from './components/TextField.jsx';
import Toggle from './components/Toggle.jsx';
import Modal from './components/Modal.jsx';
import ConfirmDialog from './components/ConfirmDialog.jsx';
import CustomIconPicker from './components/CustomIconPicker.jsx';
import Toast from './components/Toast.jsx';
import SkillActions from './components/SkillActions.jsx';
import { nextOrder } from '../shared/nextOrder.js';
import { TechnologyIcon } from '../shared/technologies.jsx';
import { TechnologyPicker, technologyOptions } from './components/TechnologyPicker.jsx';
import TechnologyLibrary from './components/TechnologyLibrary.jsx';

function sortGroups(data) {
  return Object.entries(data || {}).map(([id, group]) => ({ ...group, id, items: Object.entries(group.items || {}).map(([itemId, item]) => ({ ...item, id: itemId })).sort((a, b) => (a.order || 0) - (b.order || 0)) })).sort((a, b) => (a.order || 0) - (b.order || 0));
}
export default function SkillsPage() {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [groupName, setGroupName] = useState('');
  const [skillDraft, setSkillDraft] = useState({ name: '', note: '', iconData: '', order: 0, published: true, groupId: '' });
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [libraryItems, setLibraryItems] = useState([]);
  useEffect(() => { readPath('skills').then(result => { if (result.error) setToast({ type: 'error', message: result.error }); else setGroups(sortGroups(result.data)); setLoading(false); }); }, []);
  function notify(type, message) { setToast({ type, message }); }
  function openGroup(group = null) { setGroupName(group?.name || ''); setModal({ type: 'group', group }); }
  function openSkill(group = null, skill = null) { setSkillDraft(skill ? { ...skill, groupId: group.id } : { name: '', note: '', iconData: '', order: nextOrder(group?.items || []), published: true, groupId: group?.id || '' }); setModal({ type: 'skill', group, skill }); }
  async function saveGroup(event) {
    event.preventDefault();
    if (!groupName.trim()) { notify('error', 'Group name is required.'); return; }
    setBusy(true);
    const group = modal.group;
    const order = nextOrder(groups);
    const result = group ? await writePath(`skills/${group.id}/name`, groupName.trim()) : await pushItem('skills', { name: groupName.trim(), order, published: true, items: {} });
    if (result.error) notify('error', result.error);
    else {
      if (group) setGroups(current => current.map(item => item.id === group.id ? { ...item, name: groupName.trim() } : item));
      else setGroups(current => [...current, { id: result.data, name: groupName.trim(), order, published: true, items: [] }]);
      notify('success', group ? 'Group renamed.' : 'Group added.'); setModal(null);
    }
    setBusy(false);
  }
  async function saveSkill(event) {
    event.preventDefault();
    const name = skillDraft.name.trim();
    if (!name) { notify('error', 'Skill name is required.'); return; }
    const words = skillDraft.note.trim() ? skillDraft.note.trim().split(/\s+/).length : 0;
    if (words > 20) { notify('error', 'Skill note must be 20 words or fewer.'); return; }
    setBusy(true);
    const oldGroup = modal.group;
    let targetGroupId = skillDraft.groupId || groups.find(group => group.name === 'Skills')?.id;
    if (!targetGroupId) {
      const order = nextOrder(groups);
      const created = await pushItem('skills', { name: 'Skills', order, published: true });
      if (created.error) { notify('error', created.error); setBusy(false); return; }
      targetGroupId = created.data;
      setGroups(current => [...current, { id: targetGroupId, name: 'Skills', order, published: true, items: [] }]);
    }
    const existing = modal.skill;
    const targetGroup = groups.find(group => group.id === targetGroupId);
    const order = !existing && !skillDraft.groupId ? nextOrder(targetGroup?.items || []) : Number(skillDraft.order) || 0;
    const value = { name, note: skillDraft.note.trim(), iconData: skillDraft.iconData || '', order, published: Boolean(skillDraft.published) };
    let result;
    let newId = existing?.id;
    if (existing && targetGroupId === oldGroup.id) result = await writePath(`skills/${oldGroup.id}/items/${existing.id}`, value);
    else {
      result = await pushItem(`skills/${targetGroupId}/items`, value);
      if (!result.error) { newId = result.data; if (existing && oldGroup) { const removed = await removePath(`skills/${oldGroup.id}/items/${existing.id}`); if (removed.error) result = removed; } }
    }
    if (result.error) notify('error', result.error);
    else {
      const saved = { ...value, id: newId };
      setGroups(current => current.map(group => {
        let items = group.items;
        if (existing && group.id === oldGroup?.id) items = items.filter(item => item.id !== existing.id);
        if (group.id === targetGroupId) items = [...items.filter(item => item.id !== newId), saved].sort((a, b) => a.order - b.order);
        return { ...group, items };
      }));
      notify('success', existing ? 'Skill updated.' : 'Skill added.'); setModal(null);
    }
    setBusy(false);
  }
  async function togglePublished(group, skill = null) {
    const path = skill ? `skills/${group.id}/items/${skill.id}/published` : `skills/${group.id}/published`;
    const result = await writePath(path, !(skill ? skill.published : group.published));
    if (result.error) notify('error', result.error);
    else {
      setGroups(current => current.map(item => item.id !== group.id ? item : skill ? { ...item, items: item.items.map(child => child.id === skill.id ? { ...child, published: !child.published } : child) } : { ...item, published: !item.published }));
      const name = skill ? skill.name : group.name;
      const visible = skill ? skill.published : group.published;
      notify('success', `${name} ${visible ? 'hidden from' : 'shown on'} the public site.`);
    }
  }
  async function moveGroup(index, direction) {
    const reordered = [...groups]; const target = index + direction;
    if (target < 0 || target >= reordered.length) return;
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const next = reordered.map((group, order) => ({ ...group, order }));
    const writes = await Promise.all(next.map(group => writePath(`skills/${group.id}/order`, group.order)));
    const error = writes.find(item => item.error);
    if (error) notify('error', error.error); else { setGroups(next); notify('success', 'Group order saved.'); }
  }
  async function moveSkill(group, index, direction) {
    const items = [...group.items]; const target = index + direction;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    const next = items.map((item, order) => ({ ...item, order }));
    const writes = await Promise.all(next.map(item => writePath(`skills/${group.id}/items/${item.id}/order`, item.order)));
    const error = writes.find(item => item.error);
    if (error) notify('error', error.error); else { setGroups(current => current.map(entry => entry.id === group.id ? { ...entry, items: next } : entry)); notify('success', 'Skill order saved.'); }
  }
  async function deleteConfirmed() {
    setBusy(true);
    const result = confirm.type === 'group' ? await removePath(`skills/${confirm.group.id}`) : await removePath(`skills/${confirm.group.id}/items/${confirm.skill.id}`);
    if (result.error) notify('error', result.error);
    else {
      setGroups(current => current.filter(group => confirm.type === 'group' ? group.id !== confirm.group.id : true).map(group => confirm.type === 'skill' && group.id === confirm.group.id ? { ...group, items: group.items.filter(item => item.id !== confirm.skill.id) } : group));
      notify('success', confirm.type === 'group' ? 'Group and its skills deleted.' : 'Skill deleted.');
    }
    setConfirm(null); setBusy(false);
  }
  if (loading) return <section><h1>Skills</h1><p role="status">Loading skills…</p></section>;
  return <section className="skills-page"><div className="section-heading"><h1>Skills</h1><div className="button-row"><button type="button" onClick={() => openSkill()}>Add skill</button><button type="button" className="secondary-action" onClick={() => openGroup()}>Add group</button></div></div>

    {groups.length === 0 ? <p>Add a skill to get started. Groups are optional.</p> : <div className="skill-groups">{groups.map((group, groupIndex) => <article className="skill-group-card" key={group.id}>
      <header className="skill-group-header">
        <div className="skill-group-title"><h2>{group.name}</h2><span className="count-badge">{group.items.length}</span>{!group.published && <small className="visibility-label">Hidden group</small>}</div>
        <SkillActions name={group.name} actions={[
          { label: 'Rename group', run: () => openGroup(group) },
          { label: group.published ? 'Hide group' : 'Show group', run: () => togglePublished(group) },
          { label: 'Move up', disabled: groupIndex === 0, run: () => moveGroup(groupIndex, -1) },
          { label: 'Move down', disabled: groupIndex === groups.length - 1, run: () => moveGroup(groupIndex, 1) },
          { label: 'Delete group', danger: true, run: () => setConfirm({ type: 'group', group }) }
        ]} />
      </header>
      {group.items.length === 0 ? <p>No skills in this group.</p> : <ul className="skill-list">{group.items.map((skill, index) => <li key={skill.id}>
        <div className="skill-item-info">
          <span className="skill-icon"><TechnologyIcon name={skill.name} iconData={skill.iconData} /></span>
          <div className="skill-item-copy"><strong>{skill.name}</strong>{skill.note && <small>{skill.note}</small>}{(!skill.published || !group.published) && <small className="visibility-label">{!skill.published ? 'Hidden from site' : 'Hidden by group'}</small>}</div>
        </div>
        <div className="skill-row-actions"><button className="secondary-action" type="button" aria-label={`Edit ${skill.name}`} onClick={() => openSkill(group, skill)}>Edit</button>
          <SkillActions name={skill.name} actions={[
            { label: skill.published ? 'Hide skill' : 'Show skill', run: () => togglePublished(group, skill) },
            { label: 'Move up', disabled: index === 0, run: () => moveSkill(group, index, -1) },
            { label: 'Move down', disabled: index === group.items.length - 1, run: () => moveSkill(group, index, 1) },
            { label: 'Delete skill', danger: true, run: () => setConfirm({ type: 'skill', group, skill }) }
          ]} />
        </div>
      </li>)}</ul>}
      <button className="secondary-action skill-add" type="button" onClick={() => openSkill(group)}>+ Add skill</button>
    </article>)}</div>}
    <details className="technology-library-section"><summary>Technology library</summary>
      <TechnologyLibrary onOptionsChange={setLibraryItems} />
    </details>
    {modal?.type === 'group' && <Modal title={modal.group ? 'Rename group' : 'Add group'} onClose={() => setModal(null)}><form onSubmit={saveGroup}><TextField label="Group name" value={groupName} onChange={event => setGroupName(event.target.value)} required hint="For example: Programming Languages." /><div className="button-row"><button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save group'}</button><button type="button" className="secondary-action" onClick={() => setModal(null)}>Cancel</button></div></form></Modal>}
    {modal?.type === 'skill' && <Modal title={modal.skill ? 'Edit skill' : 'Add skill'} onClose={() => setModal(null)}><form onSubmit={saveSkill}><TechnologyPicker label="Skill name" options={technologyOptions(libraryItems)} single
        query={skillDraft.name} onQueryChange={name => setSkillDraft(current => ({ ...current, name }))} />
      {skillDraft.name.trim() && <span className="certificate-skill-name"><TechnologyIcon name={skillDraft.name.trim()} iconData={skillDraft.iconData} />{skillDraft.name}</span>}
      <TextField label="Note (optional)" value={skillDraft.note} onChange={event => setSkillDraft(current => ({ ...current, note: event.target.value.replace(/[\r\n]+/g, ' ') }))} hint="One line about what you built with it, up to 20 words." /><details className="skill-optional"><summary>Custom icon (optional)</summary><p>Icons appear beside the skill name. Upload one here to replace the letter badge.</p><CustomIconPicker value={skillDraft.iconData} onChange={iconData => setSkillDraft(current => ({ ...current, iconData }))} /></details><TextField label="Order number" type="number" value={skillDraft.order} onChange={event => setSkillDraft(current => ({ ...current, order: event.target.value }))} hint="Smaller numbers appear first." /><div className="form-field"><label htmlFor="skill-group-select">Group</label><select id="skill-group-select" value={skillDraft.groupId} onChange={event => setSkillDraft(current => ({ ...current, groupId: event.target.value }))}><option value="">Default Skills group</option>{groups.map(group => <option value={group.id} key={group.id}>{group.name}</option>)}</select></div><Toggle label="Show skill on public site" checked={skillDraft.published} onChange={event => setSkillDraft(current => ({ ...current, published: event.target.checked }))} hint="The group must also be visible for this skill to appear." /><div className="button-row"><button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save skill'}</button><button type="button" className="secondary-action" onClick={() => setModal(null)}>Cancel</button></div></form></Modal>}
    {confirm && <ConfirmDialog title={confirm.type === 'group' ? 'Delete skill group?' : 'Delete skill?'} description={confirm.type === 'group' ? `This will delete “${confirm.group.name}” and its ${confirm.group.items.length} skill${confirm.group.items.length === 1 ? '' : 's'}. This cannot be undone.` : `Delete “${confirm.skill.name}”? This cannot be undone.`} onCancel={() => setConfirm(null)} onConfirm={deleteConfirmed} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}


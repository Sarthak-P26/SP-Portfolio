// Manages skills in optional admin groups and maintains their public index.
import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useUnsavedWork } from '../shared/useUnsavedWork.js';
import { readPath, writePaths } from '../shared/db.js';
import { createId } from '../shared/createId.js';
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
import { publishedSkillUpdates, sortSkillGroups } from '../shared/skills.js';
import PageHeader from './components/PageHeader.jsx';

function isIndividualGroup(group) {
  return ['skills', 'individual skills'].includes(String(group?.name || '').trim().toLowerCase());
}
export default function SkillsPage({ startAdding }) {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModalState] = useState(null);
  const setModal = useCallback(value => {
    setModalState(value);
    if (value === null && startAdding) window.location.hash = '/skills';
  }, [startAdding]);
  const [groupName, setGroupName] = useState('');
  const [skillDraft, setSkillDraft] = useState({ name: '', note: '', iconData: '', order: 0, published: true, groupId: '' });
  const initialSkill = useRef('');
  useUnsavedWork(modal?.type === 'group' ? groupName !== (modal.group?.name || '') :
    modal?.type === 'skill' && JSON.stringify(skillDraft) !== initialSkill.current);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState(null);
  const [libraryItems, setLibraryItems] = useState([]);
  async function persistSkillChanges(changes, nextGroups) {
    const currentPublic = await readPath('publicSkills');
    if (currentPublic.error) return currentPublic;
    const projection = publishedSkillUpdates(currentPublic.data, nextGroups);
    return writePaths({ ...changes, ...projection });
  }
  async function load() {
    const result = await readPath('skills');
    if (result.error) { setToast({ type: 'error', message: result.error }); setLoading(false); return; }
    const nextGroups = sortSkillGroups(result.data);
    setGroups(nextGroups);
    const currentPublic = await readPath('publicSkills');
    if (currentPublic.error) setToast({ type: 'error', message: `Could not check the public skills list. ${currentPublic.error}` });
    else {
      const projection = publishedSkillUpdates(currentPublic.data, nextGroups);
      if (Object.keys(projection).length) {
        const saved = await writePaths(projection);
        if (saved.error) setToast({ type: 'error', message: `Could not sync published skills to the portfolio. ${saved.error}` });
      }
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);
  function notify(type, message) { setToast({ type, message }); }
  function openGroup(group = null) { setGroupName(group?.name || ''); setModal({ type: 'group', group }); }
  function openSkill(group = null, skill = null) {
    const draft = skill ? { ...skill, groupId: isIndividualGroup(group) ? '' : group.id } : { name: '', note: '', iconData: '', order: nextOrder(group?.items || []), published: true, groupId: isIndividualGroup(group) ? '' : group?.id || '' };
    initialSkill.current = JSON.stringify(draft);
    setSkillDraft(draft);
    setModal({ type: 'skill', group, skill });
  }
  useEffect(() => {
    if (startAdding && !loading) openSkill();
  }, [startAdding, loading]);
  async function saveGroup(event) {
    event.preventDefault();
    if (!groupName.trim()) { notify('error', 'Group name is required.'); return; }
    setBusy(true);
    const group = modal.group;
    const order = group ? group.order : nextOrder(groups);
    const id = group?.id || createId();
    const nextGroups = group
      ? groups.map(item => item.id === id ? { ...item, name: groupName.trim() } : item)
      : [...groups, { id, name: groupName.trim(), order, published: true, items: [] }];
    const changes = group
      ? { [`skills/${id}/name`]: groupName.trim() }
      : { [`skills/${id}`]: { name: groupName.trim(), order, published: true, items: {} } };
    const result = await persistSkillChanges(changes, nextGroups);
    if (result.error) notify('error', result.error);
    else {
      setGroups(nextGroups);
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
    let nextGroups = [...groups];
    const changes = {};
    let createdIndividualGroup = false;
    let targetGroupId = skillDraft.groupId || groups.find(isIndividualGroup)?.id;
    if (!targetGroupId) {
      targetGroupId = createId();
      const order = nextOrder(groups);
      nextGroups.push({ id: targetGroupId, name: 'Individual skills', order, published: true, items: [] });
      createdIndividualGroup = true;
    }
    const existing = modal.skill;
    const targetGroup = nextGroups.find(group => group.id === targetGroupId);
    const order = existing && targetGroupId === oldGroup?.id
      ? Math.max(0, Number.parseInt(skillDraft.order, 10) || 0)
      : nextOrder(targetGroup?.items || []);
    const value = { name, note: skillDraft.note.trim(), iconData: skillDraft.iconData || '', order, published: Boolean(skillDraft.published) };
    const newId = existing && targetGroupId === oldGroup?.id ? existing.id : createId();
    if (createdIndividualGroup) changes[`skills/${targetGroupId}`] = { name: 'Individual skills', order: targetGroup.order, published: true, items: { [newId]: value } };
    else changes[`skills/${targetGroupId}/items/${newId}`] = value;
    if (existing && oldGroup && targetGroupId !== oldGroup.id) changes[`skills/${oldGroup.id}/items/${existing.id}`] = null;
    const saved = { ...value, id: newId };
    nextGroups = nextGroups.map(group => {
      let items = group.items;
      if (existing && group.id === oldGroup?.id) items = items.filter(item => item.id !== existing.id);
      if (group.id === targetGroupId) items = [...items.filter(item => item.id !== newId), saved].sort((a, b) => a.order - b.order);
      return { ...group, items };
    });
    const result = await persistSkillChanges(changes, nextGroups);
    if (result.error) notify('error', result.error);
    else {
      setGroups(nextGroups);
      notify('success', existing ? 'Skill updated.' : 'Skill added.'); setModal(null);
    }
    setBusy(false);
  }
  async function togglePublished(group, skill = null) {
    const path = skill ? `skills/${group.id}/items/${skill.id}/published` : `skills/${group.id}/published`;
    const visible = skill ? skill.published : group.published;
    const nextGroups = groups.map(item => item.id !== group.id ? item : skill
      ? { ...item, items: item.items.map(child => child.id === skill.id ? { ...child, published: !visible } : child) }
      : { ...item, published: !visible });
    const result = await persistSkillChanges({ [path]: !visible }, nextGroups);
    if (result.error) notify('error', result.error);
    else {
      setGroups(nextGroups);
      const name = skill ? skill.name : group.name;
      notify('success', `${name} ${visible ? 'unpublished' : 'published'}.`);
    }
  }
  async function moveGroup(index, direction) {
    const reordered = [...groups]; const target = index + direction;
    if (target < 0 || target >= reordered.length) return;
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const next = reordered.map((group, order) => ({ ...group, order }));
    const changes = Object.fromEntries(next.map(group => [`skills/${group.id}/order`, group.order]));
    const result = await persistSkillChanges(changes, next);
    if (result.error) notify('error', result.error); else { setGroups(next); notify('success', 'Group order saved.'); }
  }
  async function moveSkill(group, index, direction) {
    const items = [...group.items]; const target = index + direction;
    if (target < 0 || target >= items.length) return;
    [items[index], items[target]] = [items[target], items[index]];
    const next = items.map((item, order) => ({ ...item, order }));
    const nextGroups = groups.map(entry => entry.id === group.id ? { ...entry, items: next } : entry);
    const changes = Object.fromEntries(next.map(item => [`skills/${group.id}/items/${item.id}/order`, item.order]));
    const result = await persistSkillChanges(changes, nextGroups);
    if (result.error) notify('error', result.error); else { setGroups(nextGroups); notify('success', 'Skill order saved.'); }
  }
  async function deleteConfirmed() {
    setBusy(true);
    const nextGroups = confirm.type === 'group'
      ? groups.filter(group => group.id !== confirm.group.id)
      : groups.map(group => group.id === confirm.group.id ? { ...group, items: group.items.filter(skill => skill.id !== confirm.skill.id) } : group);
    const path = confirm.type === 'group' ? `skills/${confirm.group.id}` : `skills/${confirm.group.id}/items/${confirm.skill.id}`;
    const result = await persistSkillChanges({ [path]: null }, nextGroups);
    if (result.error) notify('error', result.error);
    else {
      setGroups(nextGroups);
      notify('success', confirm.type === 'group' ? 'Group and its skills deleted.' : 'Skill deleted.');
    }
    setConfirm(null); setBusy(false);
  }
  if (loading) return <section><PageHeader title="Skills" /><p role="status">Loading skills…</p></section>;
  return <section className="skills-page"><PageHeader title="Skills" actions={<div className="button-row"><button type="button" onClick={() => openSkill()}>Add skill</button><button type="button" className="secondary-action" onClick={() => openGroup()}>Add group</button></div>} />

    {groups.length === 0 ? <p>Add a skill to get started. Groups are optional.</p> : <div className="skill-groups">{groups.map((group, groupIndex) => <article className="skill-group-card" key={group.id}>
      <header className="skill-group-header">
        <div className="skill-group-title"><h2>{isIndividualGroup(group) ? 'Individual skills' : group.name}</h2><span className="count-badge">{group.items.length}</span>{!isIndividualGroup(group) && <small className={`workspace-status ${group.published ? 'is-visible' : ''}`}>{group.published ? 'Published' : 'Unpublished'}</small>}</div>
        <div className="skill-group-tools">
          <div className="skill-order-actions" aria-label={`Reorder ${group.name}`}>
            <button type="button" className="secondary-action icon-only-button" aria-label={`Move ${group.name} up`} title="Move up" disabled={groupIndex === 0} onClick={() => moveGroup(groupIndex, -1)}><ArrowUp aria-hidden="true" /></button>
            <button type="button" className="secondary-action icon-only-button" aria-label={`Move ${group.name} down`} title="Move down" disabled={groupIndex === groups.length - 1} onClick={() => moveGroup(groupIndex, 1)}><ArrowDown aria-hidden="true" /></button>
          </div>
          {!isIndividualGroup(group) && <SkillActions name={group.name} actions={[
            { label: 'Rename group', run: () => openGroup(group) },
            { label: group.published ? 'Unpublish group' : 'Publish group', run: () => togglePublished(group) },
            { label: 'Delete group', danger: true, run: () => setConfirm({ type: 'group', group }) }
          ]} />}
        </div>
      </header>
      {group.items.length === 0 ? <p>{isIndividualGroup(group) ? 'Add an individual skill here, or create a group when you want to organize skills.' : 'No skills in this group.'}</p> : <ul className="skill-list">{group.items.map((skill, index) => <li key={skill.id}>
        <button type="button" className="skill-item-open" aria-label={`Edit ${skill.name}`} onClick={() => openSkill(group, skill)}><span className="skill-item-info">
          <span className="skill-icon"><TechnologyIcon name={skill.name} iconData={skill.iconData} /></span>
          <span className="skill-item-copy"><strong>{skill.name}</strong>{skill.note && <small>{skill.note}</small>}<small className={`workspace-status ${skill.published && (isIndividualGroup(group) || group.published) ? 'is-visible' : ''}`}>{skill.published && (isIndividualGroup(group) || group.published) ? 'Published' : 'Unpublished'}</small></span>
          <span className="skill-edit-hint" aria-hidden="true">Edit</span>
        </span></button>
        <div className="skill-row-actions">
          <div className="skill-order-actions" aria-label={`Reorder ${skill.name}`}>
            <button type="button" className="secondary-action icon-only-button" aria-label={`Move ${skill.name} up`} title="Move up" disabled={index === 0} onClick={() => moveSkill(group, index, -1)}><ArrowUp aria-hidden="true" /></button>
            <button type="button" className="secondary-action icon-only-button" aria-label={`Move ${skill.name} down`} title="Move down" disabled={index === group.items.length - 1} onClick={() => moveSkill(group, index, 1)}><ArrowDown aria-hidden="true" /></button>
          </div>
          <SkillActions name={skill.name} actions={[
            { label: skill.published ? 'Unpublish skill' : 'Publish skill', run: () => togglePublished(group, skill) },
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
        <TextField label="Note (optional)" value={skillDraft.note} onChange={event => setSkillDraft(current => ({ ...current, note: event.target.value.replace(/[\r\n]+/g, ' ') }))} hint="One line about what you built with it, up to 20 words." /><details className="skill-optional"><summary>Custom icon (optional)</summary><p>Icons appear beside the skill name. Upload one here to replace the letter badge.</p><CustomIconPicker value={skillDraft.iconData} onChange={iconData => setSkillDraft(current => ({ ...current, iconData }))} /></details><TextField label="Order number" type="text" inputMode="numeric" pattern="[0-9]*" value={skillDraft.order} onChange={event => { const value = event.target.value; if (/^\d*$/.test(value)) setSkillDraft(current => ({ ...current, order: value })); }} hint="Use a whole number of 0 or higher. You can also reorder skills with the arrows on the list." /><div className="form-field"><label htmlFor="skill-group-select">Group (optional)</label><select id="skill-group-select" value={skillDraft.groupId} onChange={event => setSkillDraft(current => ({ ...current, groupId: event.target.value }))}><option value="">Individual skill, no group</option>{groups.filter(group => !['skills', 'individual skills'].includes(group.name.trim().toLowerCase())).map(group => <option value={group.id} key={group.id}>{group.name}</option>)}</select><small className="field-hint">Groups are optional. Skills without a group appear individually in your portfolio.</small></div><Toggle label="Publish skill" checked={skillDraft.published} onChange={event => setSkillDraft(current => ({ ...current, published: event.target.checked }))} hint="Published skills appear in your portfolio." /><div className="button-row"><button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save skill'}</button><button type="button" className="secondary-action" onClick={() => setModal(null)}>Cancel</button></div></form></Modal>}
    {confirm && <ConfirmDialog title={confirm.type === 'group' ? 'Delete skill group?' : 'Delete skill?'} description={confirm.type === 'group' ? `This will delete “${confirm.group.name}” and its ${confirm.group.items.length} skill${confirm.group.items.length === 1 ? '' : 's'}. This cannot be undone.` : `Delete “${confirm.skill.name}”? This cannot be undone.`} onCancel={() => setConfirm(null)} onConfirm={deleteConfirmed} />}
    <Toast type={toast?.type} message={toast?.message} onClose={() => setToast(null)} />
  </section>;
}


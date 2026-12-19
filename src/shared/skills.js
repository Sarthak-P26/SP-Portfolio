// Skill groups stay private admin organization; this projection contains only
// the individual skills visitors are allowed to see.
export function sortSkillGroups(data) {
  return Object.entries(data || {}).map(([id, group]) => ({
    ...group,
    id,
    items: Object.entries(group.items || {}).map(([itemId, item]) => ({ ...item, id: itemId }))
      .sort((a, b) => (a.order || 0) - (b.order || 0))
  })).sort((a, b) => (a.order || 0) - (b.order || 0));
}

export function publishedSkillProjection(groups = []) {
  return Object.fromEntries(groups.flatMap(group => {
    const isIndividual = ['skills', 'individual skills'].includes(String(group.name || '').trim().toLowerCase());
    return (group.items || [])
    .filter(skill => skill.published && (isIndividual || group.published))
    .map(skill => [`${group.id}_${skill.id}`, {
      name: skill.name,
      note: skill.note || '',
      iconData: skill.iconData || '',
      order: Number(skill.order) || 0,
      groupName: ['skills', 'individual skills'].includes(String(group.name || '').trim().toLowerCase()) ? '' : (group.name || ''),
      groupOrder: Number(group.order) || 0,
      legacyKey: `${group.id}/${skill.id}`,
      published: true
    }]);
  }));
}

export function publishedSkillUpdates(existing, groups) {
  const next = publishedSkillProjection(groups);
  const updates = {};
  for (const id of Object.keys(existing || {})) {
    if (!next[id]) updates[`publicSkills/${id}`] = null;
  }
  for (const [id, skill] of Object.entries(next)) {
    if (JSON.stringify(existing?.[id]) !== JSON.stringify(skill)) updates[`publicSkills/${id}`] = skill;
  }
  return updates;
}

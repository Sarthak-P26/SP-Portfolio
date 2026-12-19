// Sorts projects consistently, including older records without an order or date.
export function sortProjects(projects, sort = 'custom') {
  return [...projects].sort((a, b) => {
    const byName = a.name.localeCompare(b.name) || a.id.localeCompare(b.id);
    if (sort === 'name') return byName;
    if (sort === 'updated') return (b.updatedAt || 0) - (a.updatedAt || 0) || byName;
    const first = Number.isFinite(a.order) ? a.order : Infinity;
    const second = Number.isFinite(b.order) ? b.order : Infinity;
    return (first === second ? 0 : first - second) || byName;
  });
}

export function moveProject(projects, index, direction) {
  const target = index + direction;
  if (index < 0 || index >= projects.length || target < 0 || target >= projects.length) return projects;
  const next = [...projects];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function moveProjectTo(projects, from, to) {
  if (from < 0 || from >= projects.length || to < 0 || to >= projects.length || from === to) return projects;
  const next = [...projects];
  const [project] = next.splice(from, 1);
  next.splice(to, 0, project);
  return next;
}

// Give older projects stable positions without writing until the order is saved.
export function withProjectOrders(projects) {
  const used = new Set(projects.filter(project => Number.isFinite(project.order)).map(project => project.order));
  let next = 0;
  return sortProjects(projects, 'name').map(project => {
    if (Number.isFinite(project.order)) return project;
    while (used.has(next)) next++;
    used.add(next);
    return { ...project, order: next++ };
  });
}

// Maps the editor's visibility choices to the stored project flags.
export function projectVisibility(project) {
  if (!project.published) return 'admin';
  return project.featured ? 'featured' : 'listed';
}

export function visibilityFlags(choice) {
  return { published: choice !== 'admin', featured: choice === 'featured' };
}

// Save only editable profile fields so separately managed resume and photo data survive.
const editableFields = ['name', 'headline', 'tagline', 'about', 'location', 'email', 'phone', 'openToWork', 'openToWorkEnabled'];

export function profileChanges(profile, saved) {
  return Object.fromEntries(editableFields
    .filter(field => profile[field] !== saved[field])
    .map(field => [`profile/${field}`, profile[field]]));
}

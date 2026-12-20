import { sameValue } from './formValues.js';
// Save only editable profile fields so separately managed resume and photo data survive.
const editableFields = ['name', 'headline', 'tagline', 'about', 'location', 'email', 'phone', 'openToWork', 'openToWorkEnabled', 'desiredRoles'];

export function profileChanges(profile, saved) {
  return Object.fromEntries(editableFields
    .filter(field => !sameValue(profile[field], saved[field]))
    .map(field => [`profile/${field}`, profile[field]]));
}

export function contactErrors(profile) {
  const errors = {};
  if (profile.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email.trim())) errors.email = 'Enter a valid email address.';
  const phone = profile.phone.trim();
  if (phone && (!/^[\d +\-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15)) {
    errors.phone = 'Enter a phone number with 7–15 digits, spaces, + or -.';
  }
  return errors;
}

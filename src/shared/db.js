// Wraps Firebase Realtime Database operations and returns friendly errors.
import { ref, get, set, push, remove } from 'firebase/database';
import { database } from './firebase.js';
function friendlyDatabaseError(error) {
  if (error.code === 'PERMISSION_DENIED' || error.code === 'PERMISSION_DENIED:') return 'You do not have permission to access this data.';
  if (error.code === 'NETWORK_ERROR' || error.code === 'unavailable') return 'Network problem. Check your connection and try again.';
  return 'Could not complete the database action. Please try again.';
}
async function runDatabaseAction(action) {
  try { return { data: await action(), error: null }; }
  catch (error) { return { data: null, error: friendlyDatabaseError(error) }; }
}
export async function readPath(path) { return runDatabaseAction(async () => (await get(ref(database, path))).val()); }
export async function writePath(path, value) { return runDatabaseAction(async () => { await set(ref(database, path), value); return true; }); }
export async function pushItem(path, value) { return runDatabaseAction(async () => { const newItem = push(ref(database, path)); await set(newItem, value); return newItem.key; }); }
export async function removePath(path) { return runDatabaseAction(async () => { await remove(ref(database, path)); return true; }); }

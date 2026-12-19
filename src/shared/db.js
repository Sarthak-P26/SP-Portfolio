// Wraps Firebase Realtime Database operations and returns friendly errors.
import { ref, get, set, push, remove, update, onValue, query, orderByChild, equalTo } from 'firebase/database';
import { database } from './firebase.js';
import { createReadCache } from './readCache.js';
const readCache = createReadCache();
export function clearReadCache() { readCache.clear(); }
export function cachedPath(path) { return readCache.peek(path); }
export function subscribePath(path, onData, onError) {
  return onValue(ref(database, path), snapshot => onData(snapshot.val()), error => onError?.(friendlyDatabaseError(error)));
}
export function primeProjects(projects) {
  const data = Object.fromEntries(projects.map(({ id, ...project }) => [id, project]));
  readCache.prime('projects', { data, error: null });
}
function friendlyDatabaseError(error) {
  if (error.code === 'PERMISSION_DENIED' || error.code === 'PERMISSION_DENIED:') return 'You do not have permission to access this data.';
  if (error.code === 'NETWORK_ERROR' || error.code === 'unavailable') return 'Network problem. Check your connection and try again.';
  return 'Could not complete the database action. Please try again.';
}
async function runDatabaseAction(action) {
  try { return { data: await action(), error: null }; }
  catch (error) { return { data: null, error: friendlyDatabaseError(error) }; }
}
export async function readPath(path) {
  const load = () => runDatabaseAction(async () => {
    let timer;
    try {
      const snapshot = await Promise.race([
        get(ref(database, path)),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Object.assign(new Error('Read timed out'), { code: 'unavailable' })), 30000);
        })
      ]);
      return snapshot.val();
    } finally { clearTimeout(timer); }
  });
  // These collections are shared by the navigation, list and editor.
  return ['projects', 'skills'].includes(path) ? readCache.read(path, load) : load();
}
// Public collection reads ask Firebase for published entries instead of
// downloading hidden entries and filtering them in the browser.
export async function readPublishedPath(path) {
  return runDatabaseAction(async () => {
    let timer;
    try {
      const snapshot = await Promise.race([
        get(query(ref(database, path), orderByChild('published'), equalTo(true))),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(Object.assign(new Error('Read timed out'), { code: 'unavailable' })), 30000);
        })
      ]);
      return snapshot.val();
    } finally { clearTimeout(timer); }
  });
}
async function writeAndClear(action) {
  const result = await runDatabaseAction(action);
  if (!result.error) clearReadCache();
  return result;
}
export async function writePath(path, value) { return writeAndClear(async () => { await set(ref(database, path), value); return true; }); }
export async function pushItem(path, value) { return writeAndClear(async () => { const newItem = push(ref(database, path)); await set(newItem, value); return newItem.key; }); }
export async function removePath(path) { return writeAndClear(async () => { await remove(ref(database, path)); return true; }); }
export async function writePaths(values) { return writeAndClear(async () => { await update(ref(database), values); return true; }); }

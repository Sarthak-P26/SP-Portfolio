// Keeps unfinished project text on this device and larger images in IndexedDB.
const prefix = 'portfolio-project-draft:';
let databasePromise;
let queue = Promise.resolve();

function database() {
  if (!databasePromise) databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open('portfolio-project-drafts', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('media');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return databasePromise;
}

function mediaAction(key, operation, value) {
  const action = queue.then(async () => {
    const db = await database();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('media', operation === 'get' ? 'readonly' : 'readwrite');
      const store = transaction.objectStore('media');
      const request = operation === 'get' ? store.get(key) : operation === 'delete' ? store.delete(key) : store.put(value, key);
      transaction.oncomplete = () => resolve(request.result);
      transaction.onerror = () => reject(transaction.error);
      transaction.onabort = () => reject(transaction.error);
    });
  });
  queue = action.catch(() => {});
  return action;
}

export function saveDraftText(key, draft, technologyQuery, id, removeLegacyVideo) {
  const { logo, screenshots, architectureImages, workflowImages, videoFile, ...text } = draft;
  localStorage.setItem(prefix + key, JSON.stringify({ text, technologyQuery, id, removeLegacyVideo }));
}

export function saveDraftMedia(key, draft) {
  const { logo, screenshots, architectureImages, workflowImages } = draft;
  return mediaAction(key, 'put', { logo, screenshots, architectureImages, workflowImages });
}

export async function readProjectDraft(key) {
  const raw = localStorage.getItem(prefix + key);
  if (!raw) return null;
  const saved = JSON.parse(raw);
  try { return { ...saved, media: await mediaAction(key, 'get') }; }
  catch { return { ...saved, mediaUnavailable: true }; }
}

export function removeProjectDraft(key) {
  localStorage.removeItem(prefix + key);
  return mediaAction(key, 'delete');
}

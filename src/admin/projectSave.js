// Bounds the wait for a project save. Retrying uses the same project ID.
export function waitForProjectSave(save, milliseconds = 20000, message = 'Save is taking too long. Check your connection and retry. Your draft is kept, and the save may still complete.') {
  let timer;
  const timeout = new Promise(resolve => {
    timer = setTimeout(() => resolve({ error: message }), milliseconds);
  });
  return Promise.race([save, timeout]).finally(() => clearTimeout(timer));
}

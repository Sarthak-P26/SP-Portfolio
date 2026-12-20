import { increment, ref, update } from 'firebase/database';
import { auth, database } from './firebase.js';
import { ADMIN_UID } from './adminSession.js';
import { isLocalHostname, visitorDate } from './visitorCounter.js';

const VISIT_FLAG = 'portfolio.visitorCounted';

// Best effort only. A blocked storage API or failed write must never affect the page.
export async function trackVisitor() {
  try {
    if (isLocalHostname(window.location.hostname)) return;
    await auth.authStateReady();
    if (auth.currentUser?.uid === ADMIN_UID || sessionStorage.getItem(VISIT_FLAG)) return;
    const date = visitorDate();
    // Mark before writing so repeated mounts cannot count the same session twice.
    sessionStorage.setItem(VISIT_FLAG, '1');
    await update(ref(database), {
      'visitors/total': increment(1),
      [`visitors/daily/${date}`]: increment(1)
    });
  } catch {
    // Counting is optional and must remain silent on failure.
  }
}

// Keep both visitor values on the same subscription lifecycle.
export function subscribeVisitorStats(subscribe, onData, onError) {
  let closed = false, failed = false;
  let daily, total;
  const unsubscribers = [];
  function update() {
    if (!closed && !failed && daily !== undefined && total !== undefined) {
      onData({ daily: daily || {}, total: total || 0 });
    }
  }
  function fail() {
    if (!closed && !failed) { failed = true; onError(); }
  }
  function close() {
    closed = true;
    unsubscribers.splice(0).forEach(unsubscribe => unsubscribe());
  }
  try {
    unsubscribers.push(subscribe('visitors/daily', value => { daily = value; update(); }, fail));
    unsubscribers.push(subscribe('visitors/total', value => { total = value; update(); }, fail));
  } catch { fail(); close(); }
  return close;
}

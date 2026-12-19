// Shares repeated reads during navigation and discards them after changes.
export function createReadCache(ttl = 30000) {
  const entries = new Map();
  let generation = 0;
  return {
    peek(path) {
      const entry = entries.get(path);
      return entry && entry.expires !== null ? entry.result : null;
    },
    prime(path, result) {
      entries.set(path, { result, promise: Promise.resolve(result), expires: Date.now() + ttl });
    },
    read(path, load) {
      const entry = entries.get(path);
      if (entry && (entry.expires === null || entry.expires > Date.now())) return entry.promise;
      const current = generation;
      const next = { promise: null, expires: null, result: null };
      const promise = Promise.resolve().then(load).then(result => {
        if (result.error && current === generation) entries.delete(path);
        else if (current === generation) { next.result = result; next.expires = Date.now() + ttl; }
        return result;
      }, error => {
        if (current === generation) entries.delete(path);
        throw error;
      });
      next.promise = promise;
      entries.set(path, next);
      return promise;
    },
    clear() {
      generation++;
      entries.clear();
    }
  };
}

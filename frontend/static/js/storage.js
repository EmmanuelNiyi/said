/*
  storage.js
  Thin wrapper around localStorage. Values are JSON-encoded on the way in
  and decoded on the way out, so callers can store/read plain objects
  (e.g. the current user) without thinking about serialization. Named
  AppStorage (not Storage) to avoid shadowing the built-in Storage interface.
*/

const AppStorage = (() => {
  function get(key) {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }

  function set(key, value) {
    window.localStorage.setItem(key, JSON.stringify(value));
  }

  function remove(key) {
    window.localStorage.removeItem(key);
  }

  return { get, set, remove };
})();

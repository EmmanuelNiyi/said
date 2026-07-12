/*
  lookups.js
  Every Sample/Process/Movement the API returns holds raw FK ids (sample_type,
  current_location, received_by, etc.) — never nested objects. Every list/
  detail screen needs to turn those ids into names, so this module fetches
  the small reference datasets once, caches them in memory, and exposes
  synchronous-feeling lookups (call `Lookups.ready()` once on page load,
  then the getters below just read the cache).
*/

const Lookups = (() => {
  let cache = null;
  let loading = null;

  async function ready() {
    if (cache) return cache;
    if (loading) return loading;

    loading = Promise.all([
      Api.get(AppConfig.ENDPOINTS.SAMPLE_TYPES),
      Api.get(AppConfig.ENDPOINTS.LOCATIONS),
      Api.get(AppConfig.ENDPOINTS.PROCESS_TYPES),
      Api.get(AppConfig.ENDPOINTS.PROCESS_CHAINS),
      Api.get(AppConfig.ENDPOINTS.USERS),
      Api.get(AppConfig.ENDPOINTS.SAMPLES),
    ]).then(([sampleTypes, locations, processTypes, processChains, users, samples]) => {
      cache = { sampleTypes, locations, processTypes, processChains, users, samples };
      return cache;
    });

    return loading;
  }

  function byId(list, id) {
    if (!list || id == null) return null;
    return list.find((item) => item.id === id) || null;
  }

  function sampleType(id) {
    return byId(cache?.sampleTypes, id);
  }

  function sampleTypeName(id) {
    return sampleType(id)?.name || "—";
  }

  function location(id) {
    return byId(cache?.locations, id);
  }

  function locationName(id) {
    return location(id)?.name || "—";
  }

  // Walks `parent` up to the root and joins as "Main Lab / Room 1 / Freezer A".
  function locationPath(id) {
    const chain = [];
    let cur = location(id);
    while (cur) {
      chain.unshift(cur.name);
      cur = cur.parent != null ? location(cur.parent) : null;
    }
    return chain.length ? chain.join(" / ") : "—";
  }

  function processType(id) {
    return byId(cache?.processTypes, id);
  }

  function processTypeName(id) {
    return processType(id)?.name || "—";
  }

  function processChain(id) {
    return byId(cache?.processChains, id);
  }

  function processChainName(id) {
    return processChain(id)?.name || "—";
  }

  function chainStep(chainId, stepId) {
    const chain = processChain(chainId);
    if (!chain) return null;
    return (chain.steps || []).find((s) => s.id === stepId) || null;
  }

  function sample(id) {
    return byId(cache?.samples, id);
  }

  function sampleCode(id) {
    return sample(id)?.sample_code || "—";
  }

  function user(id) {
    return byId(cache?.users, id);
  }

  function userName(id) {
    const u = user(id);
    if (!u) return "—";
    return u.get_full_name || `${u.first_name || ""} ${u.last_name || ""}`.trim() || u.username;
  }

  function all() {
    return cache;
  }

  return {
    ready, all,
    sampleType, sampleTypeName,
    location, locationName, locationPath,
    processType, processTypeName,
    processChain, processChainName, chainStep,
    sample, sampleCode,
    user, userName,
  };
})();

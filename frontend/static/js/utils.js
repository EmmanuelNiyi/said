/*
  utils.js
  Small, generic helpers with no dependency on a specific module.
  If a helper is only used by Users or only by Samples, it belongs in
  that module's own JS file, not here.
*/

const Utils = (() => {
  function debounce(fn, delayMs = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delayMs);
    };
  }

  function escapeHtml(str) {
    if (str == null) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(isoString, { withTime = false } = {}) {
    if (!isoString) return "—";
    const d = new Date(isoString);
    if (Number.isNaN(d.getTime())) return "—";
    const dateStr = d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "2-digit" });
    if (!withTime) return dateStr;
    const timeStr = d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
    return `${dateStr} ${timeStr}`;
  }

  function getQueryParams() {
    return Object.fromEntries(new URLSearchParams(window.location.search));
  }

  function setQueryParams(params, { replace = true } = {}) {
    const url = new URL(window.location.href);
    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === undefined || value === "") {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
    });
    replace ? window.history.replaceState({}, "", url) : window.history.pushState({}, "", url);
  }

  function qs(selector, scope = document) {
    return scope.querySelector(selector);
  }

  function qsa(selector, scope = document) {
    return Array.from(scope.querySelectorAll(selector));
  }

  return { debounce, escapeHtml, formatDate, getQueryParams, setQueryParams, qs, qsa };
})();

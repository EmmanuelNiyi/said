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

  // Clears any field-level errors from a previous submit attempt. `form`
  // must use the same [data-field] wrapper convention as applyFieldErrors.
  function clearFieldErrors(form) {
    qsa(".field.has-error", form).forEach((field) => {
      field.classList.remove("has-error");
      const errorEl = qs(".field-error", field);
      if (errorEl) errorEl.textContent = "";
    });
  }

  // Maps a DRF validation error body ({ field: ["msg", ...], ... }) onto the
  // matching [data-field] wrappers. Anything that doesn't match a known field
  // (non_field_errors, detail, etc.) is joined into the fallback banner.
  function applyFieldErrors(form, errorData, fallbackBox) {
    const fallbackMessages = [];

    Object.entries(errorData || {}).forEach(([key, messages]) => {
      const text = Array.isArray(messages) ? messages.join(" ") : String(messages);
      const field = qs(`[data-field="${key}"]`, form);

      if (field) {
        field.classList.add("has-error");
        const errorEl = qs(".field-error", field);
        if (errorEl) errorEl.textContent = text;
      } else {
        fallbackMessages.push(text);
      }
    });

    if (fallbackBox) {
      if (fallbackMessages.length) {
        fallbackBox.textContent = fallbackMessages.join(" ");
        fallbackBox.hidden = false;
      } else {
        fallbackBox.hidden = true;
      }
    }
  }

  return {
    debounce, escapeHtml, formatDate, getQueryParams, setQueryParams, qs, qsa,
    clearFieldErrors, applyFieldErrors,
  };
})();

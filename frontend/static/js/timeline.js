/*
  timeline.js
  Shared renderer for the .timeline/.tl-item/.tl-dot pattern used by
  Process history, Movement history, and the Dashboard's Recent Activity
  feed — chain-of-custody and process timelines are first-class UX
  surfaces in this app, not afterthoughts, so they share one component.
*/

const Timeline = (() => {
  // `items` is any array; `itemFn(item)` returns { title, meta, right }
  // where `right` (optional) is an HTML string rendered top-right of the
  // title (e.g. a status badge).
  function render(container, items, itemFn) {
    container.innerHTML = "";

    if (!items.length) {
      container.innerHTML = '<div class="empty-state">Nothing to show yet.</div>';
      return;
    }

    const wrap = document.createElement("div");
    wrap.className = "timeline";

    items.forEach((item) => {
      const { title, meta, right } = itemFn(item);

      const el = document.createElement("div");
      el.className = "tl-item";
      el.innerHTML = `
        <div class="tl-dot"></div>
        <div class="tl-head">
          <div class="tl-title">${Utils.escapeHtml(title)}</div>
          ${right ? `<span>${right}</span>` : ""}
        </div>
        <div class="tl-meta">${meta}</div>
      `;
      wrap.appendChild(el);
    });

    container.appendChild(wrap);
  }

  return { render };
})();

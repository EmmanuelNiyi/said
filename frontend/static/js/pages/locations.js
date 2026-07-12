document.addEventListener("DOMContentLoaded", async () => {
  const lookups = await Lookups.ready();

  const expanded = new Set(lookups.locations.filter((l) => l.parent == null).map((l) => l.id));
  let selectedId = null;

  const treeEl = document.getElementById("tree");
  const panelEl = document.getElementById("location-panel");

  function renderTree() {
    const rows = LocationTree.buildRows(lookups.locations, expanded);
    LocationTree.render(treeEl, rows, {
      selectedId,
      onSelect: (id) => { selectedId = id; renderTree(); renderPanel(); },
      onToggle: (id) => {
        expanded.has(id) ? expanded.delete(id) : expanded.add(id);
        renderTree();
      },
    });
  }

  function renderPanel() {
    if (!selectedId) {
      panelEl.innerHTML = '<div class="empty-state">Select a location to see samples stored there.</div>';
      return;
    }
    const node = Lookups.location(selectedId);
    const samples = lookups.samples.filter((s) => s.current_location === selectedId);

    let html = `<div class="section-title">${Utils.escapeHtml(node.name)}</div><div class="text-muted mb-4">${node.location_type}</div>`;
    if (!samples.length) {
      html += '<div class="empty-state">No samples currently at this location.</div>';
    } else {
      html += samples.map((s) => `
        <div class="tl-item" style="margin-bottom: var(--space-2); padding-bottom: 0;">
          <a href="/app/samples/${s.id}/" class="code">${Utils.escapeHtml(s.sample_code)}</a>
          <span class="${Badges.statusBadgeClass(s.current_status)}">${s.current_status}</span>
        </div>
      `).join("");
    }
    panelEl.innerHTML = html;
  }

  renderTree();
});

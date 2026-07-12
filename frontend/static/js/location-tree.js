/*
  location-tree.js
  Location is a self-referencing hierarchy (flat list + `parent` id) with
  no server-side tree endpoint — every screen that shows the hierarchy
  (Locations browse, Admin > Locations) builds it client-side the same
  way, so that logic lives here once.
*/

const LocationTree = (() => {
  // Returns a depth-first-ordered array of rows: {..location fields,
  // depth, hasChildren, expanded}. `expandedIds` is a Set of location ids
  // whose children should be walked into the output.
  function buildRows(locations, expandedIds) {
    const byParent = new Map();
    locations.forEach((loc) => {
      const key = loc.parent;
      if (!byParent.has(key)) byParent.set(key, []);
      byParent.get(key).push(loc);
    });

    const out = [];
    const walk = (parentId, depth) => {
      (byParent.get(parentId) || []).forEach((loc) => {
        const hasChildren = byParent.has(loc.id);
        const expanded = expandedIds.has(loc.id);
        out.push({ ...loc, depth, hasChildren, expanded });
        if (hasChildren && expanded) walk(loc.id, depth + 1);
      });
    };
    walk(null, 0);
    return out;
  }

  function depthOf(locations, id) {
    let depth = 0;
    let cur = locations.find((l) => l.id === id);
    while (cur && cur.parent != null) {
      depth += 1;
      cur = locations.find((l) => l.id === cur.parent);
    }
    return depth;
  }

  // Renders `rows` (from buildRows) into `container` as .tree-row elements.
  // `handlers.onSelect(id)` fires on row click, `handlers.onToggle(id)` on
  // the expand/collapse caret, `selectedId` highlights the active row.
  function render(container, rows, { selectedId, onSelect, onToggle } = {}) {
    container.innerHTML = "";
    rows.forEach((node) => {
      const row = document.createElement("div");
      row.className = "tree-row" + (node.id === selectedId ? " selected" : "");
      row.style.paddingLeft = (10 + node.depth * 18) + "px";

      const toggle = document.createElement("span");
      toggle.className = "tree-toggle";
      toggle.textContent = node.hasChildren ? (node.expanded ? "▾" : "▸") : "·";
      toggle.addEventListener("click", (e) => {
        e.stopPropagation();
        if (node.hasChildren) onToggle?.(node.id);
      });

      const name = document.createElement("span");
      name.textContent = node.name;

      const tag = document.createElement("span");
      tag.className = "loctag";
      tag.textContent = node.location_type;

      row.append(toggle, name, tag);
      row.addEventListener("click", () => onSelect?.(node.id));
      container.appendChild(row);
    });
  }

  // Renders a flat <option> list for a <select>, indented by depth, for
  // use as a location picker in forms (Register Sample, Log Movement,
  // Admin > Locations parent field).
  function renderOptions(selectEl, locations, { selectedId, includeBlank } = {}) {
    selectEl.innerHTML = "";
    if (includeBlank) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = includeBlank === true ? "— None —" : includeBlank;
      selectEl.appendChild(opt);
    }
    locations.forEach((loc) => {
      const opt = document.createElement("option");
      opt.value = loc.id;
      opt.textContent = "  ".repeat(depthOf(locations, loc.id)) + loc.name;
      if (selectedId != null && loc.id === selectedId) opt.selected = true;
      selectEl.appendChild(opt);
    });
  }

  return { buildRows, depthOf, render, renderOptions };
})();

document.addEventListener("DOMContentLoaded", async () => {
  const params = Utils.getQueryParams();
  let behindOnly = params.behind === "1";

  const searchInput = document.getElementById("f-search");
  const typeSelect = document.getElementById("f-type");
  const statusSelect = document.getElementById("f-status");
  const locationSelect = document.getElementById("f-location");
  const behindChip = document.getElementById("f-behind");

  const [lookups, behindSchedule] = await Promise.all([
    Lookups.ready(),
    Api.get(AppConfig.ENDPOINTS.SAMPLE_BEHIND_SCHEDULE),
  ]);

  const behindMap = new Map(behindSchedule.map((s) => [s.id, s.progress]));

  function updateBehindChip() {
    behindChip.classList.toggle("active", behindOnly);
    document.getElementById("f-behind-count").textContent = behindMap.size ? ` (${behindMap.size})` : "";
  }

  function populateFilters() {
    lookups.sampleTypes.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.name;
      opt.textContent = t.name;
      typeSelect.appendChild(opt);
    });
    LocationTree.renderOptions(locationSelect, lookups.locations, { includeBlank: "All locations" });
  }

  function render() {
    const search = searchInput.value.trim().toLowerCase();
    const type = typeSelect.value;
    const status = statusSelect.value;
    const locationId = locationSelect.value ? Number(locationSelect.value) : null;

    let rows = lookups.samples.filter((sm) => {
      if (search && !sm.sample_code.toLowerCase().includes(search)) return false;
      if (type && Lookups.sampleTypeName(sm.sample_type) !== type) return false;
      if (status && sm.current_status !== status) return false;
      if (locationId && sm.current_location !== locationId) return false;
      if (behindOnly && !behindMap.has(sm.id)) return false;
      return true;
    });

    const tbody = document.getElementById("samples-rows");

    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="7"><div class="empty-state">${
        behindOnly ? "No samples behind schedule right now." : "No samples match these filters."
      }</div></td></tr>`;
      return;
    }

    tbody.innerHTML = rows.map((sm) => {
      const progress = behindMap.get(sm.id);
      const sched = progress ? Badges.schedule(progress) : null;

      return `
        <tr class="rowlink" data-id="${sm.id}">
          <td class="code">${Utils.escapeHtml(sm.sample_code)}</td>
          <td>${Utils.escapeHtml(Lookups.sampleTypeName(sm.sample_type))}</td>
          <td><span class="${Badges.statusBadgeClass(sm.current_status)}">${sm.current_status}</span></td>
          <td>${sched ? `<span class="${sched.cls}"><span class="sched-dot"></span>${sched.label}</span>` : '<span class="text-faint">—</span>'}</td>
          <td class="text-muted">${Utils.escapeHtml(Lookups.locationPath(sm.current_location))}</td>
          <td class="text-muted">${Utils.formatDate(sm.received_at)}</td>
          <td>${sm.parent_sample ? `<a href="#" class="code parent-link" data-id="${sm.parent_sample}">${Utils.escapeHtml(Lookups.sampleCode(sm.parent_sample))}</a>` : '<span class="text-faint">—</span>'}</td>
        </tr>
      `;
    }).join("");

    Utils.qsa("tr.rowlink", tbody).forEach((tr) => {
      tr.addEventListener("click", () => { window.location.href = `/app/samples/${tr.dataset.id}/`; });
    });
    Utils.qsa(".parent-link", tbody).forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        window.location.href = `/app/samples/${a.dataset.id}/`;
      });
    });
  }

  populateFilters();
  updateBehindChip();
  render();

  searchInput.addEventListener("input", Utils.debounce(render, 200));
  typeSelect.addEventListener("change", render);
  statusSelect.addEventListener("change", render);
  locationSelect.addEventListener("change", render);
  behindChip.addEventListener("click", () => {
    behindOnly = !behindOnly;
    updateBehindChip();
    render();
  });
});

document.addEventListener("DOMContentLoaded", async () => {
  const STATUSES = ["RECEIVED", "PROCESSING", "STORED", "REPORTED", "DISPOSED"];

  const [lookups, processes, movements, behindSchedule] = await Promise.all([
    Lookups.ready(),
    Api.get(AppConfig.ENDPOINTS.PROCESSES),
    Api.get(AppConfig.ENDPOINTS.SAMPLE_MOVEMENTS),
    Api.get(AppConfig.ENDPOINTS.SAMPLE_BEHIND_SCHEDULE),
  ]);

  renderStatGrid(lookups.samples);
  renderActivity(processes, movements);
  document.getElementById("behind-count").textContent = behindSchedule.length;

  function renderStatGrid(samples) {
    const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
    samples.forEach((s) => {
      if (counts[s.current_status] !== undefined) counts[s.current_status] += 1;
    });

    const grid = document.getElementById("stat-grid");
    grid.innerHTML = STATUSES.map((status) => `
      <div class="card stat-card">
        <div class="stat-num">${counts[status]}</div>
        <div class="stat-label">${status}</div>
      </div>
    `).join("");
  }

  function renderActivity(processes, movements) {
    const feed = [
      ...processes.map((p) => ({
        when: p.started_at,
        title: `${Lookups.processTypeName(p.process_type)} — ${Lookups.sampleCode(p.sample)}`,
        meta: `${Lookups.userName(p.performed_by)} · ${Utils.formatDate(p.started_at, { withTime: true })}`,
        kind: "Process",
      })),
      ...movements.map((m) => ({
        when: m.moved_at,
        title: `${Lookups.locationName(m.to_location)} — ${Lookups.sampleCode(m.sample)}`,
        meta: `${Lookups.userName(m.moved_by)} · ${Utils.formatDate(m.moved_at, { withTime: true })}`,
        kind: "Movement",
      })),
    ]
      .sort((a, b) => (b.when || "").localeCompare(a.when || ""))
      .slice(0, 6);

    Timeline.render(document.getElementById("activity-feed"), feed, (ev) => ({
      title: ev.title,
      meta: `${ev.meta}`,
      right: `<span class="text-faint text-xs">${ev.kind}</span>`,
    }));
  }
});

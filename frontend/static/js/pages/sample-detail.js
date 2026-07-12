document.addEventListener("DOMContentLoaded", async () => {
  const [lookups, sample, progress, allProcesses, allMovements] = await Promise.all([
    Lookups.ready(),
    Api.get(`${AppConfig.ENDPOINTS.SAMPLES}${SAMPLE_ID}/`),
    Api.get(`${AppConfig.ENDPOINTS.SAMPLES}${SAMPLE_ID}/progress/`),
    Api.get(AppConfig.ENDPOINTS.PROCESSES),
    Api.get(AppConfig.ENDPOINTS.SAMPLE_MOVEMENTS),
  ]);

  const processes = allProcesses.filter((p) => p.sample === SAMPLE_ID);
  const movements = allMovements.filter((m) => m.sample === SAMPLE_ID);
  const children = lookups.samples.filter((s) => s.parent_sample === SAMPLE_ID);
  const parent = sample.parent_sample ? Lookups.sample(sample.parent_sample) : null;

  document.title = sample.sample_code;
  document.getElementById("detail-title").textContent = sample.sample_code;
  document.getElementById("crumb-code").textContent = sample.sample_code;

  renderHeader();
  renderMetadata();
  renderLineage();
  renderChainProgress();
  renderProcessTimeline();
  renderMovementTimeline();

  function renderHeader() {
    const sched = Badges.schedule(progress);
    document.getElementById("header-kv").innerHTML = `
      <div class="kv-pair"><dt>Sample Type</dt><dd>${Utils.escapeHtml(Lookups.sampleTypeName(sample.sample_type))}</dd></div>
      <div class="kv-pair"><dt>Status</dt><dd><span class="${Badges.statusBadgeClass(sample.current_status)}">${sample.current_status}</span>${sched ? ` <span class="${sched.cls}"><span class="sched-dot"></span>${sched.label}</span>` : ""}</dd></div>
      <div class="kv-pair"><dt>Current Location</dt><dd>${Utils.escapeHtml(Lookups.locationPath(sample.current_location))}</dd></div>
      <div class="kv-pair"><dt>Received</dt><dd>${Utils.formatDate(sample.received_at, { withTime: true })} · ${Utils.escapeHtml(Lookups.userName(sample.received_by))}</dd></div>
    `;
  }

  function renderMetadata() {
    const entries = Object.entries(sample.metadata || {});
    const el = document.getElementById("metadata-kv");
    if (!entries.length) {
      el.parentElement.innerHTML = '<div class="section-title">Metadata</div><div class="empty-state">No metadata recorded.</div>';
      return;
    }
    el.innerHTML = entries.map(([k, v]) => `
      <div class="kv-pair"><dt>${Utils.escapeHtml(k)}</dt><dd>${Utils.escapeHtml(String(v))}</dd></div>
    `).join("");
  }

  function renderLineage() {
    const el = document.getElementById("lineage");
    if (!parent && !children.length) {
      el.innerHTML = '<div class="empty-state">No parent or derived samples.</div>';
      return;
    }
    let html = "";
    if (parent) {
      html += `<div class="text-muted mb-2">Derived from <a href="/app/samples/${parent.id}/" class="code">${Utils.escapeHtml(parent.sample_code)}</a></div>`;
    }
    if (children.length) {
      html += '<div class="text-muted mb-2">Derived samples:</div><div class="flex flex-col gap-2">';
      html += children.map((c) => `<a href="/app/samples/${c.id}/" class="code">${Utils.escapeHtml(c.sample_code)}</a>`).join("");
      html += "</div>";
    }
    el.innerHTML = html;
  }

  function renderChainProgress() {
    const title = document.getElementById("chain-title");
    const el = document.getElementById("chain-steps");

    if (!progress.process_chain) {
      title.textContent = "Process Chain Progress";
      el.innerHTML = '<div class="empty-state">No process chain assigned.</div>';
      return;
    }

    const chain = Lookups.processChain(progress.process_chain);
    title.textContent = `Process Chain Progress — ${chain ? chain.name : ""}`;

    const currentStep = progress.current_step ? Lookups.chainStep(progress.process_chain, progress.current_step) : null;
    const currentSeq = currentStep ? currentStep.sequence_order : 0;
    const activeProcess = processes.find((p) => p.status === "IN_PROGRESS" && p.chain_step != null);

    const steps = (chain?.steps || []).slice().sort((a, b) => a.sequence_order - b.sequence_order);

    el.innerHTML = steps.map((st) => {
      const state = st.sequence_order <= currentSeq
        ? "done"
        : (activeProcess && activeProcess.chain_step === st.id ? "active" : "");
      return `
        <div class="step-item ${state}">
          <div class="step-num">${st.sequence_order}</div>
          <div class="step-name">${Utils.escapeHtml(Lookups.processTypeName(st.process_type))}</div>
          <div class="step-days">${st.expected_days ?? "—"}d</div>
        </div>
      `;
    }).join("");
  }

  function renderProcessTimeline() {
    const sorted = processes.slice().sort((a, b) => (b.started_at || "").localeCompare(a.started_at || ""));
    Timeline.render(document.getElementById("process-timeline"), sorted, (p) => ({
      title: Lookups.processTypeName(p.process_type),
      meta: `${Lookups.userName(p.performed_by)} · started ${Utils.formatDate(p.started_at, { withTime: true })}` +
        (p.completed_at ? ` · completed ${Utils.formatDate(p.completed_at, { withTime: true })}` : ""),
      right: `<span class="${Badges.statusBadgeClass(p.status)}">${p.status}</span>`,
    }));
  }

  function renderMovementTimeline() {
    const sorted = movements.slice().sort((a, b) => (b.moved_at || "").localeCompare(a.moved_at || ""));
    Timeline.render(document.getElementById("movement-timeline"), sorted, (m) => ({
      title: `${m.from_location ? Lookups.locationName(m.from_location) : "—"} → ${Lookups.locationName(m.to_location)}`,
      meta: `${Lookups.userName(m.moved_by)} · ${Utils.formatDate(m.moved_at, { withTime: true })}` +
        (m.reason ? ` · ${Utils.escapeHtml(m.reason)}` : ""),
    }));
  }
});

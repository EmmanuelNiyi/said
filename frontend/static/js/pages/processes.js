document.addEventListener("DOMContentLoaded", async () => {
  const params = Utils.getQueryParams();
  const lookups = await Lookups.ready();
  let processesData = await Api.get(AppConfig.ENDPOINTS.PROCESSES);

  let selectedSample = null;
  let childRows = [{ sample_code: "", sample_type: "", current_location: "", current_status: "RECEIVED", received_at: "", received_by: "" }];
  let isSplitting = params.split === "1";

  // ---------- Tabs ----------

  const tabBrowseBtn = document.getElementById("tab-btn-browse");
  const tabFormBtn = document.getElementById("tab-btn-form");
  const tabBrowse = document.getElementById("tab-browse");
  const tabForm = document.getElementById("tab-form");

  function setTab(tab) {
    tabBrowseBtn.classList.toggle("active", tab === "browse");
    tabFormBtn.classList.toggle("active", tab === "form");
    tabBrowse.classList.toggle("hidden", tab !== "browse");
    tabForm.classList.toggle("hidden", tab !== "form");
  }
  tabBrowseBtn.addEventListener("click", () => setTab("browse"));
  tabFormBtn.addEventListener("click", () => setTab("form"));
  document.getElementById("cancel-form").addEventListener("click", () => setTab("browse"));

  // ---------- Browse table ----------

  function renderBrowse() {
    const tbody = document.getElementById("process-rows");
    if (!processesData.length) {
      tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state">No processes logged yet.</div></td></tr>';
      return;
    }
    const sorted = processesData.slice().sort((a, b) => (b.started_at || "").localeCompare(a.started_at || ""));
    tbody.innerHTML = sorted.map((p) => {
      const step = p.chain_step ? findStepById(p.chain_step) : null;
      return `
        <tr>
          <td class="code">${Utils.escapeHtml(Lookups.sampleCode(p.sample))}</td>
          <td>${Utils.escapeHtml(Lookups.processTypeName(p.process_type))}</td>
          <td class="text-muted">${Utils.escapeHtml(Lookups.userName(p.performed_by))}</td>
          <td><span class="${Badges.statusBadgeClass(p.status)}">${p.status}</span></td>
          <td class="text-muted">${Utils.formatDate(p.started_at, { withTime: true })}</td>
          <td class="text-muted">${p.completed_at ? Utils.formatDate(p.completed_at, { withTime: true }) : "—"}</td>
          <td class="text-muted">${step ? `${step.sequence_order}. ${Utils.escapeHtml(Lookups.processTypeName(step.process_type))}` : "—"}</td>
        </tr>
      `;
    }).join("");
  }

  function findStepById(stepId) {
    for (const chain of lookups.processChains) {
      const step = (chain.steps || []).find((s) => s.id === stepId);
      if (step) return step;
    }
    return null;
  }

  // ---------- Form: static selects ----------

  const processTypeSelect = document.getElementById("f-process-type");
  lookups.processTypes.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.name;
    processTypeSelect.appendChild(opt);
  });

  const performedBySelect = document.getElementById("f-performed-by");
  const approvedBySelect = document.getElementById("f-approved-by");
  lookups.users.forEach((u) => {
    const label = Lookups.userName(u.id);
    performedBySelect.appendChild(new Option(label, u.id));
    approvedBySelect.appendChild(new Option(label, u.id));
  });

  // ---------- Form: sample searchable select ----------

  const sampleSearch = document.getElementById("f-sample-search");
  const sampleIdInput = document.getElementById("f-sample-id");
  const chainStepSelect = document.getElementById("f-chain-step");

  const ss = SearchableSelect.attach({
    textInput: sampleSearch,
    hiddenInput: sampleIdInput,
    items: lookups.samples,
    labelFn: (s) => s.sample_code,
    onSelect: async (sample) => {
      selectedSample = sample;
      await populateChainSteps(sample);
    },
  });

  async function populateChainSteps(sample) {
    chainStepSelect.innerHTML = '<option value="">— None —</option>';
    const progress = await Api.get(`${AppConfig.ENDPOINTS.SAMPLES}${sample.id}/progress/`);
    if (!progress.process_chain) return;

    const chain = Lookups.processChain(progress.process_chain);
    if (!chain) return;

    const currentStep = progress.current_step ? Lookups.chainStep(progress.process_chain, progress.current_step) : null;
    const suggestedSeq = currentStep ? currentStep.sequence_order + 1 : 1;

    chain.steps.slice().sort((a, b) => a.sequence_order - b.sequence_order).forEach((st) => {
      const label = `${st.sequence_order}. ${Lookups.processTypeName(st.process_type)}`;
      const opt = new Option(st.sequence_order === suggestedSeq ? `Suggested: ${label}` : label, st.id);
      if (st.sequence_order === suggestedSeq) opt.selected = true;
      chainStepSelect.appendChild(opt);
    });
  }

  // ---------- Splitting toggle + child rows ----------

  const splitSwitch = document.getElementById("split-switch");
  const splitSection = document.getElementById("split-section");

  function renderSplitState() {
    splitSwitch.classList.toggle("on", isSplitting);
    splitSection.classList.toggle("hidden", !isSplitting);
  }
  splitSwitch.addEventListener("click", () => {
    isSplitting = !isSplitting;
    renderSplitState();
  });

  const childRowsEl = document.getElementById("child-rows");

  function renderChildRows() {
    childRowsEl.innerHTML = "";
    childRows.forEach((row, i) => {
      const card = document.createElement("div");
      card.className = "child-card";
      card.innerHTML = `
        <div class="child-card-head">
          <div style="font-weight:700; font-size: 12.5px;">Child Sample ${i + 1}</div>
          <button type="button" class="btn btn-ghost btn-sm" data-remove="${i}">Remove</button>
        </div>
        <div class="formgrid">
          <div class="formfield"><label class="flabel">Sample Code</label><input data-k="sample_code" placeholder="e.g. BL-2024-0187-A" value="${Utils.escapeHtml(row.sample_code)}"></div>
          <div class="formfield"><label class="flabel">Sample Type</label><select data-k="sample_type"></select></div>
          <div class="formfield"><label class="flabel">Current Location</label><select data-k="current_location"></select></div>
          <div class="formfield"><label class="flabel">Current Status</label>
            <select data-k="current_status">
              <option>RECEIVED</option><option>PROCESSING</option><option>STORED</option><option>REPORTED</option><option>DISPOSED</option>
            </select>
          </div>
          <div class="formfield"><label class="flabel">Received At</label><input type="datetime-local" data-k="received_at" value="${row.received_at}"></div>
          <div class="formfield"><label class="flabel">Received By</label><select data-k="received_by"></select></div>
        </div>
      `;
      childRowsEl.appendChild(card);

      const typeSelect = card.querySelector('[data-k="sample_type"]');
      lookups.sampleTypes.forEach((t) => typeSelect.appendChild(new Option(t.name, t.id, false, String(t.id) === String(row.sample_type))));

      LocationTree.renderOptions(card.querySelector('[data-k="current_location"]'), lookups.locations, { selectedId: row.current_location ? Number(row.current_location) : null });

      const receivedBySelect = card.querySelector('[data-k="received_by"]');
      lookups.users.forEach((u) => receivedBySelect.appendChild(new Option(Lookups.userName(u.id), u.id, false, String(u.id) === String(row.received_by))));
      if (row.current_status) card.querySelector('[data-k="current_status"]').value = row.current_status;

      card.querySelectorAll("[data-k]").forEach((el) => {
        el.addEventListener("input", () => { row[el.dataset.k] = el.value; });
        el.addEventListener("change", () => { row[el.dataset.k] = el.value; });
      });

      card.querySelector("[data-remove]").addEventListener("click", () => {
        if (childRows.length > 1) {
          childRows.splice(i, 1);
          renderChildRows();
        }
      });
    });
  }

  document.getElementById("add-child-row").addEventListener("click", () => {
    childRows.push({ sample_code: "", sample_type: "", current_location: "", current_status: "RECEIVED", received_at: "", received_by: "" });
    renderChildRows();
  });

  // ---------- Submit ----------

  const form = document.getElementById("process-form");
  const errorBox = document.getElementById("form-error");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;

    const data = new FormData(form);
    const payload = {
      sample: Number(data.get("sample")),
      process_type: Number(data.get("process_type")),
      performed_by: Number(data.get("performed_by")),
      status: data.get("status"),
      started_at: data.get("started_at"),
      notes: data.get("notes") || "",
      is_splitting: isSplitting,
    };
    if (data.get("approved_by")) payload.approved_by = Number(data.get("approved_by"));
    if (data.get("completed_at")) payload.completed_at = data.get("completed_at");
    if (data.get("chain_step")) payload.chain_step = Number(data.get("chain_step"));

    if (isSplitting) {
      payload.child_samples = childRows.map((row) => ({
        sample_code: row.sample_code,
        sample_type: Number(row.sample_type),
        current_location: Number(row.current_location),
        current_status: row.current_status,
        received_at: row.received_at,
        received_by: Number(row.received_by),
      }));
    }

    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.setAttribute("disabled", "true");

    try {
      await Api.post(AppConfig.ENDPOINTS.PROCESSES, payload);
      processesData = await Api.get(AppConfig.ENDPOINTS.PROCESSES);
      renderBrowse();
      setTab("browse");
      form.reset();
      isSplitting = false;
      childRows = [{ sample_code: "", sample_type: "", current_location: "", current_status: "RECEIVED", received_at: "", received_by: "" }];
      renderSplitState();
      renderChildRows();
    } catch (err) {
      if (err.status === 400 && err.data) {
        Utils.applyFieldErrors(form, err.data, errorBox);
      } else {
        errorBox.textContent = "Something went wrong. Please try again.";
        errorBox.hidden = false;
      }
    } finally {
      submitBtn.removeAttribute("disabled");
    }
  });

  // ---------- Initial state from query params ----------

  renderBrowse();
  renderChildRows();
  renderSplitState();

  if (params.sample) {
    const sample = Lookups.sample(Number(params.sample));
    if (sample) ss.setValue(sample);
  }

  setTab(params.tab === "form" || params.split === "1" || params.sample ? "form" : "browse");
});

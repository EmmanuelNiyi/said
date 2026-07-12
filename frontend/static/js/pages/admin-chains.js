document.addEventListener("DOMContentLoaded", async () => {
  const processTypes = await Api.get(AppConfig.ENDPOINTS.PROCESS_TYPES);
  let chains = await Api.get(AppConfig.ENDPOINTS.PROCESS_CHAINS);
  let currentChain = null;

  function processTypeName(id) {
    return processTypes.find((t) => t.id === id)?.name || "—";
  }

  // ---------- View switching ----------

  const viewList = document.getElementById("view-list");
  const viewNew = document.getElementById("view-new");
  const viewDetail = document.getElementById("view-detail");

  function showView(name) {
    viewList.classList.toggle("hidden", name !== "list");
    viewNew.classList.toggle("hidden", name !== "new");
    viewDetail.classList.toggle("hidden", name !== "detail");
  }

  // ---------- List ----------

  function renderList() {
    const el = document.getElementById("chains-rows");
    if (!chains.length) {
      el.innerHTML = '<div class="empty-state">No process chains yet.</div>';
      return;
    }
    el.innerHTML = chains.map((c) => `
      <div class="chainrow" data-id="${c.id}">
        <div>
          <div class="chainname">${Utils.escapeHtml(c.name)}</div>
          <div class="chainmeta">${c.steps.length} steps · ${c.expected_total_days ?? "—"} expected days</div>
        </div>
        <div class="text-muted text-sm">${c.is_active ? "Active" : "Inactive"}</div>
      </div>
    `).join("");
    Utils.qsa(".chainrow", el).forEach((row) => {
      row.addEventListener("click", () => openDetail(Number(row.dataset.id)));
    });
  }

  document.getElementById("new-chain-btn").addEventListener("click", () => {
    resetNewForm();
    showView("new");
  });

  // ---------- New chain form ----------

  const newForm = document.getElementById("new-chain-form");
  const newErrorBox = document.getElementById("new-form-error");
  let newSteps = [];

  function renderNewSteps() {
    const el = document.getElementById("new-chain-steps");
    el.innerHTML = "";
    newSteps.forEach((step, i) => {
      const row = document.createElement("div");
      row.className = "kv-row";
      row.innerHTML = `
        <select data-k="process_type" style="flex: 2;"></select>
        <input data-k="sequence_order" type="number" min="1" placeholder="Seq" style="flex: 1;" value="${step.sequence_order}">
        <input data-k="expected_days" type="number" min="0" placeholder="Days" style="flex: 1;" value="${step.expected_days}">
        <label class="flex items-center gap-2 text-sm"><input data-k="is_required" type="checkbox" style="width:auto;" ${step.is_required ? "checked" : ""}> Required</label>
        <button type="button" class="btn btn-ghost btn-sm" data-remove>Remove</button>
      `;
      const select = row.querySelector('[data-k="process_type"]');
      processTypes.forEach((t) => select.appendChild(new Option(t.name, t.id, false, String(t.id) === String(step.process_type))));

      row.querySelectorAll("[data-k]").forEach((input) => {
        const key = input.dataset.k;
        const evt = input.type === "checkbox" ? "change" : "input";
        input.addEventListener(evt, () => {
          step[key] = input.type === "checkbox" ? input.checked : input.value;
        });
      });
      row.querySelector("[data-remove]").addEventListener("click", () => {
        newSteps.splice(i, 1);
        renderNewSteps();
      });
      el.appendChild(row);
    });
  }

  document.getElementById("new-add-step").addEventListener("click", () => {
    newSteps.push({ process_type: processTypes[0]?.id || "", sequence_order: newSteps.length + 1, expected_days: 1, is_required: true });
    renderNewSteps();
  });

  function resetNewForm() {
    Utils.clearFieldErrors(newForm);
    newErrorBox.hidden = true;
    newForm.reset();
    newSteps = [];
    renderNewSteps();
  }

  document.getElementById("new-cancel-btn").addEventListener("click", () => showView("list"));

  newForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(newForm);
    newErrorBox.hidden = true;

    const data = new FormData(newForm);
    const payload = {
      name: data.get("name"),
      description: data.get("description") || "",
      is_active: data.get("is_active") === "true",
      expected_total_days: data.get("expected_total_days") ? Number(data.get("expected_total_days")) : null,
      steps: newSteps.map((s) => ({
        process_type: Number(s.process_type),
        sequence_order: Number(s.sequence_order),
        expected_days: s.expected_days === "" ? null : Number(s.expected_days),
        is_required: !!s.is_required,
      })),
    };

    try {
      await Api.post(AppConfig.ENDPOINTS.PROCESS_CHAINS, payload);
      chains = await Api.get(AppConfig.ENDPOINTS.PROCESS_CHAINS);
      renderList();
      showView("list");
    } catch (err) {
      if (err.status === 400 && err.data) {
        Utils.applyFieldErrors(newForm, err.data, newErrorBox);
      } else {
        newErrorBox.textContent = "Something went wrong. Please try again.";
        newErrorBox.hidden = false;
      }
    }
  });

  // ---------- Detail: tabs ----------

  const tabSettingsBtn = document.getElementById("tab-btn-settings");
  const tabStepsBtn = document.getElementById("tab-btn-steps");
  const tabSettings = document.getElementById("tab-settings");
  const tabSteps = document.getElementById("tab-steps");

  function setDetailTab(tab) {
    tabSettingsBtn.classList.toggle("active", tab === "settings");
    tabStepsBtn.classList.toggle("active", tab === "steps");
    tabSettings.classList.toggle("hidden", tab !== "settings");
    tabSteps.classList.toggle("hidden", tab !== "steps");
  }
  tabSettingsBtn.addEventListener("click", () => setDetailTab("settings"));
  tabStepsBtn.addEventListener("click", () => setDetailTab("steps"));

  document.getElementById("detail-back").addEventListener("click", async (e) => {
    e.preventDefault();
    chains = await Api.get(AppConfig.ENDPOINTS.PROCESS_CHAINS);
    renderList();
    showView("list");
  });

  async function openDetail(id) {
    currentChain = await Api.get(`${AppConfig.ENDPOINTS.PROCESS_CHAINS}${id}/`);
    document.getElementById("detail-name").textContent = currentChain.name;
    fillSettingsForm();
    renderSteps();
    setDetailTab("settings");
    showView("detail");
  }

  // ---------- Detail: Chain Settings tab ----------

  const settingsForm = document.getElementById("settings-form");
  const settingsErrorBox = document.getElementById("settings-form-error");

  function fillSettingsForm() {
    Utils.clearFieldErrors(settingsForm);
    settingsErrorBox.hidden = true;
    settingsForm.name.value = currentChain.name;
    settingsForm.expected_total_days.value = currentChain.expected_total_days ?? "";
    settingsForm.is_active.value = String(currentChain.is_active);
    settingsForm.description.value = currentChain.description || "";
  }

  settingsForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(settingsForm);
    settingsErrorBox.hidden = true;

    const payload = {
      name: settingsForm.name.value,
      expected_total_days: settingsForm.expected_total_days.value ? Number(settingsForm.expected_total_days.value) : null,
      is_active: settingsForm.is_active.value === "true",
      description: settingsForm.description.value,
    };

    try {
      currentChain = await Api.patch(`${AppConfig.ENDPOINTS.PROCESS_CHAINS}${currentChain.id}/`, payload);
      document.getElementById("detail-name").textContent = currentChain.name;
    } catch (err) {
      if (err.status === 400 && err.data) {
        Utils.applyFieldErrors(settingsForm, err.data, settingsErrorBox);
      } else {
        settingsErrorBox.textContent = "Something went wrong. Please try again.";
        settingsErrorBox.hidden = false;
      }
    }
  });

  // ---------- Detail: Manage Steps tab ----------

  const stepsErrorBox = document.getElementById("steps-error");
  const stepFormCard = document.getElementById("step-form-card");
  const stepForm = document.getElementById("step-form");
  const stepProcessTypeSelect = stepForm.querySelector('[name="process_type"]');

  function renderSteps() {
    const el = document.getElementById("steps-rows");
    const steps = currentChain.steps.slice().sort((a, b) => a.sequence_order - b.sequence_order);
    if (!steps.length) {
      el.innerHTML = '<div class="empty-state">No steps yet.</div>';
      return;
    }
    el.innerHTML = steps.map((st) => `
      <div class="step-item">
        <div class="step-num">${st.sequence_order}</div>
        <div class="step-name">${Utils.escapeHtml(processTypeName(st.process_type))}</div>
        <div class="step-days">${st.expected_days ?? "—"}d</div>
        <span class="loctag">${st.is_required ? "Required" : "Optional"}</span>
        <button class="btn btn-ghost btn-sm" data-edit-step="${st.id}">Edit</button>
        <button class="btn btn-ghost btn-sm" data-remove-step="${st.id}">Remove</button>
      </div>
    `).join("");

    Utils.qsa("[data-edit-step]", el).forEach((btn) => {
      btn.addEventListener("click", () => openStepForm(steps.find((s) => s.id === Number(btn.dataset.editStep))));
    });
    Utils.qsa("[data-remove-step]", el).forEach((btn) => {
      btn.addEventListener("click", () => removeStep(Number(btn.dataset.removeStep)));
    });
  }

  document.getElementById("add-step-btn").addEventListener("click", () => openStepForm(null));
  document.getElementById("step-cancel-btn").addEventListener("click", () => stepFormCard.classList.add("hidden"));

  function openStepForm(step) {
    Utils.clearFieldErrors(stepForm);
    stepsErrorBox.hidden = true;
    stepForm.reset();
    stepProcessTypeSelect.innerHTML = "";
    processTypes.forEach((t) => stepProcessTypeSelect.appendChild(new Option(t.name, t.id)));

    stepForm.id.value = step ? step.id : "";
    if (step) {
      stepProcessTypeSelect.value = step.process_type;
      stepForm.sequence_order.value = step.sequence_order;
      stepForm.expected_days.value = step.expected_days ?? "";
      stepForm.is_required.value = String(step.is_required);
    } else {
      stepForm.sequence_order.value = currentChain.steps.length + 1;
    }
    stepFormCard.classList.remove("hidden");
  }

  async function removeStep(stepId) {
    Modal.open({
      title: "Remove step?",
      body: "<p>This can't be undone.</p>",
      confirmLabel: "Remove",
      danger: true,
      onConfirm: async () => {
        await Api.delete(`${AppConfig.ENDPOINTS.PROCESS_CHAIN_STEPS}${stepId}/`);
        currentChain = await Api.get(`${AppConfig.ENDPOINTS.PROCESS_CHAINS}${currentChain.id}/`);
        renderSteps();
      },
    });
  }

  stepForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(stepForm);
    stepsErrorBox.hidden = true;

    const payload = {
      chain: currentChain.id,
      process_type: Number(stepProcessTypeSelect.value),
      sequence_order: Number(stepForm.sequence_order.value),
      expected_days: stepForm.expected_days.value ? Number(stepForm.expected_days.value) : null,
      is_required: stepForm.is_required.value === "true",
    };
    const id = stepForm.id.value;

    try {
      if (id) {
        await Api.patch(`${AppConfig.ENDPOINTS.PROCESS_CHAIN_STEPS}${id}/`, payload);
      } else {
        await Api.post(AppConfig.ENDPOINTS.PROCESS_CHAIN_STEPS, payload);
      }
      currentChain = await Api.get(`${AppConfig.ENDPOINTS.PROCESS_CHAINS}${currentChain.id}/`);
      renderSteps();
      stepFormCard.classList.add("hidden");
    } catch (err) {
      if (err.status === 400 && err.data) {
        Utils.applyFieldErrors(stepForm, err.data, stepsErrorBox);
      } else {
        stepsErrorBox.textContent = "Something went wrong. Please try again.";
        stepsErrorBox.hidden = false;
      }
    }
  });

  renderList();
  showView("list");
});

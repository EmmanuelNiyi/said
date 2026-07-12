document.addEventListener("DOMContentLoaded", async () => {
  const [types0, chains] = await Promise.all([
    Api.get(AppConfig.ENDPOINTS.SAMPLE_TYPES),
    Api.get(AppConfig.ENDPOINTS.PROCESS_CHAINS),
  ]);
  let types = types0;

  function chainName(id) {
    return chains.find((c) => c.id === id)?.name || "—";
  }

  const formCard = document.getElementById("form-card");
  const form = document.getElementById("type-form");
  const errorBox = document.getElementById("form-error");
  const chainSelect = form.default_process_chain;

  function renderRows() {
    const tbody = document.getElementById("rows");
    if (!types.length) {
      tbody.innerHTML = '<tr><td colspan="4"><div class="empty-state">No sample types yet.</div></td></tr>';
      return;
    }
    tbody.innerHTML = types.map((t) => `
      <tr>
        <td class="fw6">${Utils.escapeHtml(t.name)}</td>
        <td class="text-muted">${Utils.escapeHtml(t.description || "—")}</td>
        <td class="text-muted">${t.default_process_chain ? Utils.escapeHtml(chainName(t.default_process_chain)) : "—"}</td>
        <td class="col-actions"><button class="btn btn-ghost btn-sm" data-edit="${t.id}">Edit</button></td>
      </tr>
    `).join("");

    Utils.qsa("[data-edit]", tbody).forEach((btn) => {
      btn.addEventListener("click", () => openForm(types.find((t) => t.id === Number(btn.dataset.edit))));
    });
  }

  function openForm(type) {
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;
    form.reset();
    form.id.value = type ? type.id : "";
    chainSelect.innerHTML = '<option value="">— None —</option>';
    chains.forEach((c) => chainSelect.appendChild(new Option(c.name, c.id)));
    if (type) {
      form.name.value = type.name;
      form.description.value = type.description || "";
      if (type.default_process_chain) chainSelect.value = type.default_process_chain;
    }
    formCard.classList.remove("hidden");
    form.name.focus();
  }

  function closeForm() {
    formCard.classList.add("hidden");
  }

  document.getElementById("add-btn").addEventListener("click", () => openForm(null));
  document.getElementById("cancel-btn").addEventListener("click", closeForm);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;

    const payload = {
      name: form.name.value,
      description: form.description.value,
      default_process_chain: chainSelect.value ? Number(chainSelect.value) : null,
    };
    const id = form.id.value;

    try {
      if (id) {
        await Api.patch(`${AppConfig.ENDPOINTS.SAMPLE_TYPES}${id}/`, payload);
      } else {
        await Api.post(AppConfig.ENDPOINTS.SAMPLE_TYPES, payload);
      }
      types = await Api.get(AppConfig.ENDPOINTS.SAMPLE_TYPES);
      renderRows();
      closeForm();
    } catch (err) {
      if (err.status === 400 && err.data) {
        Utils.applyFieldErrors(form, err.data, errorBox);
      } else {
        errorBox.textContent = "Something went wrong. Please try again.";
        errorBox.hidden = false;
      }
    }
  });

  renderRows();
});

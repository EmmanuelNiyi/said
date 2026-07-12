document.addEventListener("DOMContentLoaded", async () => {
  let types = await Api.get(AppConfig.ENDPOINTS.PROCESS_TYPES);

  const formCard = document.getElementById("form-card");
  const form = document.getElementById("type-form");
  const errorBox = document.getElementById("form-error");

  function renderRows() {
    const tbody = document.getElementById("rows");
    if (!types.length) {
      tbody.innerHTML = '<tr><td colspan="4"><div class="empty-state">No process types yet.</div></td></tr>';
      return;
    }
    tbody.innerHTML = types.map((t) => `
      <tr>
        <td class="fw6">${Utils.escapeHtml(t.name)}</td>
        <td class="text-muted">${Utils.escapeHtml(t.description || "—")}</td>
        <td>${t.is_active ? "Active" : "Inactive"}</td>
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
    if (type) {
      form.name.value = type.name;
      form.description.value = type.description || "";
      form.is_active.value = String(type.is_active);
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
      is_active: form.is_active.value === "true",
    };
    const id = form.id.value;

    try {
      if (id) {
        await Api.patch(`${AppConfig.ENDPOINTS.PROCESS_TYPES}${id}/`, payload);
      } else {
        await Api.post(AppConfig.ENDPOINTS.PROCESS_TYPES, payload);
      }
      types = await Api.get(AppConfig.ENDPOINTS.PROCESS_TYPES);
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

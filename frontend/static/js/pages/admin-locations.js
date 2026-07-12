document.addEventListener("DOMContentLoaded", async () => {
  let locations = await Api.get(AppConfig.ENDPOINTS.LOCATIONS);

  const expanded = new Set(locations.filter((l) => l.parent == null).map((l) => l.id));
  let selectedId = null;

  const treeEl = document.getElementById("tree");
  const form = document.getElementById("location-form");
  const errorBox = document.getElementById("form-error");
  const heading = document.getElementById("form-heading");
  const clearBtn = document.getElementById("clear-btn");
  const deleteBtn = document.getElementById("delete-btn");
  const submitBtn = document.getElementById("submit-btn");
  const parentSelect = document.getElementById("f-parent");

  function hasChildren(id) {
    return locations.some((l) => l.parent === id);
  }

  function renderTree() {
    const rows = LocationTree.buildRows(locations, expanded);
    LocationTree.render(treeEl, rows, {
      selectedId,
      onSelect: (id) => { selectedId = id; renderTree(); loadForm(id); },
      onToggle: (id) => {
        expanded.has(id) ? expanded.delete(id) : expanded.add(id);
        renderTree();
      },
    });
  }

  function populateParentOptions(excludeId) {
    const options = excludeId ? locations.filter((l) => l.id !== excludeId) : locations;
    LocationTree.renderOptions(parentSelect, options, { includeBlank: "— None (top level) —" });
  }

  function loadForm(id) {
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;
    const loc = locations.find((l) => l.id === id);
    if (!loc) return;

    heading.textContent = "Edit Location";
    submitBtn.textContent = "Save";
    clearBtn.classList.remove("hidden");
    deleteBtn.classList.remove("hidden");

    form.id.value = loc.id;
    form.name.value = loc.name;
    form.location_type.value = loc.location_type;
    form.description.value = loc.description || "";
    populateParentOptions(loc.id);
    if (loc.parent != null) parentSelect.value = loc.parent;
  }

  function resetForm() {
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;
    selectedId = null;
    renderTree();

    heading.textContent = "Add Location";
    submitBtn.textContent = "Create Location";
    clearBtn.classList.add("hidden");
    deleteBtn.classList.add("hidden");

    form.reset();
    form.id.value = "";
    populateParentOptions();
  }

  clearBtn.addEventListener("click", resetForm);

  deleteBtn.addEventListener("click", () => {
    if (hasChildren(selectedId)) {
      errorBox.textContent = "This location has children — remove or reassign them before deleting it.";
      errorBox.hidden = false;
      return;
    }
    Modal.open({
      title: "Delete location?",
      body: "<p>This can't be undone.</p>",
      confirmLabel: "Delete",
      danger: true,
      onConfirm: async () => {
        await Api.delete(`${AppConfig.ENDPOINTS.LOCATIONS}${selectedId}/`);
        locations = await Api.get(AppConfig.ENDPOINTS.LOCATIONS);
        resetForm();
      },
    });
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;

    const payload = {
      name: form.name.value,
      location_type: form.location_type.value,
      parent: parentSelect.value ? Number(parentSelect.value) : null,
      description: form.description.value,
    };
    const id = form.id.value;

    try {
      if (id) {
        await Api.patch(`${AppConfig.ENDPOINTS.LOCATIONS}${id}/`, payload);
      } else {
        await Api.post(AppConfig.ENDPOINTS.LOCATIONS, payload);
      }
      locations = await Api.get(AppConfig.ENDPOINTS.LOCATIONS);
      resetForm();
    } catch (err) {
      if (err.status === 400 && err.data) {
        Utils.applyFieldErrors(form, err.data, errorBox);
      } else {
        errorBox.textContent = "Something went wrong. Please try again.";
        errorBox.hidden = false;
      }
    }
  });

  populateParentOptions();
  renderTree();
});

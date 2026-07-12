document.addEventListener("DOMContentLoaded", async () => {
  const params = Utils.getQueryParams();
  const lookups = await Lookups.ready();
  let movementsData = await Api.get(AppConfig.ENDPOINTS.SAMPLE_MOVEMENTS);

  let selectedSample = null;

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
    const tbody = document.getElementById("movement-rows");
    if (!movementsData.length) {
      tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state">No movements logged yet.</div></td></tr>';
      return;
    }
    const sorted = movementsData.slice().sort((a, b) => (b.moved_at || "").localeCompare(a.moved_at || ""));
    tbody.innerHTML = sorted.map((m) => `
      <tr>
        <td class="code">${Utils.escapeHtml(Lookups.sampleCode(m.sample))}</td>
        <td class="text-muted">${m.from_location ? Utils.escapeHtml(Lookups.locationName(m.from_location)) : "—"}</td>
        <td class="text-muted">${Utils.escapeHtml(Lookups.locationName(m.to_location))}</td>
        <td class="text-muted">${Utils.escapeHtml(Lookups.userName(m.moved_by))}</td>
        <td class="text-muted">${Utils.escapeHtml(m.reason || "—")}</td>
        <td class="text-muted">${Utils.formatDate(m.moved_at, { withTime: true })}</td>
      </tr>
    `).join("");
  }

  // ---------- Form: static selects ----------

  LocationTree.renderOptions(document.getElementById("f-to-location"), lookups.locations);

  const movedBySelect = document.getElementById("f-moved-by");
  lookups.users.forEach((u) => movedBySelect.appendChild(new Option(Lookups.userName(u.id), u.id)));

  // ---------- Form: sample searchable select ----------

  const sampleSearch = document.getElementById("f-sample-search");
  const sampleIdInput = document.getElementById("f-sample-id");
  const fromLocationBox = document.getElementById("from-location-box");

  const ss = SearchableSelect.attach({
    textInput: sampleSearch,
    hiddenInput: sampleIdInput,
    items: lookups.samples,
    labelFn: (s) => s.sample_code,
    onSelect: (sample) => {
      selectedSample = sample;
      fromLocationBox.textContent = Lookups.locationPath(sample.current_location);
    },
  });

  // ---------- Submit ----------

  const form = document.getElementById("movement-form");
  const errorBox = document.getElementById("form-error");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;

    if (!selectedSample) {
      errorBox.textContent = "Pick a sample first.";
      errorBox.hidden = false;
      return;
    }

    const data = new FormData(form);
    const payload = {
      sample: selectedSample.id,
      from_location: selectedSample.current_location,
      to_location: Number(data.get("to_location")),
      moved_by: Number(data.get("moved_by")),
      moved_at: data.get("moved_at"),
      reason: data.get("reason") || "",
    };

    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.setAttribute("disabled", "true");

    try {
      await Api.post(AppConfig.ENDPOINTS.SAMPLE_MOVEMENTS, payload);
      movementsData = await Api.get(AppConfig.ENDPOINTS.SAMPLE_MOVEMENTS);
      renderBrowse();
      setTab("browse");
      form.reset();
      fromLocationBox.textContent = "Select a sample first";
      selectedSample = null;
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

  if (params.sample) {
    const sample = Lookups.sample(Number(params.sample));
    if (sample) ss.setValue(sample);
  }

  setTab(params.tab === "form" || params.sample ? "form" : "browse");
});

document.addEventListener("DOMContentLoaded", async () => {
  const lookups = await Lookups.ready();

  const typeSelect = document.getElementById("f-sample-type");
  const receivedBySelect = document.getElementById("f-received-by");
  const chainSelect = document.getElementById("f-chain");

  lookups.sampleTypes.forEach((t) => {
    const opt = document.createElement("option");
    opt.value = t.id;
    opt.textContent = t.name;
    typeSelect.appendChild(opt);
  });

  LocationTree.renderOptions(document.getElementById("f-location"), lookups.locations);

  lookups.users.forEach((u) => {
    const opt = document.createElement("option");
    opt.value = u.id;
    opt.textContent = Lookups.userName(u.id);
    receivedBySelect.appendChild(opt);
  });

  lookups.processChains.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c.id;
    opt.textContent = c.name;
    chainSelect.appendChild(opt);
  });

  const editor = MetadataEditor.create(document.getElementById("metadata-editor"), {});

  const form = document.getElementById("register-form");
  const errorBox = document.getElementById("form-error");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    Utils.clearFieldErrors(form);
    errorBox.hidden = true;

    const data = new FormData(form);
    const payload = {
      sample_code: data.get("sample_code"),
      sample_type: Number(data.get("sample_type")),
      current_location: Number(data.get("current_location")),
      current_status: data.get("current_status"),
      received_at: data.get("received_at"),
      received_by: Number(data.get("received_by")),
      metadata: editor.getValue(),
    };
    if (data.get("process_chain")) payload.process_chain = Number(data.get("process_chain"));

    const submitBtn = form.querySelector("button[type=submit]");
    submitBtn.setAttribute("disabled", "true");

    try {
      const sample = await Api.post(AppConfig.ENDPOINTS.SAMPLES, payload);
      window.location.href = `/app/samples/${sample.id}/`;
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
});

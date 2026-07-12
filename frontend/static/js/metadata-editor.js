/*
  metadata-editor.js
  Repeatable key/value row editor for a Sample's free-form `metadata` JSON
  field (Patient ID, Age, Organ, Diagnosis, ...) — the schema is
  deliberately open-ended, so the UI has to be too.

  Usage:
    const editor = MetadataEditor.create(container, { 'Patient ID': 'PT-1' });
    ...
    const metadata = editor.getValue(); // -> { 'Patient ID': 'PT-1', ... }
*/

const MetadataEditor = (() => {
  function create(container, initialPairs = {}) {
    let rows = Object.entries(initialPairs).map(([k, v]) => ({ k, v: String(v) }));

    function render() {
      container.innerHTML = "";

      rows.forEach((row, i) => {
        const rowEl = document.createElement("div");
        rowEl.className = "kv-row";

        const keyInput = document.createElement("input");
        keyInput.placeholder = "Field";
        keyInput.value = row.k;
        keyInput.addEventListener("input", () => { row.k = keyInput.value; });

        const valInput = document.createElement("input");
        valInput.placeholder = "Value";
        valInput.value = row.v;
        valInput.addEventListener("input", () => { row.v = valInput.value; });

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn btn-ghost btn-sm";
        removeBtn.textContent = "Remove";
        removeBtn.addEventListener("click", () => {
          rows.splice(i, 1);
          render();
        });

        rowEl.append(keyInput, valInput, removeBtn);
        container.appendChild(rowEl);
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-sm";
      addBtn.textContent = "+ Add Field";
      addBtn.addEventListener("click", () => {
        rows.push({ k: "", v: "" });
        render();
      });
      container.appendChild(addBtn);
    }

    function getValue() {
      const out = {};
      rows.forEach(({ k, v }) => {
        if (k.trim()) out[k.trim()] = v;
      });
      return out;
    }

    render();
    return { getValue };
  }

  return { create };
})();

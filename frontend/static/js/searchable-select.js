/*
  searchable-select.js
  Small vanilla combobox for picking a Sample or Location out of a
  potentially long list: a text input filters as you type, a dropdown
  shows matches, picking one fills a hidden id input and the visible
  label. No new dependency — just enough behavior for the Process/
  Movement forms' "Sample" field and any long <select> that would
  otherwise be an unusable wall of options.

  Usage:
    <div class="ss-wrap">
      <input type="text" id="sample-search">
      <input type="hidden" id="sample-id">
    </div>
    SearchableSelect.attach({
      textInput: document.getElementById('sample-search'),
      hiddenInput: document.getElementById('sample-id'),
      items: samples,
      labelFn: (s) => s.sample_code,
      onSelect: (item) => { ... },
    });
*/

const SearchableSelect = (() => {
  function attach({ textInput, hiddenInput, items, labelFn, onSelect, placeholder }) {
    const wrap = textInput.closest(".ss-wrap") || textInput.parentElement;
    const dropdown = document.createElement("div");
    dropdown.className = "ss-dropdown hidden";
    wrap.appendChild(dropdown);

    if (placeholder) textInput.placeholder = placeholder;

    function close() {
      dropdown.classList.add("hidden");
      dropdown.innerHTML = "";
    }

    function selectItem(item) {
      textInput.value = labelFn(item);
      if (hiddenInput) hiddenInput.value = item.id;
      close();
      onSelect?.(item);
    }

    function open(query) {
      const q = query.trim().toLowerCase();
      const matches = (q ? items.filter((it) => labelFn(it).toLowerCase().includes(q)) : items).slice(0, 30);

      dropdown.innerHTML = "";
      if (!matches.length) {
        dropdown.innerHTML = '<div class="ss-empty">No matches</div>';
      } else {
        matches.forEach((item) => {
          const opt = document.createElement("div");
          opt.className = "ss-option";
          opt.textContent = labelFn(item);
          opt.addEventListener("mousedown", (e) => {
            e.preventDefault();
            selectItem(item);
          });
          dropdown.appendChild(opt);
        });
      }
      dropdown.classList.remove("hidden");
    }

    textInput.addEventListener("input", () => {
      if (hiddenInput) hiddenInput.value = "";
      open(textInput.value);
    });
    textInput.addEventListener("focus", () => open(textInput.value));
    textInput.addEventListener("blur", () => setTimeout(close, 100));

    return {
      setItems(newItems) { items = newItems; },
      setValue(item) { if (item) selectItem(item); },
    };
  }

  return { attach };
})();

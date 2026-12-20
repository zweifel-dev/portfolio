type Field = HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement;
const fields = 'input[type="range"], .inquiry-form :is(input, textarea, select)';
let snapshot: HTMLElement | null;
let focused: Element | null;

// The prerendered tree is replaced by createRoot. Keep a reference only until
// the first commit so native interactions survive a slow script download.
export function rememberSnapshot(root: HTMLElement) {
  if (!root.querySelector("main[data-snapshot]")) return;
  snapshot = root.querySelector("[data-studio], [data-base=ft]");
  if (snapshot) focused = document.activeElement;
}

function restoreNativeControls(root: HTMLElement) {
  if (!snapshot) return;
  const panels = root.querySelectorAll("details");
  snapshot.querySelectorAll("details").forEach((old, i) => {
    const panel = panels[i];
    if (!panel || panel.querySelector("summary")?.textContent !== old.querySelector("summary")?.textContent) return;
    if (old.open) panel.open = true;
    if (focused === old.querySelector("summary")) panel.querySelector("summary")?.focus({ preventScroll: true });
  });

  const metric = snapshot.querySelector<HTMLInputElement>('input[name="foxtrail-metric"]:checked');
  if (metric && !metric.defaultChecked) {
    root.querySelector<HTMLInputElement>(`input[name="foxtrail-metric"][value="${CSS.escape(metric.value)}"]`)?.click();
  }

  const controls = root.querySelectorAll<Field>(fields);
  snapshot.querySelectorAll<Field>(fields).forEach((old, i) => {
    const field = controls[i];
    if (!field || field.type !== old.type || field.name !== old.name) return;
    // Leave untouched fields alone, especially a topic selected by the URL.
    if (old instanceof HTMLSelectElement) {
      if (old.selectedOptions[0] && !old.selectedOptions[0].defaultSelected) {
        field.value = old.value;
        field.dispatchEvent(new Event("change", { bubbles: true }));
      }
    } else if (old.value !== old.defaultValue) {
      if (field instanceof HTMLInputElement && field.type === "range") {
        field.valueAsNumber = Number(old.value);
      } else {
        field.value = old.value;
      }
      field.dispatchEvent(new Event("input", { bubbles: true }));
    }
    if (focused === old) field.focus({ preventScroll: true });
  });
  snapshot = focused = null;
}

// Replay only a marked preview control, never a link or a form submission.
export function restorePreview() {
  const root = document.getElementById("root");
  restoreNativeControls(root);
  root.dispatchEvent(new Event("preview-ready"));
  const action = root.dataset.preview;
  if (!action) return;
  delete root.dataset.preview;
  root.querySelector<HTMLButtonElement>(`button[data-preview="${CSS.escape(action)}"]`)?.click();
}

// Replay only a marked preview control, never a link or a form submission.
export function restorePreview() {
  const root = document.getElementById("root");
  root.dispatchEvent(new Event("preview-ready"));
  const action = root.dataset.preview;
  if (!action) return;
  delete root.dataset.preview;
  root.querySelector<HTMLButtonElement>(`button[data-preview="${CSS.escape(action)}"]`)?.click();
}

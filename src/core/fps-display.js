/** Update the diagnostic overlay without changing the DOM when the displayed value is unchanged. */
export function updateFpsDisplay(element, fps, enabled) {
  if (element.hidden === enabled) element.hidden = !enabled;
  if (!enabled) return;
  const text = `${Math.round(Number.isFinite(fps) ? Math.max(0, fps) : 0)} FPS`;
  if (element.textContent !== text) element.textContent = text;
}

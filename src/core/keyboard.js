// Keep global shortcuts out of the way of browser shortcuts and native controls.
export function handlePanelShortcut(event, togglePanel, player, effectShortcuts) {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
  const target = event.target;
  if (target?.isContentEditable || target?.closest?.("input, select, textarea")) return;

  if (event.key === "h" || event.key === "H") {
    togglePanel();
  } else if (event.key === " " && player && !target?.closest?.("button, a, summary, [role=button]")) {
    event.preventDefault();
    player.toggle();
  } else if (effectShortcuts && !event.shiftKey) {
    const { entries, currentId, select } = effectShortcuts;
    const id = effectIdForKey(event.key, entries, currentId);
    if (id && id !== currentId) {
      event.preventDefault();
      select(id);
    }
  }
}

function effectIdForKey(key, entries, currentId) {
  const usable = (entry) => entry?.effect && !entry.error;
  // Number keys correspond to the displayed list numbers, even if a row is broken.
  if (/^[1-9]$/.test(key)) {
    const entry = entries[Number(key) - 1];
    return usable(entry) ? entry.id : undefined;
  }
  if (key !== "ArrowLeft" && key !== "ArrowRight") return;
  const direction = key === "ArrowLeft" ? -1 : 1;
  const current = entries.findIndex((entry) => entry.id === currentId);
  const start = current < 0 && direction === -1 ? 0 : current;
  for (let step = 1; step <= entries.length; step++) {
    const index = (start + direction * step + entries.length) % entries.length;
    if (usable(entries[index])) return entries[index].id;
  }
}

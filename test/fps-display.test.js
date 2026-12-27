import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { updateFpsDisplay } from "../src/core/fps-display.js";

test("FPS is hidden by default and displays rounded measured frame rate when enabled", () => {
  const defaults = JSON.parse(fs.readFileSync(new URL("../config/default-settings.json", import.meta.url)));
  const overlay = { hidden: true, textContent: "0 FPS" };
  assert.equal(defaults.showFps, false);
  updateFpsDisplay(overlay, 59.6, defaults.showFps);
  assert.deepEqual(overlay, { hidden: true, textContent: "0 FPS" });
  updateFpsDisplay(overlay, 59.6, true);
  assert.deepEqual(overlay, { hidden: false, textContent: "60 FPS" });
  updateFpsDisplay(overlay, 29.4, true);
  assert.equal(overlay.textContent, "29 FPS");
  updateFpsDisplay(overlay, 29.4, false);
  assert.equal(overlay.hidden, true);
});

test("FPS avoids redundant writes and handles invalid measurements", () => {
  let text = "60 FPS", writes = 0;
  const overlay = { hidden: false, get textContent() { return text; }, set textContent(value) { text = value; writes++; } };
  updateFpsDisplay(overlay, 60.3, true);
  assert.equal(writes, 0);
  updateFpsDisplay(overlay, NaN, true);
  assert.equal(text, "0 FPS");
  assert.equal(writes, 1);
});

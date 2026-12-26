import assert from "node:assert/strict";
import test from "node:test";
import { handlePanelShortcut } from "../src/core/keyboard.js";

function dispatch(key, { tags = [], player = true, effects, currentId = "middle", ...eventProps } = {}) {
  const calls = [];
  const event = {
    key,
    target: {
      closest: (selector) => tags.some((tag) => selector.split(", ").includes(tag)) ? {} : null,
    },
    preventDefault: () => calls.push("preventDefault"),
    ...eventProps,
  };
  handlePanelShortcut(event, () => calls.push("panel"), player ? { toggle: () => calls.push("playback") } : null,
    effects && { entries: effects, currentId, select: (id) => calls.push(id) });
  return calls;
}

test("space on a focused interactive control preserves its native action", () => {
  for (const tag of ["button", "a", "summary", "[role=button]"]) {
    assert.deepEqual(dispatch(" ", { tags: [tag] }), [], tag);
  }
});

test("space on the page toggles playback only if a player exists", () => {
  assert.deepEqual(dispatch(" "), ["preventDefault", "playback"]);
  assert.deepEqual(dispatch(" ", { player: false }), []);
});

test("text inputs and editable regions keep their typing behavior", () => {
  for (const tag of ["input", "select", "textarea"]) {
    assert.deepEqual(dispatch(" ", { tags: [tag] }), [], tag);
    assert.deepEqual(dispatch("h", { tags: [tag] }), [], tag);
  }
  assert.deepEqual(dispatch("h", { target: { isContentEditable: true } }), []);
});

test("modifier combinations and repeated or consumed events are ignored", () => {
  for (const flag of ["ctrlKey", "metaKey", "altKey", "repeat", "defaultPrevented", "isComposing"]) {
    assert.deepEqual(dispatch("h", { [flag]: true }), [], flag);
    assert.deepEqual(dispatch(" ", { [flag]: true }), [], flag);
  }
});

test("plain H toggles the deck once", () => {
  assert.deepEqual(dispatch("h"), ["panel"]);
  assert.deepEqual(dispatch("H"), ["panel"]);
  assert.deepEqual(dispatch("h", { repeat: true }), []);
  assert.deepEqual(dispatch("x"), []);
});

const effects = [
  { id: "first", effect: {} },
  { id: "broken", error: "load failed" },
  { id: "middle", effect: {} },
  { id: "last", effect: {} },
];

test("arrows navigate in display order, skip failed effects and wrap", () => {
  assert.deepEqual(dispatch("ArrowLeft", { effects }), ["preventDefault", "first"]);
  assert.deepEqual(dispatch("ArrowRight", { effects }), ["preventDefault", "last"]);
  assert.deepEqual(dispatch("ArrowRight", { effects, currentId: "last" }), ["preventDefault", "first"]);
  assert.deepEqual(dispatch("ArrowLeft", { effects, currentId: "first" }), ["preventDefault", "last"]);
});

test("number shortcuts use visible row numbers and ignore unavailable rows", () => {
  assert.deepEqual(dispatch("1", { effects }), ["preventDefault", "first"]);
  assert.deepEqual(dispatch("2", { effects }), []);
  assert.deepEqual(dispatch("4", { effects }), ["preventDefault", "last"]);
  assert.deepEqual(dispatch("9", { effects }), []);
  assert.deepEqual(dispatch("3", { effects }), []);
});

test("empty, all-failed and single-current lists do not consume arrow events", () => {
  for (const entries of [[], [effects[1]], [effects[2]]]) {
    assert.deepEqual(dispatch("ArrowLeft", { effects: entries }), []);
    assert.deepEqual(dispatch("ArrowRight", { effects: entries }), []);
  }
});

test("effect navigation works when the current effect is absent", () => {
  assert.deepEqual(dispatch("ArrowRight", { effects, currentId: "missing" }), ["preventDefault", "first"]);
  assert.deepEqual(dispatch("ArrowLeft", { effects, currentId: "missing" }), ["preventDefault", "last"]);
});

test("effect shortcuts preserve native field behavior and modified keys", () => {
  for (const key of ["ArrowLeft", "ArrowRight", "1"]) {
    for (const tag of ["input", "select", "textarea"]) {
      assert.deepEqual(dispatch(key, { effects, tags: [tag] }), [], tag);
    }
    assert.deepEqual(dispatch(key, { effects, target: { isContentEditable: true } }), []);
    for (const flag of ["ctrlKey", "metaKey", "altKey", "shiftKey", "repeat", "defaultPrevented", "isComposing"]) {
      assert.deepEqual(dispatch(key, { effects, [flag]: true }), [], flag);
    }
  }
});

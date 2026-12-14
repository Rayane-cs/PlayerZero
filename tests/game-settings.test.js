import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_KEYBOARD_BINDINGS,
  readSettings,
  saveSettings,
  SETTINGS_KEY,
} from "../src/game-settings.js";

class MemoryStorage {
  value = null;

  getItem(key) {
    return key === SETTINGS_KEY ? this.value : null;
  }

  setItem(key, value) {
    if (key === SETTINGS_KEY) this.value = value;
  }
}

test("settings preserve valid key bindings and default invalid or reserved keys", () => {
  const storage = new MemoryStorage();
  storage.value = JSON.stringify({
    keyboardBindings: {
      moveLeft: ["z", "Escape"],
      jump: ["Tab", " "],
    },
  });

  const { values } = readSettings(storage);

  assert.deepEqual(values.keyboardBindings.moveLeft, ["z", "arrowleft"]);
  assert.deepEqual(values.keyboardBindings.jump, ["w", " "]);
  assert.deepEqual(values.keyboardBindings.run, DEFAULT_KEYBOARD_BINDINGS.run);
});

test("saving another setting keeps customized keyboard bindings", () => {
  const storage = new MemoryStorage();
  saveSettings(storage, {
    keyboardBindings: {
      ...DEFAULT_KEYBOARD_BINDINGS,
      dash: ["v"],
    },
  });

  const values = saveSettings(storage, { master: 42 });

  assert.equal(values.master, 42);
  assert.deepEqual(values.keyboardBindings.dash, ["v"]);
});

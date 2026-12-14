import assert from "node:assert/strict";
import test from "node:test";
import {
  createPlayerKeyboardBindings,
  DEFAULT_LOCAL_COOP_BINDINGS,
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

test("local co-op controls default to distinct, normalized keyboard profiles", () => {
  const storage = new MemoryStorage();
  storage.value = JSON.stringify({
    localCoopBindings: {
      playerOne: { moveLeft: "z", attack: "Escape" },
      playerTwo: { moveLeft: "ArrowLeft", heal: "Tab" },
    },
  });

  const { values } = readSettings(storage);

  assert.equal(values.localCoopBindings.playerOne.moveLeft, "z");
  assert.equal(values.localCoopBindings.playerOne.attack, DEFAULT_LOCAL_COOP_BINDINGS.playerOne.attack);
  assert.equal(values.localCoopBindings.playerTwo.moveLeft, "arrowleft");
  assert.equal(values.localCoopBindings.playerTwo.heal, DEFAULT_LOCAL_COOP_BINDINGS.playerTwo.heal);
  assert.deepEqual(
    createPlayerKeyboardBindings(values.localCoopBindings.playerOne).moveLeft,
    ["z", "z"],
  );
  assert.deepEqual(
    createPlayerKeyboardBindings(values.localCoopBindings.playerTwo).jump,
    ["arrowup", "arrowup"],
  );
});

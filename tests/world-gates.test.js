import assert from "node:assert/strict";
import test from "node:test";
import { WORLD_THEMES } from "../src/engine/SystemThemes.js";
import {
  getWorldCardState,
  loadUnlockedWorlds,
  saveUnlockedWorlds,
  WORLD_GATES_STORAGE_KEY,
} from "../src/world-gates.js";
import { IMPLEMENTED_WORLD_IDS, SCENES, WORLD_ENTRIES } from "../src/scenes/worldScenes.js";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }
}

test("future worlds stay locked while their lobby cards remain configured", () => {
  const unlocked = new Set(WORLD_THEMES.map(({ id }) => id));
  const solved = new Set(WORLD_THEMES.map(({ id }) => id));

  for (const world of WORLD_THEMES.slice(1)) {
    assert.equal(getWorldCardState(world.id, unlocked, solved), "locked");
  }

  assert.equal(WORLD_ENTRIES.length, 7);
  assert.equal(Object.hasOwn(SCENES, "World1Scene"), true);
  for (const world of WORLD_ENTRIES.slice(1)) {
    assert.ok(world.cardImage);
    assert.equal(world.sceneName, null);
    assert.equal(world.puzzleImage, null);
    assert.equal(Object.hasOwn(SCENES, `World${Number(world.number)}Scene`), false);
  }

  assert.deepEqual([...IMPLEMENTED_WORLD_IDS], [WORLD_THEMES[0].id]);
  assert.equal(
    getWorldCardState(WORLD_THEMES[0].id, new Set([WORLD_THEMES[0].id]), new Set()),
    "puzzle",
  );
});

test("saved gate progress cannot unlock unavailable worlds", () => {
  const storage = new MemoryStorage();
  storage.setItem(
    WORLD_GATES_STORAGE_KEY,
    JSON.stringify(WORLD_THEMES.slice(1).map(({ id }) => id)),
  );

  const progress = loadUnlockedWorlds(storage, {
    [WORLD_THEMES[1].id]: true,
  });

  assert.deepEqual(progress.ids, [WORLD_THEMES[0].id]);

  const saved = saveUnlockedWorlds(storage, WORLD_THEMES.map(({ id }) => id));
  assert.deepEqual(saved, [WORLD_THEMES[0].id]);
});

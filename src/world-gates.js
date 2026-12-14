import { WORLD_THEMES } from "./engine/SystemThemes.js";
import { IMPLEMENTED_WORLD_IDS } from "./scenes/worldScenes.js";

export const WORLD_GATES_STORAGE_KEY = "player-zero-world-gates";
export const WORLD_PUZZLES_SOLVED_STORAGE_KEY = "player-zero-world-puzzles-solved";
const VALID_WORLD_IDS = new Set(WORLD_THEMES.map(({ id }) => id));
const DEFAULT_UNLOCKED_WORLD_IDS = [...IMPLEMENTED_WORLD_IDS];

function applyWorldOverrides(ids, overrides) {
  const unlocked = new Set(ids);
  for (const [worldId, solved] of Object.entries(overrides)) {
    if (!VALID_WORLD_IDS.has(worldId) || typeof solved !== "boolean") continue;
    if (solved) unlocked.add(worldId);
    else unlocked.delete(worldId);
  }
  return [...unlocked];
}

function loadWorldIds(storage, key, defaults, overrides, errorMessage) {
  try {
    const stored = storage.getItem(key);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) throw new Error(errorMessage);
    return {
      ids: applyWorldOverrides(
        [...defaults, ...parsed.filter((id) => VALID_WORLD_IDS.has(id))],
        overrides,
      ),
      error: "",
    };
  } catch {
    return {
      ids: applyWorldOverrides(defaults, overrides),
      error: errorMessage,
    };
  }
}

function saveWorldIds(storage, key, ids) {
  const validIds = [...new Set(Array.from(ids).filter((id) => VALID_WORLD_IDS.has(id)))];
  storage.setItem(key, JSON.stringify(validIds));
  return validIds;
}

export function loadUnlockedWorlds(storage, overrides = {}) {
  const progress = loadWorldIds(
    storage,
    WORLD_GATES_STORAGE_KEY,
    DEFAULT_UNLOCKED_WORLD_IDS,
    overrides,
    "Saved world gate progress could not be read.",
  );
  return {
    ...progress,
    ids: progress.ids.filter((worldId) => IMPLEMENTED_WORLD_IDS.has(worldId)),
  };
}

export function saveUnlockedWorlds(storage, ids) {
  return saveWorldIds(
    storage,
    WORLD_GATES_STORAGE_KEY,
    [...ids].filter((worldId) => IMPLEMENTED_WORLD_IDS.has(worldId)),
  );
}

export function loadSolvedWorlds(storage, overrides = {}) {
  return loadWorldIds(
    storage,
    WORLD_PUZZLES_SOLVED_STORAGE_KEY,
    [],
    overrides,
    "Saved world puzzle progress could not be read.",
  );
}

export function saveSolvedWorlds(storage, ids) {
  return saveWorldIds(storage, WORLD_PUZZLES_SOLVED_STORAGE_KEY, ids);
}

export function getWorldCardState(worldId, unlockedWorlds, solvedWorlds) {
  if (!IMPLEMENTED_WORLD_IDS.has(worldId) || !unlockedWorlds.has(worldId)) return "locked";
  return solvedWorlds.has(worldId) ? "solved" : "puzzle";
}

export function createShuffledPuzzleOrder(tileCount = 81, random = Math.random) {
  if (!Number.isInteger(tileCount) || tileCount < 2) {
    throw new RangeError("Puzzle tile count must be an integer greater than one.");
  }
  if (typeof random !== "function") {
    throw new TypeError("Puzzle shuffle requires a random number function.");
  }

  const order = Array.from({ length: tileCount }, (_, index) => index);
  for (let index = order.length - 1; index > 0; index -= 1) {
    const sample = random();
    if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
      throw new RangeError("Puzzle shuffle random value must be between zero and one.");
    }
    const swapIndex = Math.floor(sample * (index + 1));
    [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
  }

  if (order.every((tile, index) => tile === index)) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order;
}

export function swapPuzzleTiles(order, firstIndex, secondIndex) {
  if (
    !Array.isArray(order) ||
    !Number.isInteger(firstIndex) ||
    !Number.isInteger(secondIndex) ||
    firstIndex < 0 ||
    secondIndex < 0 ||
    firstIndex >= order.length ||
    secondIndex >= order.length
  ) {
    throw new RangeError("Puzzle tile positions must be valid board indexes.");
  }
  const nextOrder = order.slice();
  [nextOrder[firstIndex], nextOrder[secondIndex]] = [
    nextOrder[secondIndex],
    nextOrder[firstIndex],
  ];
  return nextOrder;
}

export function isPuzzleSolved(order) {
  return order.every((tile, index) => tile === index);
}

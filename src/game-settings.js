export const SETTINGS_KEY = "player-zero-settings";
export const DEFAULT_KEYBOARD_BINDINGS = Object.freeze({
  moveLeft: Object.freeze(["a", "arrowleft"]),
  moveRight: Object.freeze(["d", "arrowright"]),
  jump: Object.freeze(["w", " "]),
  climbUp: Object.freeze(["w", "arrowup"]),
  climbDown: Object.freeze(["s", "arrowdown"]),
  run: Object.freeze(["shift"]),
  dash: Object.freeze(["c"]),
  attack: Object.freeze(["x"]),
  heal: Object.freeze(["q"]),
});
export const DEFAULT_LOCAL_COOP_BINDINGS = Object.freeze({
  playerOne: Object.freeze({
    moveLeft: "a",
    moveRight: "d",
    jump: "w",
    climbUp: "w",
    climbDown: "s",
    run: "shift",
    dash: "c",
    attack: "x",
    heal: "q",
  }),
  playerTwo: Object.freeze({
    moveLeft: "arrowleft",
    moveRight: "arrowright",
    jump: "arrowup",
    climbUp: "arrowup",
    climbDown: "arrowdown",
    run: ".",
    dash: "/",
    attack: "enter",
    heal: ";",
  }),
});
export const DEFAULT_SETTINGS = Object.freeze({
  master: 80,
  music: 60,
  effects: 70,
  uiScale: 100,
  keyboardBindings: DEFAULT_KEYBOARD_BINDINGS,
  localCoopBindings: DEFAULT_LOCAL_COOP_BINDINGS,
});

const SPECIAL_KEY_NAMES = new Set([
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowup",
  "backspace",
  "delete",
  "end",
  "enter",
  "home",
  "insert",
  "pagedown",
  "pageup",
  "shift",
]);
const KEY_LABELS = {
  " ": "SPACE",
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  arrowup: "↑",
};

export function normalizeKeyboardKey(value) {
  if (typeof value !== "string") return null;
  const key = value.toLowerCase();
  if (
    key === "escape" ||
    key === "tab" ||
    key === "control" ||
    key === "alt" ||
    key === "meta" ||
    key === "capslock" ||
    /^f(?:[1-9]|1[0-2])$/.test(key)
  ) {
    return null;
  }
  if (SPECIAL_KEY_NAMES.has(key)) return key;
  if (key.length === 1 && key.charCodeAt(0) >= 32 && key.charCodeAt(0) !== 127) {
    return key;
  }
  return null;
}

export function keyboardKeyLabel(key) {
  return KEY_LABELS[key] || key.toUpperCase();
}

export function normalizeKeyboardBindings(value) {
  const bindings = value && typeof value === "object" ? value : {};
  return Object.fromEntries(
    Object.entries(DEFAULT_KEYBOARD_BINDINGS).map(([action, defaults]) => [
      action,
      defaults.map((fallback, index) => {
        const key = Array.isArray(bindings[action])
          ? normalizeKeyboardKey(bindings[action][index])
          : null;
        return key ?? fallback;
      }),
    ]),
  );
}

export function normalizeLocalCoopBindings(value) {
  const bindings = value && typeof value === "object" ? value : {};
  return Object.fromEntries(
    Object.entries(DEFAULT_LOCAL_COOP_BINDINGS).map(([player, defaults]) => {
      const profile = bindings[player] && typeof bindings[player] === "object"
        ? bindings[player]
        : {};
      return [
        player,
        Object.fromEntries(
          Object.entries(defaults).map(([action, fallback]) => [
            action,
            normalizeKeyboardKey(profile[action]) ?? fallback,
          ]),
        ),
      ];
    }),
  );
}

export function createPlayerKeyboardBindings(profile) {
  return Object.fromEntries(
    Object.entries(DEFAULT_KEYBOARD_BINDINGS).map(([action]) => [
      action,
      [profile[action], profile[action]],
    ]),
  );
}

export function normalizeSettings(value) {
  const settings = value && typeof value === "object" ? value : {};
  return {
    master: normalizePercent(settings.master, DEFAULT_SETTINGS.master),
    music: normalizePercent(settings.music, DEFAULT_SETTINGS.music),
    effects: normalizePercent(settings.effects, DEFAULT_SETTINGS.effects),
    uiScale: normalizeScale(settings.uiScale, DEFAULT_SETTINGS.uiScale),
    keyboardBindings: normalizeKeyboardBindings(settings.keyboardBindings),
    localCoopBindings: normalizeLocalCoopBindings(settings.localCoopBindings),
  };
}

export function readSettings(storage) {
  try {
    const stored = storage.getItem(SETTINGS_KEY);
    return {
      values: normalizeSettings(stored ? JSON.parse(stored) : null),
      error: "",
    };
  } catch {
    return {
      values: normalizeSettings(null),
      error: "Saved settings could not be read.",
    };
  }
}

export function saveSettings(storage, updates) {
  const current = readSettings(storage).values;
  const values = normalizeSettings({ ...current, ...updates });
  storage.setItem(SETTINGS_KEY, JSON.stringify(values));
  return values;
}

function normalizePercent(value, fallback) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : fallback;
}

function normalizeScale(value, fallback) {
  return Number.isFinite(value) ? Math.min(125, Math.max(80, value)) : fallback;
}

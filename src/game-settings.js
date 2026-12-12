export const SETTINGS_KEY = "player-zero-settings";
export const DEFAULT_SETTINGS = Object.freeze({
  master: 80,
  music: 60,
  effects: 70,
  uiScale: 100,
});

export function normalizeSettings(value) {
  const settings = value && typeof value === "object" ? value : {};
  return {
    master: normalizePercent(settings.master, DEFAULT_SETTINGS.master),
    music: normalizePercent(settings.music, DEFAULT_SETTINGS.music),
    effects: normalizePercent(settings.effects, DEFAULT_SETTINGS.effects),
    uiScale: normalizeScale(settings.uiScale, DEFAULT_SETTINGS.uiScale),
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

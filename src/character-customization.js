export const CUSTOMIZATION_STORAGE_KEY = "player-zero-character-customization";

export const CUSTOMIZATION_CATEGORIES = [
  { id: "hair", name: "Hair" },
  { id: "outfits", name: "Outfits" },
  { id: "outfit-colors", name: "Outfit colors" },
  { id: "shoes", name: "Shoes" },
  { id: "weapons", name: "Weapons" },
  { id: "accessories", name: "Accessories" },
];

export const COSMETIC_ITEMS = [
  {
    id: "palette-wayfarer",
    name: "Wayfarer",
    category: "outfit-colors",
    assetUrl: "/assets/sprites/player.png",
    unlocked: true,
    price: 0,
    unlockRequirement: "Available from the start",
    color: { filter: "none", swatch: "#747474" },
  },
  {
    id: "palette-ember",
    name: "Ember",
    category: "outfit-colors",
    assetUrl: "/assets/sprites/player.png",
    unlocked: true,
    price: 0,
    unlockRequirement: "Available from the start",
    color: {
      filter: "sepia(0.65) saturate(1.35) hue-rotate(330deg)",
      swatch: "#b85d45",
    },
  },
  {
    id: "palette-glacier",
    name: "Glacier",
    category: "outfit-colors",
    assetUrl: "/assets/sprites/player.png",
    unlocked: true,
    price: 0,
    unlockRequirement: "Available from the start",
    color: {
      filter: "sepia(0.4) saturate(1.35) hue-rotate(175deg)",
      swatch: "#6998bd",
    },
  },
  {
    id: "palette-moss",
    name: "Moss",
    category: "outfit-colors",
    assetUrl: "/assets/sprites/player.png",
    unlocked: true,
    price: 0,
    unlockRequirement: "Available from the start",
    color: {
      filter: "sepia(0.55) saturate(1.3) hue-rotate(55deg)",
      swatch: "#7f9d65",
    },
  },
];

const CATEGORY_IDS = new Set(CUSTOMIZATION_CATEGORIES.map(({ id }) => id));
const ITEM_BY_ID = new Map(COSMETIC_ITEMS.map((item) => [item.id, item]));
const PROFILE_KEY = `${CUSTOMIZATION_STORAGE_KEY}:`;

export function createDefaultCustomization() {
  return {
    version: 1,
    items: Object.fromEntries(
      CUSTOMIZATION_CATEGORIES.map(({ id }) => [
        id,
        id === "outfit-colors" ? "palette-wayfarer" : null,
      ]),
    ),
  };
}

export function normalizeCustomization(value) {
  const result = createDefaultCustomization();
  if (!value || typeof value !== "object" || !value.items || typeof value.items !== "object") {
    return result;
  }

  for (const category of CUSTOMIZATION_CATEGORIES) {
    const item = ITEM_BY_ID.get(value.items[category.id]);
    if (item?.category === category.id && item.unlocked) {
      result.items[category.id] = item.id;
    }
  }
  return result;
}

export function getCustomizationItem(id) {
  return ITEM_BY_ID.get(id) || null;
}

export function getCustomizationItems(categoryId) {
  if (!CATEGORY_IDS.has(categoryId)) return [];
  return COSMETIC_ITEMS.filter((item) => item.category === categoryId && item.unlocked);
}

export function getCustomizationFilter(customization) {
  const selectedItem = ITEM_BY_ID.get(customization?.items?.["outfit-colors"]);
  return selectedItem?.category === "outfit-colors" && selectedItem.unlocked
    ? selectedItem.color?.filter || "none"
    : "none";
}

export function randomizeCustomization(customization, random = Math.random) {
  const result = normalizeCustomization(customization);
  for (const category of CUSTOMIZATION_CATEGORIES) {
    const items = getCustomizationItems(category.id);
    const alternatives = items.filter((item) => item.id !== result.items[category.id]);
    if (alternatives.length === 0) continue;

    const value = random();
    const index = Math.min(
      alternatives.length - 1,
      Math.max(0, Math.floor(value * alternatives.length)),
    );
    result.items[category.id] = alternatives[index].id;
  }
  return result;
}

export function loadCharacterProfile(storage, characterId) {
  const key = getProfileKey(characterId);
  const stored = storage.getItem(key);
  if (stored === null) {
    return { name: "", customization: createDefaultCustomization() };
  }

  let profile;
  try {
    profile = JSON.parse(stored);
  } catch (error) {
    throw new Error("Saved appearance could not be read.", { cause: error });
  }
  if (!profile || typeof profile !== "object") {
    throw new Error("Saved appearance has an invalid format.");
  }

  return {
    name: typeof profile.name === "string" ? profile.name.trim().slice(0, 24) : "",
    customization: normalizeCustomization(profile.customization),
  };
}

export function saveCharacterProfile(storage, characterId, name, customization) {
  const key = getProfileKey(characterId);
  const normalizedName = typeof name === "string" ? name.trim().slice(0, 24) : "";
  if (!normalizedName) throw new Error("Enter a character name to save.");

  storage.setItem(
    key,
    JSON.stringify({
      name: normalizedName,
      customization: normalizeCustomization(customization),
    }),
  );
}

function getProfileKey(characterId) {
  if (typeof characterId !== "string" || !characterId.trim()) {
    throw new Error("A character ID is required to load or save an appearance.");
  }
  return `${PROFILE_KEY}${characterId}`;
}

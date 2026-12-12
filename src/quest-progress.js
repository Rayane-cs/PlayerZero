export const MATAHA_DISCOVERIES_KEY = "player-zero-mataha-discoveries";
export const MATAHA_ROOM3_BOSS_ID = "mataha-room3-boss";

const QUEST_TARGETS = [
  {
    id: "mataha-golden-key",
    title: "Key to the Next World",
    lockedDescription: "Find the key that opens the path to the next world.",
    foundDescription: "The key to the next world has been found.",
  },
  {
    id: "mataha-hidden-pyramid",
    title: "Secret No. 1",
    lockedDescription: "Find the first secret hidden among Mataha's dunes.",
    foundDescription: "Secret No. 1 has been discovered.",
  },
];

const QUEST_TARGET_IDS = new Set([
  ...QUEST_TARGETS.map(({ id }) => id),
  MATAHA_ROOM3_BOSS_ID,
]);

export function loadDiscoveredQuestTargets(storage) {
  try {
    const stored = storage.getItem(MATAHA_DISCOVERIES_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) throw new Error("Saved quest progress is invalid.");
    return {
      ids: [...new Set(parsed.filter((id) => QUEST_TARGET_IDS.has(id)))],
      error: "",
    };
  } catch {
    return { ids: [], error: "Saved quest progress could not be read." };
  }
}

export function saveDiscoveredQuestTargets(storage, ids) {
  const validIds = [
    ...new Set(Array.from(ids).filter((id) => QUEST_TARGET_IDS.has(id))),
  ];
  storage.setItem(MATAHA_DISCOVERIES_KEY, JSON.stringify(validIds));
}

export function getMatahaQuests(discoveredIds) {
  const discovered = new Set(discoveredIds);
  return QUEST_TARGETS.map((quest) => {
    const complete = discovered.has(quest.id);
    return {
      kind: "main",
      status: complete ? "completed" : "locked",
      title: quest.title,
      iconUrl: quest.iconUrl,
      description: complete ? quest.foundDescription : quest.lockedDescription,
      badge: complete ? "Found" : "Not found",
      progress: complete ? 1 : 0,
      target: 1,
      rewards: [],
    };
  });
}

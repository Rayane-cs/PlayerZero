export const MATAHA_SECRET_TASKS = Object.freeze([
  Object.freeze({
    enemyType: "Scorpion",
    key: "scorpion",
    label: "Scorpions",
    required: 3,
    icon: "/assets/worlds/world-1/assets/icons/scorp_icon.png",
  }),
  Object.freeze({
    enemyType: "Scarab",
    key: "scarab",
    label: "Scarabs",
    required: 2,
    icon: "/assets/worlds/world-1/assets/icons/scarab_icon.png",
  }),
  Object.freeze({
    enemyType: "Jackal",
    key: "jackal",
    label: "Jackals",
    required: 1,
    icon: "/assets/worlds/world-1/assets/icons/jackal_icon.png",
  }),
]);

export function createMatahaSecretTaskProgress() {
  return Object.fromEntries(MATAHA_SECRET_TASKS.map(({ key }) => [key, 0]));
}

export function recordMatahaSecretTaskDefeat(progress, enemyType) {
  const task = MATAHA_SECRET_TASKS.find(({ enemyType: type }) => type === enemyType);
  if (!task || progress[task.key] >= task.required) return false;
  progress[task.key] += 1;
  return true;
}

export function isMatahaSecretTaskComplete(progress) {
  return MATAHA_SECRET_TASKS.every(
    ({ key, required }) => progress[key] >= required,
  );
}

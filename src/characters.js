export const CHARACTERS = [
  {
    id: "character-one",
    label: "Niro",
    spriteUrl: "/assets/sprites/niro-idle-6x4.png",
  },
];

export const CHARACTER_SLOTS = [
  CHARACTERS[0],
  { label: "Coming soon", locked: true },
  { label: "Coming soon", locked: true },
  { label: "Coming soon", locked: true },
];

export function getCharacter(id) {
  return CHARACTERS.find((character) => character.id === id) || CHARACTERS[0];
}

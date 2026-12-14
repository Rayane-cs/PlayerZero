export const CHARACTERS = [
  {
    id: "character-one",
    label: "Niro",
    spriteUrl: "/assets/sprites/niro-idle-4x2.png",
  },
  {
    id: "character-two",
    label: "Kimi",
    spriteUrl: "/assets/sprites/kimi/kimi-idle-6x4.png",
  },
];

export const CHARACTER_SLOTS = [CHARACTERS[0]];

export function getCharacter(id) {
  return CHARACTERS.find((character) => character.id === id) || CHARACTERS[0];
}

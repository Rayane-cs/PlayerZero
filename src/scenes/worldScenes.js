import {
  DEFAULT_WORLD_THEME_ID,
  WORLD_THEMES,
} from "../engine/SystemThemes.js";

export const LOBBY_SCENE = "LobbyScene";
export const TUTORIAL_SCENE = "TutorialScene";
export const INITIAL_GAME_SCENE = "World1Scene";
export const IMPLEMENTED_WORLD_IDS = new Set([WORLD_THEMES[0].id]);

export const SCENES = Object.fromEntries([
  [
    LOBBY_SCENE,
    {
      label: "The Hall of Seven",
      mapUrl: "/assets/worlds/lobby/lobby.json",
      themeId: DEFAULT_WORLD_THEME_ID,
      worldId: DEFAULT_WORLD_THEME_ID,
    },
  ],
  [
    TUTORIAL_SCENE,
    {
      label: "Forgotten Entrance - Tutorial",
      mapUrl: "/assets/worlds/world-1/rooms/room-0.json",
      themeId: DEFAULT_WORLD_THEME_ID,
      worldId: DEFAULT_WORLD_THEME_ID,
    },
  ],
  ...WORLD_THEMES.filter((theme) => IMPLEMENTED_WORLD_IDS.has(theme.id)).map((theme) => {
    const worldNumber = Number(theme.number);
    const sceneName = `World${worldNumber}Scene`;

    return [
      sceneName,
      {
        label: `World ${theme.number} - ${theme.name}`,
        worldId: theme.id,
        themeId: theme.id,
        initialRoom: 1,
        rooms: {
          1: `/assets/worlds/world-${worldNumber}/rooms/room-1.json`,
          2: `/assets/worlds/world-${worldNumber}/rooms/room-2.json`,
        },
      },
    ];
  }),
]);

SCENES.SurvivalWorld1Scene = {
  label: "World 01 - Mataha Survival",
  mapUrl: "/assets/worlds/world-1/rooms/sv_room_1.json",
  themeId: WORLD_THEMES[0].id,
  worldId: WORLD_THEMES[0].id,
};

export const WORLD_ENTRIES = WORLD_THEMES.map((theme, index) => ({
  ...theme,
  sceneName: IMPLEMENTED_WORLD_IDS.has(theme.id) ? `World${index + 1}Scene` : null,
  cardImage: `/assets/worlds/lobby/cards/world-${String(index + 1).padStart(2, "0")}.jpg`,
  puzzleImage:
    index === 0
      ? `/assets/worlds/lobby/puzzles/world-${String(index + 1).padStart(2, "0")}.jpg`
      : null,
}));
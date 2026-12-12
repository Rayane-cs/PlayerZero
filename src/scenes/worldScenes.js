import {
  DEFAULT_WORLD_THEME_ID,
  WORLD_THEMES,
} from "../engine/SystemThemes.js";

export const LOBBY_SCENE = "LobbyScene";
export const INITIAL_GAME_SCENE = "World1Scene";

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
  ...WORLD_THEMES.map((theme, index) => {
    const worldNumber = index + 1;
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
          3: `/assets/worlds/world-${worldNumber}/rooms/room-3.json`,
        },
      },
    ];
  }),
]);

export const WORLD_ENTRIES = WORLD_THEMES.map((theme, index) => ({
  ...theme,
  sceneName: `World${index + 1}Scene`,
  cardImage: `/assets/worlds/lobby/cards/world-${String(index + 1).padStart(2, "0")}.jpg`,
  puzzleImage:
    index < 2
      ? `/assets/worlds/lobby/puzzles/world-${String(index + 1).padStart(2, "0")}.jpg`
      : null,
}));
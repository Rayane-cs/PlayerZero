import { createMainMenu } from "./ui/main-menu.js";
import { createPreScene } from "./ui/pre-scene.js";
import { getCharacter } from "./src/characters.js";
import {
  createDefaultCustomization,
  loadCharacterProfile,
} from "./src/character-customization.js";
import { startPlayer } from "./src/engine/Game.js";
import {
  INITIAL_GAME_SCENE,
  LOBBY_SCENE,
  TUTORIAL_SCENE,
} from "./src/scenes/worldScenes.js";

const gameScreen = document.querySelector("#game-screen");
const params = new URLSearchParams(window.location.search);

if (params.has("play")) {
  gameScreen.hidden = false;
  const character = getCharacter(params.get("character"));
  const name = params.get("name")?.trim().slice(0, 24) || "Player";
  let customization = createDefaultCustomization();
  let customizationError = "";
  try {
    customization = loadCharacterProfile(localStorage, character.id).customization;
  } catch (error) {
    console.error(error);
    customizationError =
      "Saved appearance could not be loaded. The default appearance is being used.";
  }
  startPlayer(
    { ...character, name, customization, customizationError },
    params.get("scene") || INITIAL_GAME_SCENE,
  );
} else if (params.has("menu")) {
  createMainMenu({
    onStartGame: ({ mode }) => {
      const query = new URLSearchParams({
        play: "",
        character: getCharacter().id,
        name: "Player",
        scene: mode === "survival" ? "SurvivalWorld1Scene" : TUTORIAL_SCENE,
      });
      window.location.assign(`./?${query}`);
    },
  });
} else {
  createPreScene({
    onComplete: () =>
      createMainMenu({
        onStartGame: ({ mode }) => {
          const query = new URLSearchParams({
            play: "",
            character: getCharacter().id,
            name: "Player",
            scene: mode === "survival" ? "SurvivalWorld1Scene" : TUTORIAL_SCENE,
          });
          window.location.assign(`./?${query}`);
        },
      }),
  });
}

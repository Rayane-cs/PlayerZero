import { createMainMenu } from "./ui/main-menu.js";
import { createPreScene } from "./ui/pre-scene.js";
import { createCharacterSelect } from "./ui/character-select.js";
import { createTutorial } from "./ui/tutorial.js";
import { getCharacter } from "./src/characters.js";
import {
  createDefaultCustomization,
  loadCharacterProfile,
  saveCharacterProfile,
} from "./src/character-customization.js";
import { startPlayer } from "./src/engine/Game.js";
import {
  INITIAL_GAME_SCENE,
  LOBBY_SCENE,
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
} else if (params.has("tutorial")) {
  const character = getCharacter(params.get("character"));
  const name = params.get("name")?.trim().slice(0, 24) || "Player";
  let customization = createDefaultCustomization();
  try {
    customization = loadCharacterProfile(localStorage, character.id).customization;
  } catch (error) {
    console.error(error);
  }

  createTutorial({
    character,
    name,
    customization,
    onStartAdventure: () => {
      const query = new URLSearchParams({
        play: "",
        character: character.id,
        name,
        scene: LOBBY_SCENE,
      });
      window.location.assign(`./?${query}`);
    },
    onBackToCharacters: () => {
      const query = new URLSearchParams({
        "select-character": "",
        character: character.id,
      });
      window.location.assign(`./?${query}`);
    },
    onReturnToTitle: () => window.location.assign("./"),
  });
} else if (params.has("select-character")) {
  createCharacterSelect({
    initialCharacterId: params.get("character"),
    onStartGame: ({ characterId, name, customization }) => {
      try {
        saveCharacterProfile(localStorage, characterId, name, customization);
      } catch (error) {
        console.error(error);
        document.querySelector("#character-select-error").textContent =
          error.message || "Appearance could not be saved.";
        return;
      }

      const query = new URLSearchParams({
        tutorial: "",
        character: characterId,
        name,
      });
      window.location.assign(`./?${query}`);
    },
    onReturnToTitle: () => window.location.assign("./"),
  });
} else {
  createPreScene({
    onComplete: () =>
      createMainMenu({
        onStartGame: () => window.location.assign("./?select-character"),
      }),
  });
}

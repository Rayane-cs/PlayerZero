import { createMainMenu } from "./ui/main-menu.js";
import { createCharacterSelect } from "./ui/character-select.js";
import { createPreScene } from "./ui/pre-scene.js";
import { getCharacter } from "./src/characters.js";
import {
  createDefaultCustomization,
  loadCharacterProfile,
} from "./src/character-customization.js";
import { startPlayer } from "./src/engine/Game.js";
import { navigateWithFade } from "./ui/page-transition.js";
import {
  INITIAL_GAME_SCENE,
  LOBBY_SCENE,
  TUTORIAL_SCENE,
} from "./src/scenes/worldScenes.js";

const gameScreen = document.querySelector("#game-screen");
const params = new URLSearchParams(window.location.search);

function createTitleMenu() {
  let menu;
  menu = createMainMenu({
    onStartGame: ({ mode }) => {
      if (mode === "survival") {
        menu.hide();
        let characterStudio;
        characterStudio = createCharacterSelect({
          showAnimationTab: false,
          onStartGame: ({ characterId, name, customization }) => {
            characterStudio.remove();
            gameScreen.hidden = false;
            startPlayer(
              { ...getCharacter(characterId), name, customization },
              "SurvivalWorld1Scene",
            );
          },
          onReturnToTitle: () => {
            characterStudio.remove();
            menu.show();
          },
        });
        return;
      }

      if (mode === "local") {
        menu.hide();
        let characterStudio;
        function selectCoopCharacter(playerNumber, firstPlayer = null) {
          characterStudio = createCharacterSelect({
            showAnimationTab: false,
            persistProfile: playerNumber === 1,
            onStartGame: ({ characterId, name, customization }) => {
              characterStudio.remove();
              const player = { ...getCharacter(characterId), name, customization };
              if (playerNumber === 1) {
                selectCoopCharacter(2, player);
                return;
              }
              gameScreen.hidden = false;
              gameScreen.dataset.localMultiplayer = "true";
              startPlayer(firstPlayer, "World1Scene", { secondPlayer: player });
            },
            onReturnToTitle: () => {
              characterStudio.remove();
              menu.show();
            },
          });
        }
        selectCoopCharacter(1);
        return;
      }

      const query = new URLSearchParams({
        play: "",
        character: getCharacter().id,
        name: "Player",
        scene: TUTORIAL_SCENE,
      });
      navigateWithFade(`./?${query}`);
    },
  });
}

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
  createTitleMenu();
} else {
  createPreScene({
    onComplete: createTitleMenu,
  });
}

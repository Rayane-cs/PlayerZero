import { Renderer } from "./Renderer.js";
import { SoundEffects } from "./SoundEffects.js";
import { TiledMapLoader } from "./TiledMapLoader.js";
import {
  applyDamageHazards,
  isPlayerOnHazard,
  resolveDownAttackPogo,
} from "./DamageHazards.js";
import { createDynamicPlatforms, updateDynamicPlatforms } from "./MatahaSystems.js";
import {
  applyEncounterContactDamage,
  createMatahaEncounters,
  resolveMatahaBreakableAttacks,
  resolveMatahaAttacks,
  spawnMatahaEncounter,
  updateMatahaEncounters,
} from "./MatahaEncounters.js";
import { createDefaultCustomization } from "../character-customization.js";
import { Player } from "../Player.js";
import { CHARACTERS } from "../characters.js";
import {
  createPlayerKeyboardBindings,
  readSettings,
} from "../game-settings.js";
import {
  loadDiscoveredQuestTargets,
  MATAHA_ROOM3_BOSS_ID,
  saveDiscoveredQuestTargets,
} from "../quest-progress.js";
import {
  applyRoom3BossAttack,
  createRoom3BossEncounter,
  resolveRoom3BossPlayerAttack,
  ROOM3_BOSS_DEFEAT_DURATION,
  ROOM3_BOSS_STATE,
  setRoom3BossAIDebug,
  updateRoom3BossEncounter,
} from "./Room3BossEncounter.js";
import { getWorldTheme } from "./SystemThemes.js";
import { PauseMenu } from "../../ui/pause-menu.js";
import { WorldTaskScreen } from "../../ui/world-task-screen.js";
import { TutorialGuide } from "../../ui/tutorial-guide.js";
import {
  MATAHA_INTRO_LINES,
  TutorialCutscene,
} from "../../ui/tutorial-cutscene.js";
import { WorldLobby } from "../../ui/world-lobby.js";
import { navigateWithFade } from "../../ui/page-transition.js";
import {
  loadSolvedWorlds,
  loadUnlockedWorlds,
  saveSolvedWorlds,
} from "../world-gates.js";
import { CameraController, CAMERA_SETTINGS } from "./CameraController.js";
import {
  HEALTH_STAMINA_CONFIG,
  HealthStaminaHUD,
} from "../health-stamina HUD/index.js";
import {
  getLegacyDoor,
  getRoomDoorDestination,
  resolveSceneMap,
} from "./RoomNavigation.js";
import {
  INITIAL_GAME_SCENE,
  LOBBY_SCENE,
  SCENES,
  TUTORIAL_SCENE,
} from "../scenes/worldScenes.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";
import {
  createMatahaSecretTaskProgress,
  isMatahaSecretTaskComplete,
  recordMatahaSecretTaskDefeat,
} from "./world-task-progress.js";
import "./game.css";
import "../../ui/tutorial-guide.css";
import "../../ui/tutorial-cutscene.css";

const FADE_DURATION = 0.8 / ANIMATION_SPEED_MULTIPLIER;
const DOOR_INTERACTION_PADDING = 18;
const SURVIVAL_SPAWN_INTERVAL = 3.5;
const SURVIVAL_MAX_ACTIVE_ENEMIES = 8;
const ROOM1_SPAWN_INTERVAL = 3.5;
const ROOM1_MAX_ACTIVE_ENEMIES = 10;
const WORLD_GATE_UNLOCKED_OVERRIDES = {
  "world-01-mataha": true,
  "world-02-rose-city": false,
  "world-03-dragons-wall": false,
  "world-04-garden-of-hamma": false,
  "world-05-palace-of-a-thousand-arches": false,
  "world-06-marble-kingdom": false,
  "world-07-forgotten-empire": false,
};
const WORLD_PUZZLE_SOLVED_OVERRIDES = {
  "world-01-mataha": true,
  "world-02-rose-city": false,
  "world-03-dragons-wall": false,
  "world-04-garden-of-hamma": false,
  "world-05-palace-of-a-thousand-arches": false,
  "world-06-marble-kingdom": false,
  "world-07-forgotten-empire": false,
};

function easeInOutCubic(progress) {
  const clampedProgress = Math.max(0, Math.min(1, progress));
  return clampedProgress < 0.5
    ? 4 * clampedProgress ** 3
    : 1 - ((-2 * clampedProgress + 2) ** 3) / 2;
}

function isPlayerNearDoor(player, door) {
  return player.overlaps({
    x: door.x - DOOR_INTERACTION_PADDING,
    y: door.y - DOOR_INTERACTION_PADDING,
    width: door.width + DOOR_INTERACTION_PADDING * 2,
    height: door.height + DOOR_INTERACTION_PADDING * 2,
  });
}

export class Game {
  constructor({
    canvas,
    statusElement,
    interactionPromptElement,
    infoPanelElement,
    infoPanelCloseButton,
    gameOverElement,
    restartButton,
    exitButton,
    fadeElement,
    survivalHudElement,
    character = CHARACTERS[0],
    secondPlayer = null,
    initialScene = INITIAL_GAME_SCENE,
  }) {
    this.renderer = new Renderer(canvas);
    this.statusElement = statusElement;
    const settingsState = readSettings(window.localStorage);
    this.settings = settingsState.values;
    this.settingsError = settingsState.error;
    const questProgress = loadDiscoveredQuestTargets(window.localStorage);
    this.discoveredQuestTargets = new Set(questProgress.ids);
    this.questProgressError = questProgress.error;
    const gateProgress = loadUnlockedWorlds(window.localStorage, WORLD_GATE_UNLOCKED_OVERRIDES);
    this.unlockedWorlds = new Set(gateProgress.ids);
    this.worldGateError = gateProgress.error;
    const puzzleProgress = loadSolvedWorlds(
      window.localStorage,
      WORLD_PUZZLE_SOLVED_OVERRIDES,
    );
    this.solvedWorldPuzzles = new Set(puzzleProgress.ids);
    this.worldPuzzleProgressError = puzzleProgress.error;
    this.soundEffects = new SoundEffects((message) => this.showError(message));
    this.soundEffects.setVolumes(
      this.settings.master,
      this.settings.effects,
      this.settings.music,
    );
    this.interactionPromptElement = interactionPromptElement;
    this.infoPanelElement = infoPanelElement;
    this.gameOverElement = gameOverElement;
    this.fadeElement = fadeElement;
    this.bossNameBannerElement = document.querySelector("#boss-name-banner");
    this.mapLoader = new TiledMapLoader();
    this.initialScene = initialScene;
    this.tiledMap = null;
    this.currentRoomId = null;
    this.currentWorldId = undefined;
    this.player = new Player(0, 0);
    this.player.setControlBindings(
      secondPlayer
        ? createPlayerKeyboardBindings(this.settings.localCoopBindings.playerOne)
        : this.settings.keyboardBindings,
    );
    this.player.playerId = 1;
    this.configurePlayerCharacter(this.player, character);
    this.players = [this.player];
    this.localMultiplayer = Boolean(secondPlayer);
    if (secondPlayer) {
      this.secondPlayer = new Player(0, 0);
      this.secondPlayer.playerId = 2;
      this.secondPlayer.setControlBindings(
        createPlayerKeyboardBindings(this.settings.localCoopBindings.playerTwo),
      );
      this.configurePlayerCharacter(this.secondPlayer, secondPlayer);
      this.players.push(this.secondPlayer);
    }
    this.customizationError = character.customizationError || "";
    this.cameraController = new CameraController(CAMERA_SETTINGS);
    this.secondCameraController = this.localMultiplayer
      ? new CameraController(CAMERA_SETTINGS)
      : null;
    this.localCameraMode = "shared";
    this.cameraControllers = this.secondCameraController
      ? [this.cameraController, this.secondCameraController]
      : [this.cameraController];
    this.camera = this.cameraController.position;
    this.worldBounds = null;
    this.ladder = null;
    this.collisionRects = [];
    this.climbableRects = [];
    this.dynamicPlatforms = [];
    this.enemies = [];
    this.isSurvivalMode = false;
    this.room1SpawnPoints = [];
    this.room1SpawnTimer = 0;
    this.room1SpawnIndex = 0;
    this.survivalSpawnPoints = [];
    this.survivalSpawnTimer = 0;
    this.survivalSpawnIndex = 0;
    this.survivalElapsed = 0;
    this.survivalKills = 0;
    this.survivalHudElement = survivalHudElement;
    this.survivalTimeElement = survivalHudElement?.querySelector("#survival-time");
    this.survivalKillsElement = survivalHudElement?.querySelector("#survival-kills");
    this.worldTaskProgress = createMatahaSecretTaskProgress();
    this.worldTaskStarted = false;
    this.worldTaskCompleted = false;
    this.worldTaskTransitionStarted = false;
    this.worldClearScreenShown = false;
    this.bossEncounter = null;
    this.room3BossDefeated = false;
    this.checkpoint = null;
    this.lastSafePosition = null;
    this.respawnAtCheckpointAfterDamage = false;
    this.respawnToSafePlaceAfterDamage = false;
    this.activatedCheckpointId = null;
    this.solvedPuzzles = new Set();
    this.puzzleProgress = new Map();
    this.bossDefeated = false;
    this.pressedKeys = new Set();
    this.gameScreen = canvas.parentElement;
    this.healthStaminaHUD = new HealthStaminaHUD(this.gameScreen, {
      maxHealth: this.player.maxHealth,
      maxStamina: this.player.maxStamina,
      worldId: SCENES[initialScene] ? SCENES[initialScene].worldId : undefined,
      playerNumber: 1,
    });
    if (this.secondPlayer) {
      this.secondHealthStaminaHUD = new HealthStaminaHUD(this.gameScreen, {
        maxHealth: this.secondPlayer.maxHealth,
        maxStamina: this.secondPlayer.maxStamina,
        worldId: SCENES[initialScene] ? SCENES[initialScene].worldId : undefined,
        playerNumber: 2,
      });
    }
    this.doorPrompt = null;
    this.isLobby = false;
    this.currentWorldTheme = null;
    this.lobbyUI = new WorldLobby(this.gameScreen, {
      getUnlockedWorlds: () => this.unlockedWorlds,
      getSolvedWorlds: () => this.solvedWorldPuzzles,
      onWorldSolved: (world) => this.markWorldPuzzleSolved(world),
      onEnterWorld: (world) =>
        this.startSceneTransition({ sceneName: world.sceneName, roomId: 1 }),
    });
    this.paused = false;
    this.tutorialJourney = null;
    this.pauseMenu = new PauseMenu(this.gameScreen, {
      onResume: () => this.resumeGame(),
      onGoToLobby: () => this.goToLobby(),
      onQuitToMenu: () => {
        this.pauseMenu.close();
        navigateWithFade("./?menu");
      },
    });
    this.worldTaskScreen = new WorldTaskScreen(this.gameScreen);
    this.tutorialGuide = new TutorialGuide(this.gameScreen, () => {
      this.soundEffects.unlock();
      this.startTutorialCutscene();
    });
    this.tutorialCutscene = new TutorialCutscene(
      this.gameScreen,
      this.fadeElement,
      {
        onComplete: ({ phase }) => {
          if (phase === "escort") {
            this.tutorialJourney = "escorting";
            this.paused = false;
            this.clearPlayerInput();
            this.renderer.canvas.focus();
            return;
          }
          if (phase === "complete" && this.tutorialJourney === "mataha-intro") {
            this.tutorialJourney = "complete";
            this.paused = false;
            this.clearPlayerInput();
            this.startSceneTransition({ sceneName: "World1Scene", roomId: 1 });
          }
        },
        onTypeCharacter: () => this.soundEffects.play("typewriter"),
        onVoiceLine: (voice) => {
          if (voice) this.soundEffects.playTutorialVoice(voice);
          else this.soundEffects.stopTutorialVoice();
        },
        onExitInteract: () => this.startMatahaIntroCutscene(),
      },
    );
    this.transitionDirection = 0;
    this.transitionTarget = null;
    this.loadingScene = false;
    this.transitionProgress = 0;
    this.transitionDuration = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches
      ? 0.001
      : FADE_DURATION;
    this.fadeAlpha = 0;
    this.lastFrameTime = 0;
    this.environmentTime = null;
    this.suppressLandingSound = true;
    this.running = false;
    this.gameOver = false;
    this.updateHealthDisplay();
    for (const warning of [
      this.settingsError,
      this.questProgressError,
      this.worldGateError,
      this.worldPuzzleProgressError,
    ]) {
      if (warning) console.warn(warning);
    }
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.frame = this.frame.bind(this);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    infoPanelCloseButton.addEventListener("click", () => this.closeInfoPanel());
    infoPanelElement.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.closeInfoPanel();
    });
    infoPanelElement.addEventListener("click", (event) => {
      if (event.target === infoPanelElement) this.closeInfoPanel();
    });
    gameOverElement.addEventListener("cancel", (event) => event.preventDefault());
    restartButton.addEventListener("click", () => window.location.reload());
    exitButton.addEventListener("click", () => {
      gameOverElement.close();
      navigateWithFade("./");
    });
  }

  configurePlayerCharacter(player, character) {
    player.onAction = (action) =>
      this.bossEncounter?.movePredictor?.recordAction(action);
    player.name = character.name || "Player";
    player.characterId = character.id;
    player.characterLabel = character.label || "Adventurer";
    player.spriteUrl = character.spriteUrl;
    player.customization = character.customization || createDefaultCustomization();
  }

  async start() {
    try {
      const roomId = new URLSearchParams(window.location.search).get("room");
      await Promise.all([
        (async () => {
          for (const player of this.players) {
            await this.renderer.loadPlayerSprite(
              player.spriteUrl,
              player.characterId,
              true,
            );
          }
        })(),
        this.renderer.loadHealingVfx(),
        this.renderer.loadAirDashVfx(),
        this.renderer.loadFootstepVfx(),
        this.renderer.loadJumpLaunchVfx(),
        this.renderer.loadAttackVfx(),
        this.renderer.loadHitSparkVfx(),
        this.renderer.loadBloodSplatVfx(),
        this.loadScene(
          this.initialScene,
          roomId === null ? {} : { roomId },
        ),
      ]);
    } catch (error) {
      this.showError(error.message);
      console.error(error);
      return;
    }

    this.running = true;
    if (this.customizationError) this.showError(this.customizationError);
    requestAnimationFrame(this.frame);
  }

  onKeyDown(event) {
    const key = event.key.toLowerCase();
    this.soundEffects.unlock();
    if (this.tutorialCutscene.isBlocking) {
      event.preventDefault();
      this.tutorialCutscene.handleKeyDown(event);
      return;
    }
    if (key === "f3" && !event.repeat) {
      event.preventDefault();
      this.renderer.showCollisionBoxes = !this.renderer.showCollisionBoxes;
      return;
    }
    if (key === "f2" && !event.repeat) {
      event.preventDefault();
      this.renderer.showMovementDebug = !this.renderer.showMovementDebug;
      return;
    }
    if (this.infoPanelElement.open && key === "escape") {
      event.preventDefault();
      this.closeInfoPanel();
      return;
    }
    if (
      this.lobbyUI.isPuzzleOpen &&
      this.lobbyUI.handleKeyDown(event)
    ) {
      return;
    }
    if (this.worldTaskScreen.isOpen) {
      if (
        this.worldTaskScreen.mode === "task" &&
        !event.repeat &&
        (key === "t" || key === "escape")
      ) {
        event.preventDefault();
        this.worldTaskScreen.close();
        this.resumeGame();
        return;
      }
      if (
        this.worldTaskScreen.mode === "world-clear" &&
        key === "e" &&
        !event.repeat
      ) {
        event.preventDefault();
        this.worldTaskScreen.close();
        this.paused = false;
        this.clearPlayerInput();
        if (!this.startSceneTransition({ sceneName: LOBBY_SCENE })) {
          this.paused = true;
          this.worldTaskScreen.showWorldClear();
        }
        return;
      }
      event.preventDefault();
      return;
    }
    if (this.pauseMenu.isOpen) {
      if (this.pauseMenu.handleKeyDown(event)) return;
      this.clearPlayerInput();
      return;
    }
    if (
      key === "t" &&
      !event.repeat &&
      this.worldTaskStarted &&
      !this.worldTaskCompleted &&
      this.currentScene === "World1Scene" &&
      this.currentRoomId === 1
    ) {
      event.preventDefault();
      this.openWorldTaskScreen();
      return;
    }
    if (
      key === "escape" &&
      !event.repeat &&
      !this.gameOver &&
      !this.infoPanelElement.open &&
      this.transitionDirection === 0
    ) {
      event.preventDefault();
      this.pauseGame();
      return;
    }
    if (this.isLobby) {
      if (this.lobbyUI.handleKeyDown(event)) return;
      this.clearPlayerInput();
      return;
    }
    if (this.currentScene === TUTORIAL_SCENE) {
      this.tutorialGuide.handleKeyDown(event);
    }
    if (key === "e" || key === "i") event.preventDefault();
    if (!event.repeat) this.pressedKeys.add(key);
  }

  onKeyUp(event) {
    if (this.tutorialCutscene.isBlocking) {
      this.tutorialCutscene.handleKeyUp(event);
      return;
    }
    if (this.currentScene !== TUTORIAL_SCENE) return;
    if (
      this.paused ||
      this.gameOver ||
      this.infoPanelElement.open ||
      this.transitionDirection !== 0
    ) {
      this.tutorialGuide.cancelPending();
      return;
    }
    this.tutorialGuide.handleKeyUp(event);
  }

  pauseGame() {
    if (this.paused || this.gameOver || this.transitionDirection !== 0) return;
    this.paused = true;
    this.clearPlayerInput();
    for (const controller of this.cameraControllers) controller.clearShake();
    this.interactionPromptElement.hidden = true;
    const allowLobby =
      !this.isLobby &&
      !(
        this.currentScene === "World1Scene" &&
        this.currentRoomId === 1 &&
        this.worldTaskStarted &&
        !this.worldTaskCompleted
      ) &&
      !(
        this.currentScene === "World1Scene" &&
        this.currentRoomId === 2 &&
        !this.room3BossDefeated
      );
    this.pauseMenu.open({ allowLobby });
  }

  resumeGame() {
    if (!this.paused) return;
    this.paused = false;
    this.pauseMenu.close();
    this.clearPlayerInput();
    this.renderer.canvas.focus();
  }

  startTutorialCutscene() {
    if (
      this.currentScene !== TUTORIAL_SCENE ||
      this.tutorialCutscene.isBlocking
    ) {
      return;
    }
    this.paused = true;
    this.clearPlayerInput();
    for (const controller of this.cameraControllers) controller.clearShake();
    this.interactionPromptElement.hidden = true;
    this.tutorialGuide.hide();
    void this.tutorialCutscene.start(
      this.player,
      this.camera,
      this.renderer,
    );
  }

  goToLobby() {
    if (this.isLobby) {
      this.resumeGame();
      return;
    }
    if (
      this.currentScene === "World1Scene" &&
      this.currentRoomId === 1 &&
      this.worldTaskStarted &&
      !this.worldTaskCompleted
    ) {
      return;
    }
    if (
      this.currentScene === "World1Scene" &&
      this.currentRoomId === 2 &&
      !this.room3BossDefeated
    ) {
      return;
    }
    this.paused = false;
    this.pauseMenu.close();
    this.clearPlayerInput();
    if (!this.startSceneTransition({ sceneName: LOBBY_SCENE })) {
      this.paused = true;
      this.pauseMenu.open();
    }
  }

  markWorldPuzzleSolved(world) {
    this.solvedWorldPuzzles.add(world.id);
    try {
      saveSolvedWorlds(window.localStorage, this.solvedWorldPuzzles);
    } catch (error) {
      this.showError("World puzzle progress could not be saved.");
      console.error(error);
    }
    this.lobbyUI.updateDoors();
  }

  clearPlayerInput() {
    for (const player of this.players) {
      player.keys.clear();
      player.clearJumpState();
      player.dashQueued = false;
      player.attackQueued = false;
    }
    this.pressedKeys.clear();
  }

  startMatahaIntroCutscene() {
    if (
      this.currentScene !== TUTORIAL_SCENE ||
      this.tutorialJourney !== "at-exit" ||
      this.paused
    ) {
      return;
    }

    this.tutorialJourney = "mataha-intro";
    this.paused = true;
    this.clearPlayerInput();
    this.interactionPromptElement.hidden = true;
    this.soundEffects.unlock();
    if (
      !this.tutorialCutscene.startMatahaIntro(
        this.player,
        this.camera,
        this.renderer,
        MATAHA_INTRO_LINES,
      )
    ) {
      this.tutorialJourney = "at-exit";
      this.paused = false;
    }
  }

  updateTutorialEscortMovement() {
    if (
      this.currentScene !== TUTORIAL_SCENE ||
      this.tutorialJourney !== "escorting"
    ) {
      return;
    }

    const exitDoor = this.tiledMap.interactables.find(
      (object) => object.name === "tutorial-exit",
    );
    if (!exitDoor) {
      this.showError("The tutorial exit door is missing from this room.");
      this.tutorialJourney = "exit-error";
      this.clearPlayerInput();
      return;
    }
    if (isPlayerNearDoor(this.player, exitDoor)) {
      this.tutorialJourney = "at-exit";
      this.tutorialCutscene.setExitReady(true);
      this.clearPlayerInput();
      return;
    }

    this.player.keys.clear();
    this.player.keys.add(this.player.controlBindings.moveRight[0]);
    if (this.player.grounded && this.player.wallContactDirection > 0) {
      this.player.jumpHeld = true;
      this.player.jumpQueued = true;
    }
  }

  async loadScene(sceneName, destination = {}) {
    const scene = SCENES[sceneName];
    if (!scene) throw new Error(`Unknown target scene: ${sceneName || "(empty)"}`);
    const { mapUrl, roomId } = resolveSceneMap(scene, destination);

    const [tiledMap] = await Promise.all([
      this.mapLoader.load(mapUrl, {
        playerSpawnId: destination.playerSpawnId,
        requirePlayerSpawn: destination.requirePlayerSpawn,
        expectedRoomId: roomId,
        worldId: scene.worldId,
      }),
      scene.skyUrl ? this.renderer.loadSkyBackground(scene.skyUrl) : Promise.resolve(),
    ]);
    if (roomId !== null && tiledMap.roomId !== null && tiledMap.roomId !== roomId) {
      throw new Error(
        `Tiled map room property is ${tiledMap.roomId}, but room ${roomId} was requested.`,
      );
    }
    if (
      sceneName === "SurvivalWorld1Scene" &&
      tiledMap.enemySpawns.length === 0
    ) {
      throw new Error("Mataha survival room needs at least one enemy spawn point.");
    }
    if (
      ["World1Scene", "SurvivalWorld1Scene"].includes(sceneName) &&
      (tiledMap.roomId === 1 || tiledMap.roomId === 2)
    ) {
      await this.renderer.loadRoom1Background();
    }
    if (
      ["World1Scene", "SurvivalWorld1Scene"].includes(sceneName) &&
      tiledMap.roomId === 1 &&
      tiledMap.enemySpawns.some(
        (spawn) => spawn.properties.enemyType === "Scorpion",
      )
    ) {
      await this.renderer.loadScorpionSprite();
    }
    if (
      ["World1Scene", "SurvivalWorld1Scene"].includes(sceneName) &&
      tiledMap.enemySpawns.some((spawn) =>
        ["Jackal", "Scarab"].includes(spawn.properties.enemyType),
      )
    ) {
      await this.renderer.loadAncientEnemySprites();
    }
    if (
      tiledMap.layers.some((layer) =>
        (layer.tileObjects || []).some((tile) => tile.breakable),
      )
    ) {
      await this.renderer.loadBreakableAnimation();
    }
    if (sceneName === "World1Scene" && tiledMap.roomId === 2) {
      await this.renderer.loadRoom3Assets();
    }
    await this.renderer.loadQuestTargetSprites(tiledMap.questTargets);
    this.setMap(tiledMap, sceneName);
  }

  setMap(tiledMap, sceneName) {
    this.soundEffects.setMennyMainLoop(false);
    const scene = SCENES[sceneName];
    const spawnOffset =
      scene.playerSpawnAnchor === "center" ? 0.5 : 0;
    const playerSpawn = {
      x: tiledMap.playerSpawn.x - this.player.width * spawnOffset,
      y: tiledMap.playerSpawn.y - this.player.height * spawnOffset,
    };
    this.tiledMap = tiledMap;
    this.taskTrigger = tiledMap.taskTrigger;
    this.doorPrompt = null;
    this.currentScene = sceneName;
    this.currentRoomId = tiledMap.roomId;
    if (sceneName !== TUTORIAL_SCENE) this.tutorialJourney = null;
    this.isSurvivalMode = sceneName === "SurvivalWorld1Scene";
    this.survivalSpawnPoints = this.isSurvivalMode
      ? tiledMap.enemySpawns
      : [];
    this.room1SpawnPoints = [];
    this.room1SpawnTimer = 0;
    this.room1SpawnIndex = 0;
    this.survivalSpawnTimer = 0;
    this.survivalSpawnIndex = 0;
    this.survivalElapsed = 0;
    this.survivalKills = 0;
    if (this.survivalHudElement) {
      this.survivalHudElement.hidden = !this.isSurvivalMode;
    }
    this.updateSurvivalHUD();
    this.room3BossDefeated = this.discoveredQuestTargets.has(MATAHA_ROOM3_BOSS_ID);
    if (this.room3BossDefeated) {
      this.worldTaskStarted = true;
      this.worldTaskCompleted = true;
      this.worldTaskProgress = { scorpion: 3, scarab: 2, jackal: 1 };
    }
    if (
      this.localMultiplayer &&
      sceneName === "World1Scene" &&
      tiledMap.roomId === 1 &&
      this.worldTaskCompleted
    ) {
      this.worldTaskTransitionStarted = true;
    }
    this.bossEncounter = null;
    this.isLobby = sceneName === LOBBY_SCENE;
    this.currentWorldTheme = getWorldTheme(scene.themeId);
    this.lobbyUI.setVisible(this.isLobby);
    if (sceneName === TUTORIAL_SCENE) this.tutorialGuide.show();
    else this.tutorialGuide.hide();
    this.gameScreen.dataset.scene = sceneName;
    this.gameScreen.dataset.localMultiplayer = String(this.localMultiplayer);
    this.currentWorldId = scene.worldId;
    this.healthStaminaHUD.setWorld(scene.worldId);
    this.secondHealthStaminaHUD?.setWorld(scene.worldId);
    this.soundEffects.setBackgroundMusic(
      scene.worldId === "world-01-mataha" ? "world1" : null,
    );
    this.renderer.canvas.setAttribute("aria-label", SCENES[sceneName].label);
    const url = new URL(window.location.href);
    url.searchParams.set("play", "");
    url.searchParams.set("scene", sceneName);
    if (this.currentRoomId === null) url.searchParams.delete("room");
    else url.searchParams.set("room", String(this.currentRoomId));
    window.history.replaceState(null, "", url);
    this.players.forEach((player, index) => {
      player.x = playerSpawn.x + (index === 0 ? 0 : 72);
      player.y = playerSpawn.y;
      player.velocityX = 0;
      player.velocityY = 0;
      player.grounded = false;
      player.climbing = false;
      player.climbDirection = 0;
      player.dashTime = 0;
      player.dashVelocity = 0;
      player.attackTime = 0;
      player.attackQueued = false;
      player.keys.clear();
      player.clearJumpState();
      player.lastSafePosition = { x: player.x, y: player.y };
      player.checkpoint = { x: player.x, y: player.y };
      player.respawnAtCheckpointAfterDamage = false;
      player.respawnToSafePlaceAfterDamage = false;
    });
    this.suppressLandingSound = true;
    this.solvedPuzzles = new Set(
      this.discoveredQuestTargets.has("mataha-golden-key")
        ? ["sanctuary-sequence"]
        : [],
    );
    this.puzzleProgress = new Map();
    this.dynamicPlatforms = createDynamicPlatforms(tiledMap);
    this.collisionRects = tiledMap.collisionRects.filter((rect) => {
      const { properties } = rect;
      if (
        properties.requiresTargetId &&
        this.discoveredQuestTargets.has(properties.requiresTargetId)
      ) {
        return false;
      }
      return !(properties.puzzleId && this.solvedPuzzles.has(properties.puzzleId));
    });
    const activeCollisionRects = new Set(this.collisionRects);
    for (const platform of this.dynamicPlatforms) {
      if (platform.kind === "property-moving") {
        platform.collisionShapes = platform.collisionShapes.filter(
          (shape) =>
            !tiledMap.collisionRects.includes(shape) ||
            activeCollisionRects.has(shape),
        );
        for (const shape of platform.collisionShapes) {
          if (activeCollisionRects.has(shape)) continue;
          this.collisionRects.push(shape);
          activeCollisionRects.add(shape);
        }
      } else if (!activeCollisionRects.has(platform)) {
        this.collisionRects.push(platform);
        activeCollisionRects.add(platform);
      }
    }
    if (this.currentRoomId === 2 && this.room3BossDefeated) {
      this.removeCollisionByName("room-2-arena-seal");
      this.removeCollisionByName("room-2-exit-to-lobby");
    }
    this.worldBounds = {
      left: tiledMap.worldBounds?.x ?? tiledMap.bounds.left,
      right:
        (tiledMap.worldBounds?.x ?? tiledMap.bounds.left) +
        (tiledMap.worldBounds?.width ??
          tiledMap.bounds.right - tiledMap.bounds.left),
      top: tiledMap.worldBounds?.y ?? tiledMap.bounds.top,
      bottom:
        (tiledMap.worldBounds?.y ?? tiledMap.bounds.top) +
        (tiledMap.worldBounds?.height ??
          tiledMap.bounds.bottom - tiledMap.bounds.top),
    };
    const defeatedEncounterIds = new Set();
    if (this.room3BossDefeated) defeatedEncounterIds.add(MATAHA_ROOM3_BOSS_ID);
    const canSpawnScorpion =
      sceneName === "World1Scene" && [1, 2].includes(tiledMap.roomId);
    const canSpawnAncientEnemies = sceneName === "World1Scene";
    const enemySpawns = tiledMap.enemySpawns.filter((spawn) => {
      if (spawn.properties.objectiveEnemy) return false;
      if (
        this.room3BossDefeated &&
        tiledMap.roomId === 2 &&
        ["Scorpion", "Scarab"].includes(spawn.properties.enemyType)
      ) {
        return false;
      }
      if (spawn.properties.enemyType === "Scorpion") return canSpawnScorpion;
      if (["Jackal", "Scarab"].includes(spawn.properties.enemyType)) {
        return canSpawnAncientEnemies;
      }
      return true;
    });
    if (sceneName === "World1Scene" && tiledMap.roomId === 1) {
      this.room1SpawnPoints = enemySpawns;
    }
    const encounterContext = {
      worldBounds: this.worldBounds,
      collisionRects: this.collisionRects,
    };
    this.enemies = this.isSurvivalMode
      ? []
      : createMatahaEncounters(
          enemySpawns,
          defeatedEncounterIds,
          encounterContext,
        );
    this.hideBossNameBanner();
    this.renderer.bossHealthHUD.hide();
    if (sceneName === "World1Scene" && this.currentRoomId === 2) {
      const room3Boss = this.enemies.find(
        (enemy) => enemy.properties.encounterId === MATAHA_ROOM3_BOSS_ID,
      );
      if (room3Boss) {
        this.bossEncounter = createRoom3BossEncounter(room3Boss);
        this.enemies = this.enemies.map((enemy) =>
          enemy === room3Boss ? this.bossEncounter : enemy,
        );
      }
      this.showBossNameBanner("Menny");
    }
    this.bossDefeated =
      sceneName === "World1Scene" && this.currentRoomId === 2 && this.room3BossDefeated;
    this.checkpoint = { ...playerSpawn };
    this.lastSafePosition = { ...playerSpawn };
    this.respawnAtCheckpointAfterDamage = false;
    this.respawnToSafePlaceAfterDamage = false;
    this.activatedCheckpointId = null;
    this.climbableRects = tiledMap.climbables;
    this.ladder = this.climbableRects[0] || null;
    this.localCameraMode = "shared";
    const sharedFocus = this.getSharedCameraFocus();
    this.cameraController.repositionTo(
      sharedFocus,
      {
        width: this.renderer.logicalWidth,
        height: this.renderer.logicalHeight,
      },
      this.worldBounds,
    );
    if (this.secondCameraController) {
      this.secondCameraController.repositionTo(
        this.secondPlayer,
        { width: this.renderer.logicalWidth / 2, height: this.renderer.logicalHeight },
        this.worldBounds,
      );
    }
    this.tutorialCutscene.setAmbientSpotlight(
      sceneName === "World1Scene" && tiledMap.roomId === 1,
    );
  }

  frame(time) {
    if (!this.running || this.gameOver) return;

    const deltaTime = this.lastFrameTime ? Math.min((time - this.lastFrameTime) / 1000, 0.1) : 0;
    this.lastFrameTime = time;
    const gameplayActive =
      !this.infoPanelElement.open &&
      !this.paused &&
      !this.isLobby &&
      this.transitionDirection === 0;
    const hitStopped = gameplayActive && this.players.some((player) => player.hitStopTime > 0);
    if (gameplayActive && !hitStopped && this.isSurvivalMode) {
      this.updateSurvivalRun(deltaTime);
    } else if (gameplayActive && !hitStopped) {
      this.updateRoom1SpawnRun(deltaTime);
    }
    if (hitStopped) {
      for (const player of this.players) {
        player.hitStopTime = Math.max(0, player.hitStopTime - deltaTime);
      }
    }
    if (this.environmentTime === null) this.environmentTime = time;
    else if (gameplayActive && !hitStopped) {
      this.environmentTime += deltaTime * 1000;
    }
    if (gameplayActive && !hitStopped) {
      this.updateTutorialEscortMovement();
      updateDynamicPlatforms(
        this.dynamicPlatforms,
        this.collisionRects,
        this.players,
        deltaTime * 1000,
      );
      for (const player of this.players) {
        if (player.damageTime > 0) {
          player.damageTime = Math.max(0, player.damageTime - deltaTime);
          player.updateDamageMotion(
            deltaTime,
            this.collisionRects,
            this.renderer.logicalWidth,
            this.worldBounds,
          );
          if (player.damageTime <= 1e-6) {
            player.damageTime = 0;
            if (player.health === 0 && this.players.every((entry) => entry.health === 0)) {
              this.showGameOver();
            } else if (player.respawnAtCheckpointAfterDamage) {
              this.respawnPlayer(null, player);
            } else if (player.respawnToSafePlaceAfterDamage) {
              this.respawnPlayer(player.lastSafePosition, player);
            }
          }
          continue;
        }
        if (player.health <= 0) continue;
        const previousDashCooldown = player.dashCooldown;
        const previousAttackCooldown = player.attackCooldown;
        const previousAttackId = player.attackId;
        const movementEvents = player.update(
          deltaTime,
          this.collisionRects,
          this.renderer.logicalWidth,
          this.climbableRects,
          this.worldBounds,
        );
        if (movementEvents.healthChanged || movementEvents.staminaChanged) {
          this.updateHealthDisplay(false, player);
        }
        if (movementEvents.jumped) {
          this.renderer.triggerJumpLaunchVfx(player, this.environmentTime);
          this.soundEffects.play("characterJump");
          this.getCameraController(player).addShake(CAMERA_SETTINGS.jumpShakeTrauma, {
            x: 0.35,
            y: 1,
          });
        }
        if (
          player.attackId !== previousAttackId &&
          ["attack", "downAttack", "upAttack"].includes(player.animation)
        ) {
          this.renderer.triggerAttackVfx(player, this.environmentTime);
        }
        resolveDownAttackPogo(
          player,
          this.tiledMap.hazards,
          this.collisionRects,
        );
        if (!this.suppressLandingSound && movementEvents.landed) {
          this.soundEffects.play("characterLand");
          const impactRatio = Math.max(
            0,
            Math.min(1, (movementEvents.landingVelocityY - 120) / 780),
          );
          const landTrauma =
            CAMERA_SETTINGS.landShakeMinTrauma +
            (CAMERA_SETTINGS.landShakeMaxTrauma -
              CAMERA_SETTINGS.landShakeMinTrauma) *
              impactRatio;
          this.getCameraController(player).addShake(landTrauma, { x: 0.4, y: 1 });
        }
        if (player.dashCooldown > previousDashCooldown) this.soundEffects.play("characterDash");
        if (player.attackCooldown > previousAttackCooldown) this.soundEffects.play("characterAttack");
        if (player.y > this.worldBounds.bottom + player.height) {
          if (player.takeDamage(1) > 0) {
            player.respawnAtCheckpointAfterDamage = true;
            this.onPlayerDamaged(player);
          }
        } else if (
          applyDamageHazards(
            player,
            this.tiledMap.hazards,
            this.environmentTime,
          ) > 0
        ) {
          player.respawnToSafePlaceAfterDamage = true;
          this.onPlayerDamaged(player);
        } else {
          this.updateSafePosition(player);
        }
        this.updateCheckpoints(player);
      }
      this.updateEncounters(deltaTime, this.environmentTime);
      this.updateQuestTargetDiscoveries(this.environmentTime);
      this.updateSecretRoomTask();
      this.suppressLandingSound = false;
    }
    this.updateMovementSound(
      gameplayActive && !hitStopped && !this.gameOver,
    );
    if (!hitStopped) this.updateInteractions();
    const cameraViews = this.updateCameraViews(deltaTime, gameplayActive);
    this.tutorialCutscene.update(
      deltaTime,
      this.player,
      this.camera,
      this.renderer,
    );
    this.advanceTransition(deltaTime);
    this.renderer.render(
      this.player,
      this.tiledMap,
      this.camera,
      this.worldBounds,
      this.climbableRects,
      this.environmentTime,
      this.discoveredQuestTargets,
      {
        collisionRects: this.collisionRects,
        dynamicPlatforms: this.dynamicPlatforms,
        enemies: this.enemies,
        players: this.players,
        cameraViews,
        splitScreen: this.localCameraMode === "split",
        theme: this.currentWorldTheme,
        solvedPuzzles: this.solvedPuzzles,
        activatedCheckpointId: this.activatedCheckpointId,
        bossDefeated: this.bossDefeated,
        bossEncounter: this.bossEncounter,
        doorPrompt: this.doorPrompt,
      },
    );
    this.pressedKeys.clear();
    requestAnimationFrame(this.frame);
  }

  updateMovementSound(gameplayActive) {
    const movingPlayer = this.players.find(
      (player) =>
        player.health > 0 &&
        gameplayActive &&
        player.damageTime <= 0 &&
        player.grounded &&
        Math.abs(player.velocityX) > 20 &&
        (player.animation === "walk" || player.animation === "run"),
    );
    const sound = movingPlayer
      ? movingPlayer.animation === "run"
        ? "characterRun"
        : "characterWalk"
      : null;
    this.soundEffects.setMovementSound(sound);
  }

  getCameraController(player) {
    return player === this.secondPlayer
      ? this.secondCameraController || this.cameraController
      : this.cameraController;
  }

  getSharedCameraFocus() {
    if (!this.secondPlayer) return this.player;
    const left = Math.min(this.player.x, this.secondPlayer.x);
    const top = Math.min(this.player.y, this.secondPlayer.y);
    const right = Math.max(
      this.player.x + this.player.width,
      this.secondPlayer.x + this.secondPlayer.width,
    );
    const bottom = Math.max(
      this.player.y + this.player.height,
      this.secondPlayer.y + this.secondPlayer.height,
    );
    return {
      x: left,
      y: top,
      width: right - left,
      height: bottom - top,
      velocityY: (this.player.velocityY + this.secondPlayer.velocityY) / 2,
      facing: this.player.facing,
      climbing: this.player.climbing || this.secondPlayer.climbing,
      keys: new Set([...this.player.keys, ...this.secondPlayer.keys]),
      climbUpKeys: new Set([
        ...this.player.climbUpKeys,
        ...this.secondPlayer.climbUpKeys,
      ]),
      climbDownKeys: new Set([
        ...this.player.climbDownKeys,
        ...this.secondPlayer.climbDownKeys,
      ]),
    };
  }

  updateCameraViews(deltaTime, gameplayActive) {
    const fullViewport = {
      x: 0,
      y: 0,
      width: this.renderer.logicalWidth,
      height: this.renderer.logicalHeight,
    };
    if (!this.secondPlayer) {
      this.camera = this.cameraController.update(
        this.player,
        fullViewport,
        this.worldBounds,
        deltaTime,
        { updateShake: gameplayActive },
      );
      return [{ camera: this.camera, viewport: fullViewport }];
    }

    const distanceX = Math.abs(this.player.x - this.secondPlayer.x);
    const distanceY = Math.abs(this.player.y - this.secondPlayer.y);
    const nextMode =
      this.localCameraMode === "shared"
        ? distanceX > 650 || distanceY > 420
          ? "split"
          : "shared"
        : distanceX < 470 && distanceY < 280
          ? "shared"
          : "split";
    if (nextMode !== this.localCameraMode) {
      this.localCameraMode = nextMode;
      if (nextMode === "split") {
        const halfViewport = {
          width: this.renderer.logicalWidth / 2,
          height: this.renderer.logicalHeight,
        };
        this.cameraController.repositionTo(
          this.player,
          halfViewport,
          this.worldBounds,
          0.25,
        );
        this.secondCameraController.repositionTo(
          this.secondPlayer,
          halfViewport,
          this.worldBounds,
          0.25,
        );
      } else {
        this.cameraController.repositionTo(
          this.getSharedCameraFocus(),
          fullViewport,
          this.worldBounds,
          0.3,
        );
      }
    }

    if (this.localCameraMode === "split") {
      const halfViewport = {
        width: this.renderer.logicalWidth / 2,
        height: this.renderer.logicalHeight,
      };
      const firstCamera = this.cameraController.update(
        this.player,
        halfViewport,
        this.worldBounds,
        deltaTime,
        { updateShake: gameplayActive },
      );
      const secondCamera = this.secondCameraController.update(
        this.secondPlayer,
        halfViewport,
        this.worldBounds,
        deltaTime,
        { updateShake: gameplayActive },
      );
      this.camera = firstCamera;
      return [
        { camera: firstCamera, viewport: { ...halfViewport, x: 0, y: 0 } },
        {
          camera: secondCamera,
          viewport: { ...halfViewport, x: halfViewport.width, y: 0 },
        },
      ];
    }

    this.camera = this.cameraController.update(
      this.getSharedCameraFocus(),
      fullViewport,
      this.worldBounds,
      deltaTime,
      { updateShake: gameplayActive },
    );
    this.secondCameraController.setPosition(this.camera.x, this.camera.y);
    this.secondCameraController.position.zoom = this.camera.zoom;
    return [{ camera: this.camera, viewport: fullViewport }];
  }

  playDamageSound(player) {
    this.soundEffects.play(
      player.health === 0 ? "death" : "characterDamage",
    );
  }

  onPlayerDamaged(player = this.player) {
    this.renderer.triggerBloodSplatVfx(player, this.environmentTime);
    this.updateHealthDisplay(false, player);
    this.playDamageSound(player);
    this.getCameraController(player).addShake(CAMERA_SETTINGS.damageShakeTrauma);
  }

  respawnPlayer(position = null, player = this.player) {
    const fallback =
      player.checkpoint ||
      this.checkpoint ||
      (this.tiledMap?.playerSpawn
        ? {
            x: this.tiledMap.playerSpawn.x - player.width * 0.5,
            y: this.tiledMap.playerSpawn.y - player.height * 0.5,
          }
        : { x: player.x, y: player.y });
    const { x, y } = position || fallback;
    player.respawnAtCheckpointAfterDamage = false;
    player.respawnToSafePlaceAfterDamage = false;
    player.x = x;
    player.y = y;
    player.velocityX = 0;
    player.velocityY = 0;
    player.grounded = false;
    player.climbing = false;
    player.climbDirection = 0;
    player.dashTime = 0;
    player.dashVelocity = 0;
    player.attackTime = 0;
    player.damageTime = 0;
    player.invulnerabilityTime = 0;
    player.hitStopTime = 0;
    player.animation = "idle";
    player.movementState = "idle";
    player.animationTime = 0;
    player.keys.clear();
    player.clearJumpState();
    player.resetMovementResources();
    player.dashQueued = false;
    player.attackQueued = false;
    this.suppressLandingSound = true;
    if (this.localCameraMode === "shared") {
      this.cameraController.repositionTo(
        this.getSharedCameraFocus(),
        { width: this.renderer.logicalWidth, height: this.renderer.logicalHeight },
        this.worldBounds,
      );
    } else {
      this.getCameraController(player).repositionTo(
        player,
        {
          width: this.renderer.logicalWidth / 2,
          height: this.renderer.logicalHeight,
        },
        this.worldBounds,
      );
    }
  }

  showGameOver(details) {
    if (!details && this.isSurvivalMode) {
      const time = this.survivalTimeElement?.value || "00:00";
      details = {
        title: "Survival Ended",
        message: `You survived ${time} and defeated ${this.survivalKills} enemies.`,
      };
    }
    const firstGameOver = !this.gameOver;
    this.gameOver = true;
    if (firstGameOver) this.soundEffects.play("characterGameOver");
    this.respawnAtCheckpointAfterDamage = false;
    this.hideBossNameBanner();
    this.renderer.bossHealthHUD.hide();
    for (const controller of this.cameraControllers) controller.clearShake();
    this.soundEffects.fadeBossMusic(0.3);
    this.clearPlayerInput();
    this.interactionPromptElement.hidden = true;
    if (details) {
      this.gameOverElement.querySelector("#game-over-title").textContent = details.title;
      this.gameOverElement.querySelector("#game-over-message").textContent = details.message;
    }
    this.gameOverElement.showModal();
  }

  showBossNameBanner(name) {
    const banner = this.bossNameBannerElement;
    if (!banner) return;
    banner.textContent = name;
    banner.classList.remove("is-visible");
    banner.setAttribute("aria-hidden", "false");
    // Restart the CSS animation when entering the boss room.
    void banner.offsetWidth;
    banner.classList.add("is-visible");
  }

  hideBossNameBanner() {
    const banner = this.bossNameBannerElement;
    if (!banner) return;
    banner.classList.remove("is-visible");
    banner.setAttribute("aria-hidden", "true");
  }

  updateInteractions() {
    this.doorPrompt = null;
    if (
      this.gameOver ||
      this.isLobby ||
      this.paused ||
      this.transitionDirection !== 0
    ) {
      this.interactionPromptElement.hidden = true;
      return;
    }

    const activePlayers = this.players.filter((player) => player.health > 0);
    const overlapping = this.tiledMap.interactables.filter((object) =>
      activePlayers.some((player) =>
        object.type === "Door"
          ? isPlayerNearDoor(player, object)
          : player.overlaps(object),
      ),
    );
    const climbable = this.climbableRects.find((object) =>
      activePlayers.some((player) => player.overlaps(object)),
    );
    const entrance = overlapping.find((object) => object.name === "pyramid_entrance");
    const door = overlapping.find((object) => object.type === "Door");
    const transitionDoor = overlapping.find(
      (object) =>
        object.type === "Door" &&
        SCENES[object.properties.targetScene] &&
        (!object.properties.lockedUntilBossDefeated || this.room3BossDefeated),
    );
    const roomTransitionDoor = overlapping.find(
      (object) =>
        object.type === "Door" &&
        getRoomDoorDestination(this.currentScene, object.properties, SCENES),
    );
    const lockedBossDoor = overlapping.find(
      (object) =>
        object.type === "Door" &&
        object.properties.lockedUntilBossDefeated &&
        !this.room3BossDefeated,
    );
    const legacyDoor = getLegacyDoor(door);
    const switchObject = overlapping.find((object) => object.type === "Switch");
    const infoPanel = overlapping.find(
      (object) => object.type === "InfoPanel" || object.name === "info_panel",
    );
    if (
      this.currentScene === TUTORIAL_SCENE &&
      this.tutorialJourney === "at-exit"
    ) {
      const exitDoor = this.tiledMap.interactables.find(
        (object) => object.name === "tutorial-exit",
      );
      if (exitDoor) {
        this.doorPrompt = {
          x: exitDoor.x + exitDoor.width / 2,
          y: exitDoor.y - 12,
          text: "PRESS [E] TO ENTER MATAHA",
          color: "#fffafa",
        };
      }
      this.interactionPromptElement.hidden = true;
      return;
    }
    const enterKey = String(
      door?.properties.trigerKey ||
        entrance?.properties.interactionKey ||
        door?.properties.interactionKey ||
        legacyDoor?.properties.interactionKey ||
        "E",
    ).toLowerCase();
    const infoKey = String(infoPanel?.properties.interactionKey || "I").toLowerCase();

    if (this.infoPanelElement.open) {
      this.interactionPromptElement.hidden = true;
      if (this.pressedKeys.has(infoKey)) this.closeInfoPanel();
      return;
    }

    const prompts = [];
    if (climbable) prompts.push("Use [W]/[↑] to go up or [S]/[↓] to go down");
    if (entrance) prompts.push(`Press [${enterKey.toUpperCase()}] to enter`);
    if (lockedBossDoor) {
      this.doorPrompt = {
        x: lockedBossDoor.x + lockedBossDoor.width / 2,
        y: lockedBossDoor.y - 12,
        text: "EXIT SEALED",
        color: lockedBossDoor.properties.color,
      };
    } else if (transitionDoor || roomTransitionDoor) {
      this.doorPrompt = {
        x: door.x + door.width / 2,
        y: door.y - 12,
        text: door.properties.message || "",
        color: door.properties.color,
      };
    } else if (legacyDoor) {
      const locked =
        legacyDoor.properties.lockedByTargetId &&
        !this.discoveredQuestTargets.has(legacyDoor.properties.lockedByTargetId);
      this.doorPrompt = {
        x: door.x + door.width / 2,
        y: door.y - 12,
        text: locked ? "GATE SEALED" : door.properties.message || "",
        color: door.properties.color,
      };
    }
    if (switchObject) {
      prompts.push(
        `Press [${String(switchObject.properties.interactionKey || "E").toUpperCase()}] to interact`,
      );
    }
    if (legacyDoor) {
      const locked =
        legacyDoor.properties.lockedByTargetId &&
        !this.discoveredQuestTargets.has(legacyDoor.properties.lockedByTargetId);
      prompts.push(
        locked
          ? `The gate is sealed. Find the ${legacyDoor.properties.lockedByTargetId === "mataha-golden-key" ? "Golden Key" : "required key"}.`
          : `Press [${enterKey.toUpperCase()}] to open`,
      );
    }
    if (infoPanel) prompts.push(`Press [${infoKey.toUpperCase()}] for informations`);
    this.interactionPromptElement.textContent = prompts.join("  ·  ");
    this.interactionPromptElement.hidden = prompts.length === 0 || Boolean(this.doorPrompt);

    if (infoPanel && this.pressedKeys.has(infoKey)) {
      this.soundEffects.play("info");
      const message = infoPanel.properties.message;
      if (message) {
        document.querySelector("#world-info-title").textContent =
          infoPanel.name.replace(/[-_]/g, " ");
        this.infoPanelElement.querySelector("p").textContent = message;
      }
      this.infoPanelElement.showModal();
      this.clearPlayerInput();
      this.interactionPromptElement.hidden = true;
      return;
    }

    if (switchObject && this.pressedKeys.has(
      String(switchObject.properties.interactionKey || "E").toLowerCase(),
    )) {
      this.activateSwitch(switchObject);
      return;
    }

    if (lockedBossDoor) {
      return;
    }

    if (transitionDoor || roomTransitionDoor) {
      if (this.pressedKeys.has(enterKey)) {
        const destination = transitionDoor
          ? { sceneName: transitionDoor.properties.targetScene }
          : getRoomDoorDestination(this.currentScene, roomTransitionDoor.properties, SCENES);
        if (this.startSceneTransition(destination)) {
          this.soundEffects.play("entrance");
        }
      }
      return;
      return;
    }

    if (legacyDoor && this.pressedKeys.has(enterKey)) {
      const requiredTarget = legacyDoor.properties.lockedByTargetId;
      if (requiredTarget && !this.discoveredQuestTargets.has(requiredTarget)) {
        return;
      }
      const barrierId = legacyDoor.properties.collisionId;
      if (barrierId) this.removeCollisionByName(barrierId);
      this.soundEffects.play("entrance");
      return;
    }

    if (entrance && this.pressedKeys.has(enterKey)) {
      if (this.startSceneTransition(entrance.properties.targetScene)) {
        this.soundEffects.play("entrance");
      }
    }
  }

  activateSwitch(object) {
    const { puzzleId, sequenceIndex, opensCollisionId } = object.properties;
    if (puzzleId) {
      if (this.solvedPuzzles.has(puzzleId)) return;
      const expected = (this.puzzleProgress.get(puzzleId) || 0) + 1;
      if (Number(sequenceIndex) !== expected) {
        this.puzzleProgress.set(puzzleId, 0);
        return;
      }
      const next = expected;
      this.puzzleProgress.set(puzzleId, next);
      const sequenceLength = this.tiledMap.interactables.filter(
        (candidate) =>
          candidate.type === "Switch" &&
          candidate.properties.puzzleId === puzzleId,
      ).length;
      if (next < sequenceLength) {
        this.soundEffects.play("info");
        return;
      }
      this.solvedPuzzles.add(puzzleId);
      for (const rect of this.collisionRects.filter(
        (candidate) => candidate.properties.puzzleId === puzzleId,
      )) {
        this.removeCollisionByName(rect.name);
      }
    }
    if (opensCollisionId) {
      this.removeCollisionByName(opensCollisionId);
    }
    this.soundEffects.play("collect");
  }

  removeCollisionByName(name) {
    this.collisionRects = this.collisionRects.filter((rect) => rect.name !== name);
  }

  updateCheckpoints(player = this.player) {
    const checkpoint = this.tiledMap.checkpoints.find(
      (candidate) => player.overlaps(candidate),
    );
    if (!checkpoint || checkpoint.id === this.activatedCheckpointId) return;
    this.checkpoint = {
      x: checkpoint.properties.spawnX,
      y: checkpoint.properties.spawnY,
    };
    for (const entry of this.players) entry.checkpoint = { ...this.checkpoint };
    this.activatedCheckpointId = checkpoint.id;
    this.soundEffects.play("collect");
  }

  openWorldTaskScreen() {
    if (this.worldTaskScreen.isOpen || this.gameOver) return;
    this.paused = true;
    this.clearPlayerInput();
    this.interactionPromptElement.hidden = true;
    this.worldTaskScreen.showTask(this.worldTaskProgress);
  }

  updateSurvivalRun(deltaTime) {
    this.survivalElapsed += deltaTime;
    this.survivalSpawnTimer += deltaTime;
    this.updateSurvivalHUD();
    if (this.survivalSpawnTimer < SURVIVAL_SPAWN_INTERVAL) return;

    const nextIndex = spawnMatahaEncounter(
      this.survivalSpawnPoints,
      this.survivalSpawnIndex,
      this.enemies,
      SURVIVAL_MAX_ACTIVE_ENEMIES,
      { worldBounds: this.worldBounds, collisionRects: this.collisionRects },
    );
    if (nextIndex === null) {
      this.survivalSpawnTimer = SURVIVAL_SPAWN_INTERVAL;
      return;
    }

    this.survivalSpawnIndex = nextIndex;
    this.survivalSpawnTimer -= SURVIVAL_SPAWN_INTERVAL;
  }

  updateRoom1SpawnRun(deltaTime) {
    if (!this.room1SpawnPoints.length) return;
    this.room1SpawnTimer += deltaTime;
    if (this.room1SpawnTimer < ROOM1_SPAWN_INTERVAL) return;

    const taskEnemyReserve = this.worldTaskStarted
      ? 0
      : this.tiledMap.enemySpawns.filter(
          (spawn) => spawn.properties.objectiveEnemy,
        ).length;
    const nextIndex = spawnMatahaEncounter(
      this.room1SpawnPoints,
      this.room1SpawnIndex,
      this.enemies,
      Math.max(0, ROOM1_MAX_ACTIVE_ENEMIES - taskEnemyReserve),
      { worldBounds: this.worldBounds, collisionRects: this.collisionRects },
    );
    if (nextIndex === null) {
      this.room1SpawnTimer = ROOM1_SPAWN_INTERVAL;
      return;
    }

    this.room1SpawnIndex = nextIndex;
    this.room1SpawnTimer -= ROOM1_SPAWN_INTERVAL;
  }

  updateSurvivalHUD() {
    if (!this.survivalTimeElement || !this.survivalKillsElement) return;
    const totalSeconds = Math.floor(this.survivalElapsed);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    this.survivalTimeElement.value =
      `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    this.survivalKillsElement.value = String(this.survivalKills);
  }

  updateSecretRoomTask() {
    if (
      this.worldTaskStarted ||
      this.currentScene !== "World1Scene" ||
      this.currentRoomId !== 1 ||
      !this.taskTrigger ||
      !this.players.some((player) => player.health > 0 && player.overlaps(this.taskTrigger))
    ) {
      return;
    }

    this.worldTaskStarted = true;
    const taskEnemies = this.tiledMap.enemySpawns.filter(
      (spawn) => spawn.properties.objectiveEnemy,
    );
    this.enemies.push(
      ...createMatahaEncounters(taskEnemies, new Set(), {
        worldBounds: this.worldBounds,
        collisionRects: this.collisionRects,
      }),
    );
    this.openWorldTaskScreen();
  }

  updateMatahaEnemies(enemies, deltaTime, time) {
    const alreadyAttacking = new Set(
      enemies.filter((enemy) => enemy.state === "attack"),
    );
    updateMatahaEncounters(
      enemies,
      this.players.filter((player) => player.health > 0),
      deltaTime,
      this.collisionRects,
      this.worldBounds,
    );
    for (const enemy of enemies) {
      if (
        enemy.active &&
        enemy.state === "attack" &&
        !alreadyAttacking.has(enemy)
      ) {
        this.soundEffects.playEnemyAttack(enemy.enemyType);
      }
    }
    for (const player of this.players) {
      if (player.health <= 0) continue;
      const hits = resolveMatahaAttacks(
        player,
        enemies,
        (enemy) => {
          if (enemy.enemyType === "Guardian") this.bossDefeated = true;
          if (this.isSurvivalMode) {
            this.survivalKills += 1;
            this.updateSurvivalHUD();
          }
          if (
            this.worldTaskStarted &&
            enemy.properties.objectiveEnemy &&
            this.currentScene === "World1Scene" &&
            this.currentRoomId === 1
          ) {
            recordMatahaSecretTaskDefeat(
              this.worldTaskProgress,
              enemy.enemyType,
            );
            this.worldTaskCompleted = isMatahaSecretTaskComplete(
              this.worldTaskProgress,
            );
          }
        },
        (position) =>
          this.renderer.triggerHitSparkVfx(
            position.x,
            position.y,
            time,
            player.height,
          ),
      );
      if (hits) {
        const staminaGained = player.restoreStamina(hits);
        if (staminaGained) this.updateHealthDisplay(true, player);
        this.soundEffects.play("attack");
      }
    }
    if (
      this.worldTaskCompleted &&
      !this.worldTaskTransitionStarted &&
      this.currentScene === "World1Scene" &&
      this.currentRoomId === 1
    ) {
      this.worldTaskScreen.close();
      this.paused = false;
      this.clearPlayerInput();
      this.worldTaskTransitionStarted = this.startSceneTransition({
        sceneName: "World1Scene",
        roomId: 2,
      });
      return;
    }
    const contactHits = applyEncounterContactDamage(this.players, enemies, time);
    for (const { player } of contactHits) {
      this.onPlayerDamaged(player);
    }
  }

  updateSafePosition(player = this.player) {
    // Record the last grounded, hazard-free position as the nearest safe return point.
    if (!player.grounded || player.climbing) return;
    if (isPlayerOnHazard(player, this.tiledMap?.hazards || [])) return;
    player.lastSafePosition = { x: player.x, y: player.y };
    if (player === this.player) this.lastSafePosition = { ...player.lastSafePosition };
  }

  updateEncounters(deltaTime, time) {
    if (this.bossEncounter) {
      this.updateMatahaEnemies(
        this.enemies.filter((enemy) => enemy !== this.bossEncounter),
        deltaTime,
        time,
      );
      const boss = this.bossEncounter;
      const livingPlayers = this.players.filter((player) => player.health > 0);
      const bossTarget = livingPlayers.reduce((nearest, player) => {
        if (!nearest) return player;
        const distance = (candidate) =>
          (candidate.x + candidate.width / 2 - (boss.x + boss.width / 2)) ** 2 +
          (candidate.y + candidate.height / 2 - (boss.y + boss.height / 2)) ** 2;
        return distance(player) < distance(nearest) ? player : nearest;
      }, null);
      if (!bossTarget) return;
      const events = updateRoom3BossEncounter(
        boss,
        bossTarget,
        deltaTime,
        this.collisionRects,
      );
      if (events.activationStarted) {
        this.renderer.bossHealthHUD.show(boss.health, boss.maxHealth);
        this.soundEffects.setMennyMainLoop(true);
        this.soundEffects.play("mennyWake");
        this.soundEffects.startBossMusic();
      }
      if (events.attackStarted) {
        this.soundEffects.play("mennyAttack");
      }
      if (events.timedOut) {
        this.renderer.bossHealthHUD.hide();
        this.showGameOver({
          title: "Time has run out",
          message: "The Guardian outlasted you. Retry the encounter.",
        });
        return;
      }

      for (const player of livingPlayers) {
        const playerHit = resolveRoom3BossPlayerAttack(boss, player);
        if (playerHit.hit) {
          this.renderer.triggerHitSparkVfx(
            boss.x + boss.width / 2,
            boss.y + boss.height / 2,
            time,
            player.height,
          );
          this.renderer.bossHealthHUD.setHealth(boss.health, boss.maxHealth);
          const staminaGained = player.restoreStamina();
          if (staminaGained) this.updateHealthDisplay(true, player);
          if (playerHit.defeated) {
            this.soundEffects.setMennyMainLoop(false);
            this.soundEffects.play("mennyDeath", {
              duration: ROOM3_BOSS_DEFEAT_DURATION,
              fadeOutDuration: 0.35,
            });
          } else {
            this.soundEffects.play("mennyDamage");
          }
        }
      }
      for (const player of livingPlayers) {
        const damage = applyRoom3BossAttack(boss, player);
        if (damage > 0) this.onPlayerDamaged(player);
      }
      if (events.victory) {
        this.renderer.bossHealthHUD.hide();
        this.room3BossDefeated = true;
        this.bossDefeated = true;
        this.soundEffects.fadeBossMusic();
        this.removeCollisionByName("room-2-arena-seal");
        this.removeCollisionByName("room-2-exit-to-lobby");
        this.discoverQuestTarget({
          targetId: MATAHA_ROOM3_BOSS_ID,
          name: "The Guardian's seal",
        });
        if (!this.worldClearScreenShown) {
          this.worldClearScreenShown = true;
          this.paused = true;
          this.clearPlayerInput();
          this.worldTaskScreen.showWorldClear();
        }
      }
      return;
    }

    this.updateMatahaEnemies(this.enemies, deltaTime, time);
    for (const player of this.players) {
      resolveMatahaBreakableAttacks(
        player,
        this.tiledMap.layers,
        time,
        (position, tile) => {
          this.renderer.triggerHitSparkVfx(
            position.x,
            position.y,
            time,
            player.height,
          );
          if (tile.health === 0) this.soundEffects.play("wallDestroy");
        },
      );
    }
  }

  updateQuestTargetDiscoveries(time) {
    for (const target of this.tiledMap.questTargets) {
      if (
        this.discoveredQuestTargets.has(target.targetId) ||
        (target.properties.requiresBossDefeated && !this.bossDefeated)
      ) {
        continue;
      }

      if (target.revealSpriteUrl) {
        target.revealStartedAt ??= time;
        if (
          time - target.revealStartedAt <
          (target.revealFrameCount / target.revealFrameRate) * 1000
        ) {
          continue;
        }
        target.revealComplete = true;
      }

      if (!this.players.some((player) => player.health > 0 && player.overlaps(target))) continue;
      if (target.collectSpriteUrl) target.collectAnimationStartedAt = time;
      this.discoverQuestTarget(target);
    }
  }

  discoverQuestTarget(target) {
    if (this.discoveredQuestTargets.has(target.targetId)) return;
    this.discoveredQuestTargets.add(target.targetId);
    try {
      saveDiscoveredQuestTargets(window.localStorage, this.discoveredQuestTargets);
    } catch (error) {
      this.showError("Quest progress could not be saved.");
      console.error(error);
    }
  }

  startSceneTransition(destination) {
    const target =
      typeof destination === "string" ? { sceneName: destination } : destination;
    if (!target || !SCENES[target.sceneName]) {
      this.showError(`Unknown target scene: ${target?.sceneName || "(empty)"}`);
      return false;
    }
    try {
      resolveSceneMap(SCENES[target.sceneName], target);
    } catch (error) {
      this.showError(error.message);
      return false;
    }

    this.transitionTarget = target;
    this.transitionProgress = 0;
    this.fadeAlpha = 0;
    this.transitionDirection = 1;
    this.gameScreen.classList.add("is-transitioning");
    for (const controller of this.cameraControllers) controller.clearShake();
    this.statusElement.hidden = true;
    this.player.keys.clear();
    this.player.clearJumpState();
    this.interactionPromptElement.hidden = true;
    return true;
  }

  advanceTransition(deltaTime) {
    if (this.transitionDirection === 1) {
      this.transitionProgress = Math.min(
        1,
        this.transitionProgress + deltaTime / this.transitionDuration,
      );
      this.fadeAlpha = easeInOutCubic(this.transitionProgress);
      if (this.transitionProgress === 1 && !this.loadingScene) {
        this.loadingScene = true;
        this.loadTargetScene();
      }
    } else if (this.transitionDirection === -1) {
      this.transitionProgress = Math.max(
        0,
        this.transitionProgress - deltaTime / this.transitionDuration,
      );
      this.fadeAlpha = easeInOutCubic(this.transitionProgress);
      if (this.transitionProgress === 0) {
        this.transitionDirection = 0;
        this.gameScreen.classList.remove("is-transitioning");
      }
    }
    if (!this.fadeElement.classList.contains("is-covering")) {
      this.fadeElement.style.opacity = this.fadeAlpha;
    }
  }

  async loadTargetScene() {
    const destination = this.transitionTarget;
    try {
      await this.loadScene(destination.sceneName, destination);
      this.statusElement.hidden = true;
    } catch (error) {
      this.showError(error.message);
      console.error(error);
    } finally {
      this.transitionTarget = null;
      this.loadingScene = false;
      this.transitionProgress = 1;
      this.fadeAlpha = 1;
      this.transitionDirection = -1;
    }
  }

  closeInfoPanel() {
    if (!this.infoPanelElement.open) return;
    this.infoPanelElement.close();
    this.renderer.canvas.focus();
  }

  showError(message) {
    this.statusElement.textContent = message;
    this.statusElement.hidden = false;
  }

  updateHealthDisplay(staminaGained = false, player = this.player) {
    const hud = player === this.secondPlayer
      ? this.secondHealthStaminaHUD
      : this.healthStaminaHUD;
    hud.setHealth(player.health);
    hud.setStamina(player.stamina, staminaGained);
  }
}

export function startPlayer(
  character = CHARACTERS[0],
  initialScene = INITIAL_GAME_SCENE,
  { secondPlayer = null } = {},
) {
  const game = new Game({
    canvas: document.querySelector("#game-canvas"),
    statusElement: document.querySelector("#game-status"),
    interactionPromptElement: document.querySelector("#interaction-prompt"),
    infoPanelElement: document.querySelector("#world-info-panel"),
    infoPanelCloseButton: document.querySelector("#world-info-close"),
    gameOverElement: document.querySelector("#game-over-panel"),
    restartButton: document.querySelector("#game-over-restart"),
    exitButton: document.querySelector("#game-over-exit"),
    fadeElement: document.querySelector("#screen-fade"),
    survivalHudElement: document.querySelector("#survival-hud"),
    character,
    secondPlayer,
    initialScene,
  });
  game.start();
  window.playerZeroGame = game;
  window.setMennyAIDebug = (enabled = true) => {
    if (!game.bossEncounter) return false;
    setRoom3BossAIDebug(game.bossEncounter, enabled);
    return enabled;
  };
  return game;
}

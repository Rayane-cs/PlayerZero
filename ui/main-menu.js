import "./main-menu.css";
import {
  DEFAULT_LOCAL_COOP_BINDINGS,
  DEFAULT_KEYBOARD_BINDINGS,
  keyboardKeyLabel,
  normalizeKeyboardKey,
  readSettings,
  saveSettings,
} from "../src/game-settings.js";
import { SoundEffects } from "../src/engine/SoundEffects.js";
import { navigateWithFade } from "./page-transition.js";

const SAVE_KEY = "player-zero-save";
const SETTINGS_CATEGORIES = ["audio", "video", "controller", "keyboard"];
const KEYBOARD_BINDING_GROUPS = [
  { action: "moveLeft", label: "MOVE LEFT" },
  { action: "moveRight", label: "MOVE RIGHT" },
  { action: "jump", label: "JUMP" },
  { action: "climbUp", label: "CLIMB UP" },
  { action: "climbDown", label: "CLIMB DOWN" },
  { action: "run", label: "RUN" },
  { action: "dash", label: "DASH" },
  { action: "attack", label: "ATTACK" },
  { action: "heal", label: "HEAL" },
];
const KEYBOARD_BINDING_SLOTS = KEYBOARD_BINDING_GROUPS.flatMap(({ action, label }) =>
  DEFAULT_KEYBOARD_BINDINGS[action].map((_, index) => ({ action, index, label })),
);
const LOCAL_KEYBOARD_BINDING_SLOTS = Object.entries(DEFAULT_LOCAL_COOP_BINDINGS).flatMap(
  ([player, profile]) =>
    Object.keys(profile).map((action) => ({
      player,
      action,
      label: KEYBOARD_BINDING_GROUPS.find((group) => group.action === action).label,
    })),
);

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function rangeSettingMarkup(label, key, min, max, step, unit, values) {
  const value = values[key];
  const progress = ((value - min) / (max - min)) * 100;
  return `
    <div class="options-setting-row options-range-row">
      <label class="options-setting-label" for="setting-${key}">${label}</label>
      <input id="setting-${key}" type="range" min="${min}" max="${max}" step="${step}" value="${value}" data-setting="${key}" data-unit="${unit}" style="--range-progress:${progress}%">
      <output for="setting-${key}" data-setting-value="${key}">${value}${unit}</output>
    </div>
  `;
}

function createSettingsCategoryContent(
  category,
  values,
  keyboardMode = "single",
  selectedCoopPlayer = "playerOne",
) {
  if (category === "audio") {
    return `
      ${rangeSettingMarkup("MASTER VOLUME", "master", 0, 100, 1, "%", values)}
      ${rangeSettingMarkup("MUSIC VOLUME", "music", 0, 100, 1, "%", values)}
      ${rangeSettingMarkup("SOUND EFFECTS", "effects", 0, 100, 1, "%", values)}
      <p class="options-note">Music playback is not configured yet; its saved level is preserved.</p>
    `;
  }

  if (category === "video") {
    return `
      <div class="options-display-row">
        <div>
          <span class="options-setting-label">FULLSCREEN</span>
          <p class="options-setting-hint">Toggle fullscreen display.</p>
        </div>
        <button class="options-control" type="button" data-action="fullscreen">
          ${document.fullscreenElement ? "EXIT FULLSCREEN" : "ENTER FULLSCREEN"}
        </button>
      </div>
      ${rangeSettingMarkup("INTERFACE SCALE", "uiScale", 80, 125, 5, "%", values)}
      <p class="options-note">Resolution choices are unavailable; display scaling adapts to your viewport.</p>
    `;
  }

  if (category === "controller") {
    return '<p class="options-unavailable">Controller support is not configured in this build.</p>';
  }

  if (category === "keyboard") {
    const coopPlayer = keyboardMode === "coop" ? selectedCoopPlayer : null;
    const profile = coopPlayer
      ? values.localCoopBindings[coopPlayer]
      : values.keyboardBindings;
    const rows = KEYBOARD_BINDING_GROUPS.map(({ action, label }) => {
      const keys = coopPlayer ? [profile[action]] : profile[action];
      return `
          <div class="options-binding-row">
            <dt>${label}</dt>
            <dd>
              ${keys
                .map((key, index) => {
                  const playerLabel = coopPlayer
                    ? `Player ${coopPlayer === "playerOne" ? "1" : "2"} `
                    : "";
                  return `
                    <button
                      class="options-control options-key-binding"
                      type="button"
                      data-key-action="${action}"
                      data-key-index="${index}"
                      ${coopPlayer ? `data-local-player="${coopPlayer}"` : ""}
                      aria-label="Change ${playerLabel}${label} key ${index + 1}"
                      aria-pressed="false"
                    >${escapeHtml(keyboardKeyLabel(key))}</button>
                  `;
                })
                .join("")}
            </dd>
          </div>
        `;
    })
      .join("");

    return `
      <div class="options-keyboard-modes" role="group" aria-label="Keyboard play mode">
        <button class="options-keyboard-mode" type="button"
          data-keyboard-mode="single" aria-pressed="${keyboardMode === "single"}">SINGLE PLAYER</button>
        <button class="options-keyboard-mode" type="button"
          data-keyboard-mode="coop" aria-pressed="${keyboardMode === "coop"}">CO-OP</button>
      </div>
      ${coopPlayer ? `
        <div class="options-keyboard-players" role="group" aria-label="Co-op player">
          <button class="options-keyboard-player" type="button" data-coop-player="playerOne"
            aria-pressed="${coopPlayer === "playerOne"}">PLAYER 1</button>
          <button class="options-keyboard-player" type="button" data-coop-player="playerTwo"
            aria-pressed="${coopPlayer === "playerTwo"}">PLAYER 2</button>
        </div>
        <p class="options-note">Each player uses a separate keyboard layout. Keys cannot overlap between players.</p>
      ` : ""}
      <dl class="options-bindings">${rows}</dl>
      <div class="options-binding-actions">
        ${coopPlayer
          ? `<span class="options-note">PAUSE MENU: ESC (FIXED)</span>
             <button class="options-control" type="button" data-action="reset-local-keyboard">RESET DEFAULTS</button>`
          : `<span class="options-note">PAUSE MENU: ESC (FIXED)</span>
             <button class="options-control" type="button" data-action="reset-keyboard">RESET DEFAULTS</button>`}
      </div>
    `;
  }

  return "";
}

export function createMainMenu({ onStartGame }) {
  const { values: initialSettings, error: settingsLoadError } = readSettings(localStorage);
  let settingsValues = initialSettings;
  const root = document.createElement("div");
  root.id = "player-zero-menu";
  root.dataset.inputMode = "pointer";
  root.style.setProperty("--interface-scale", String(initialSettings.uiScale / 100));
  const particles = [
    [6, 28, 0],
    [12, 72, 4],
    [19, 47, 8],
    [27, 16, 2],
    [34, 83, 11],
    [42, 33, 6],
    [51, 65, 1],
    [59, 22, 9],
    [67, 76, 5],
    [74, 41, 12],
    [82, 19, 3],
    [89, 61, 10],
    [95, 34, 7],
  ]
    .map(
      ([x, y, delay]) =>
        `<span class="menu-particle" style="--particle-x:${x}%;--particle-y:${y}%;--particle-delay:${delay}s"></span>`,
    )
    .join("");
  root.innerHTML = `
    <a class="skip-link" href="#main-menu-nav">Skip to main menu</a>
    <img class="menu-background" src="/assets/backgrounds/background.jpg" alt="" aria-hidden="true">
    <div class="menu-shade" aria-hidden="true"></div>
    <div class="menu-atmosphere" aria-hidden="true">${particles}</div>
    <main class="menu-content">
      <header class="menu-brand">
        <h1 class="menu-logo">
          <span class="menu-logo-the">the</span>
          <span class="menu-logo-player">PLAYER</span>
          <span class="menu-logo-zero">ZERO</span>
        </h1>
      </header>
      <nav id="main-menu-nav" class="menu-navigation" aria-label="Main menu" tabindex="-1">
        <button class="menu-button" type="button" data-action="new">
          <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
          START NEW GAME
          <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
        </button>
        <button class="menu-button" type="button" data-action="multiplayer-local">
          <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
          LOCAL MULTIPLAYER
          <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
        </button>
        <button class="menu-button" type="button" data-action="load">
          <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
          LOAD GAME
          <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
        </button>
        <button class="menu-button" type="button" data-action="settings">
          <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
          OPTIONS
          <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
        </button>
        <button class="menu-button" type="button" data-action="exit">
          <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
          QUIT
          <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
        </button>
      </nav>
      <footer class="menu-footer" aria-label="Additional links">
        <nav class="menu-footer-links" aria-label="Footer links">
          <button class="menu-footer-link" type="button" data-action="video">VIDEO</button>
          <button class="menu-footer-link" type="button" data-action="credits" disabled>CREDITS</button>
        </nav>
      </footer>
      <p class="menu-error" role="alert" hidden></p>
    </main>
    <main class="mode-selection-screen" aria-labelledby="mode-selection-title" hidden>
      <section class="mode-selection-content">
        <h1 id="mode-selection-title">CHOOSE YOUR PATH</h1>
        <div class="mode-selection-divider" aria-hidden="true"><span></span><i>✦</i><span></span></div>
        <nav class="mode-selection-options" aria-label="Game modes">
          <button class="menu-button" type="button" data-action="story-mode">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            STORY MODE
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="menu-button" type="button" data-action="survival-mode">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            SURVIVAL MODE
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="mode-selection-back" type="button" data-action="mode-back">BACK</button>
        </nav>
      </section>
    </main>
    <main class="survival-world-screen" aria-labelledby="survival-world-title" hidden>
      <section class="survival-world-content">
        <h1 id="survival-world-title">SURVIVAL MODE</h1>
        <p>Choose a world</p>
        <nav class="survival-world-list" aria-label="Survival worlds">
          <button class="survival-world-card" type="button" data-action="survival-world" data-world="1">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 01</span>
            <span class="survival-world-name">MATAHA</span>
            <span class="survival-world-status">AVAILABLE</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="survival-world-card" type="button" data-world="2" disabled aria-label="World 2, locked">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 02</span>
            <span class="survival-world-name">ROSE CITY</span>
            <span class="survival-world-status">LOCKED</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="survival-world-card" type="button" data-world="3" disabled aria-label="World 3, locked">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 03</span>
            <span class="survival-world-name">DRAGON'S WALL</span>
            <span class="survival-world-status">LOCKED</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="survival-world-card" type="button" data-world="4" disabled aria-label="World 4, locked">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 04</span>
            <span class="survival-world-name">GARDEN OF HAMMA</span>
            <span class="survival-world-status">LOCKED</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="survival-world-card" type="button" data-world="5" disabled aria-label="World 5, locked">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 05</span>
            <span class="survival-world-name">PALACE OF A THOUSAND ARCHES</span>
            <span class="survival-world-status">LOCKED</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="survival-world-card" type="button" data-world="6" disabled aria-label="World 6, locked">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 06</span>
            <span class="survival-world-name">MARBLE KINGDOM</span>
            <span class="survival-world-status">LOCKED</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="survival-world-card" type="button" data-world="7" disabled aria-label="World 7, locked">
            <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
            <span class="survival-world-number">WORLD 07</span>
            <span class="survival-world-name">FORGOTTEN EMPIRE</span>
            <span class="survival-world-status">LOCKED</span>
            <span class="menu-flourish menu-flourish-right" aria-hidden="true">❧</span>
          </button>
        </nav>
        <button class="mode-selection-back" type="button" data-action="worlds-back">BACK</button>
      </section>
    </main>
    <main class="options-screen" aria-labelledby="options-title" hidden>
      <header class="options-header">
        <h1 id="options-title">SETTINGS</h1>
        <div class="options-divider" aria-hidden="true">
          <span></span><i>✦</i><span></span>
        </div>
      </header>
      <div class="options-layout">
        <nav class="options-categories" role="tablist" aria-label="Settings categories" aria-orientation="vertical">
          <button id="settings-tab-audio" class="options-category" type="button" role="tab" aria-selected="true" aria-controls="settings-panel" tabindex="0" data-category="audio">
            <span class="category-flourish category-flourish-left" aria-hidden="true">❧</span>AUDIO<span class="category-flourish category-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button id="settings-tab-video" class="options-category" type="button" role="tab" aria-selected="false" aria-controls="settings-panel" tabindex="-1" data-category="video">
            <span class="category-flourish category-flourish-left" aria-hidden="true">❧</span>VIDEO<span class="category-flourish category-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button id="settings-tab-controller" class="options-category" type="button" role="tab" aria-selected="false" aria-controls="settings-panel" tabindex="-1" data-category="controller">
            <span class="category-flourish category-flourish-left" aria-hidden="true">❧</span>CONTROLLER<span class="category-flourish category-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button id="settings-tab-keyboard" class="options-category" type="button" role="tab" aria-selected="false" aria-controls="settings-panel" tabindex="-1" data-category="keyboard">
            <span class="category-flourish category-flourish-left" aria-hidden="true">❧</span>KEYBOARD<span class="category-flourish category-flourish-right" aria-hidden="true">❧</span>
          </button>
        </nav>
        <section id="settings-panel" class="options-category-panel" role="tabpanel" tabindex="0" aria-labelledby="settings-tab-audio">
          <h2 class="options-category-title">AUDIO</h2>
          <div class="options-category-content" data-settings-content></div>
        </section>
      </div>
      <footer class="options-footer">
        <p class="options-status" role="status" aria-live="polite"></p>
        <button class="options-back load-back" type="button" data-action="back">
          <span class="load-back-flourish load-back-flourish-left" aria-hidden="true">❧</span>
          BACK
          <span class="load-back-flourish load-back-flourish-right" aria-hidden="true">❧</span>
        </button>
      </footer>
    </main>
    <main class="load-screen" aria-labelledby="load-title" hidden>
      <section class="load-content">
        <header class="load-header">
          <h1 id="load-title">LOAD GAME</h1>
          <div class="load-divider" aria-hidden="true">
            <span></span><i>✦</i><span></span>
          </div>
        </header>
        <p class="load-empty-state" hidden>NO SAVED GAMES</p>
        <p class="load-empty-message" hidden>No adventures have been recorded yet.</p>
        <nav class="save-slots" aria-label="Save slots">
          <button class="save-slot" type="button" data-save-slot="0" data-save-state="empty" data-selected="true" aria-label="SLOT I, EMPTY SLOT" tabindex="0">
            <span class="save-flourish save-flourish-left" aria-hidden="true">❧</span>
            <span class="save-slot-title">SLOT I</span>
            <span class="save-slot-state">EMPTY SLOT</span>
            <span class="save-flourish save-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="save-slot" type="button" data-save-slot="1" data-save-state="empty" aria-label="SLOT II, EMPTY SLOT" tabindex="-1">
            <span class="save-flourish save-flourish-left" aria-hidden="true">❧</span>
            <span class="save-slot-title">SLOT II</span>
            <span class="save-slot-state">EMPTY SLOT</span>
            <span class="save-flourish save-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="save-slot" type="button" data-save-slot="2" data-save-state="empty" aria-label="SLOT III, EMPTY SLOT" tabindex="-1">
            <span class="save-flourish save-flourish-left" aria-hidden="true">❧</span>
            <span class="save-slot-title">SLOT III</span>
            <span class="save-slot-state">EMPTY SLOT</span>
            <span class="save-flourish save-flourish-right" aria-hidden="true">❧</span>
          </button>
        </nav>
        <p class="load-status" role="status" aria-live="polite"></p>
        <footer class="load-footer">
          <button class="load-back" type="button" data-action="load-back">
            <span class="load-back-flourish load-back-flourish-left" aria-hidden="true">❧</span>
            BACK
            <span class="load-back-flourish load-back-flourish-right" aria-hidden="true">❧</span>
          </button>
        </footer>
      </section>
    </main>
    <main class="quit-screen" aria-labelledby="quit-title" hidden>
      <section class="quit-content">
        <h1 id="quit-title">QUIT GAME?</h1>
        <div class="quit-divider" aria-hidden="true">
          <span></span><i>✦</i><span></span>
        </div>
        <nav class="quit-options" aria-label="Quit confirmation">
          <button class="quit-option" type="button" data-quit-option="yes" tabindex="-1">
            <span class="quit-flourish quit-flourish-left" aria-hidden="true">❧</span>
            YES
            <span class="quit-flourish quit-flourish-right" aria-hidden="true">❧</span>
          </button>
          <button class="quit-option" type="button" data-quit-option="no" data-selected="true" tabindex="0">
            <span class="quit-flourish quit-flourish-left" aria-hidden="true">❧</span>
            NO
            <span class="quit-flourish quit-flourish-right" aria-hidden="true">❧</span>
          </button>
        </nav>
        <p class="quit-status" role="status" aria-live="polite"></p>
      </section>
    </main>
    <dialog class="menu-dialog" data-dialog="overwrite" aria-labelledby="overwrite-title">
      <h2 id="overwrite-title" class="heading-5">Replace saved game?</h2>
      <p class="body-3">Starting a new game will replace the saved progress on this device.</p>
      <p class="dialog-error" role="status" aria-live="polite"></p>
      <div class="dialog-actions">
        <button class="dialog-button" type="button" data-action="cancel-overwrite">Keep saved game</button>
        <button class="dialog-button dialog-button-primary" type="button" data-action="confirm-overwrite">Replace and start</button>
      </div>
    </dialog>
  `;
  document.body.append(root);

  const dialogs = Object.fromEntries(
    [...root.querySelectorAll("dialog")].map((dialog) => [dialog.dataset.dialog, dialog]),
  );
  const overwriteError = dialogs.overwrite.querySelector(".dialog-error");
  const menuError = root.querySelector(".menu-error");
  const menuContent = root.querySelector(".menu-content");
  const menuNavigation = root.querySelector("#main-menu-nav");
  let lastMenuNavigationButton = null;
  const menuSoundEffects = new SoundEffects((message) => {
    menuError.textContent = message;
    menuError.hidden = false;
  }, { loadAssets: false });
  menuSoundEffects.setVolumes(
    initialSettings.master,
    initialSettings.effects,
    initialSettings.music,
  );
  menuSoundEffects.loadAudioAsset("mainTheme");
  menuSoundEffects.setBackgroundMusic("mainTheme");
  const optionsScreen = root.querySelector(".options-screen");
  const modeSelectionScreen = root.querySelector(".mode-selection-screen");
  const survivalWorldScreen = root.querySelector(".survival-world-screen");
  const loadScreen = root.querySelector(".load-screen");
  const loadStatus = root.querySelector(".load-status");
  const noSavedGames = root.querySelector(".load-empty-state");
  const emptySaveMessage = root.querySelector(".load-empty-message");
  const quitScreen = root.querySelector(".quit-screen");
  const quitStatus = root.querySelector(".quit-status");
  const settingsContent = root.querySelector("[data-settings-content]");
  const settingsPanel = root.querySelector("#settings-panel");
  const settingsTitle = root.querySelector(".options-category-title");
  const settingsBack = root.querySelector(".options-back");
  const settingsStatus = root.querySelector(".options-status");
  let selectedCategory = SETTINGS_CATEGORIES[0];
  let keyboardMode = "single";
  let selectedCoopPlayer = "playerOne";
  let selectedSaveSlot = 0;
  let pendingKeyBinding = null;
  let menuScreenTransitionTimer = 0;
  settingsStatus.textContent = settingsLoadError;

  function playMenuNavigationSound(button) {
    if (button === lastMenuNavigationButton) return;
    lastMenuNavigationButton = button;
    menuSoundEffects.unlock();
    menuSoundEffects.play("menuNavigate");
  }

  function updateSettingControl(input) {
    const key = input.dataset.setting;
    if (input.type === "checkbox") {
      root.querySelector(`[data-toggle-value="${key}"]`).textContent = input.checked ? "ON" : "OFF";
      return;
    }

    if (key === "uiScale") {
      root.style.setProperty("--interface-scale", String(Number(input.value) / 100));
    }

    const output = root.querySelector(`[data-setting-value="${key}"]`);
    output.value = `${input.value}${input.dataset.unit}`;
    const min = Number(input.min);
    const max = Number(input.max);
    const progress = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty("--range-progress", `${progress}%`);
  }

  function selectSettingsCategory(category, focus = false) {
    selectedCategory = category;
    const selectedTab = root.querySelector(`[data-category="${category}"]`);
    for (const tab of root.querySelectorAll("[data-category]")) {
      const selected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    }
    settingsPanel.setAttribute("aria-labelledby", selectedTab.id);
    settingsTitle.textContent = category.toUpperCase();
    settingsContent.innerHTML = createSettingsCategoryContent(
      category,
      settingsValues,
      keyboardMode,
      selectedCoopPlayer,
    );
    if (focus) selectedTab.focus();
  }

  function getKeyBindingButton(action, index, player = null) {
    return root.querySelector(
      `[data-key-action="${action}"][data-key-index="${index}"]${player ? `[data-local-player="${player}"]` : ":not([data-local-player])"}`,
    );
  }

  function cancelKeyBindingCapture(focus = true) {
    if (!pendingKeyBinding) return;
    const { action, index, player } = pendingKeyBinding;
    pendingKeyBinding = null;
    const button = getKeyBindingButton(action, index, player);
    if (button) {
      const key = player
        ? settingsValues.localCoopBindings[player][action]
        : settingsValues.keyboardBindings[action][index];
      button.textContent = keyboardKeyLabel(key);
      button.setAttribute("aria-pressed", "false");
      if (focus) button.focus();
    }
    settingsStatus.textContent = "Key change canceled.";
  }

  function handleKeyBindingCapture(event) {
    event.preventDefault();
    event.stopPropagation();
    if (event.key.toLowerCase() === "escape") {
      cancelKeyBindingCapture();
      return;
    }
    if (event.repeat) return;
    if (event.ctrlKey || event.altKey || event.metaKey) {
      settingsStatus.textContent = "Modifier shortcuts are not supported. Press one key at a time.";
      return;
    }

    const key = normalizeKeyboardKey(event.key);
    if (!key) {
      settingsStatus.textContent = "That key cannot be assigned. Choose another or press Escape to cancel.";
      return;
    }

    const { action, index, player } = pendingKeyBinding;
    const currentKey = player
      ? settingsValues.localCoopBindings[player][action]
      : settingsValues.keyboardBindings[action][index];
    if (key !== currentKey) {
      const conflict = player
        ? LOCAL_KEYBOARD_BINDING_SLOTS.find(
            (slot) =>
              slot.player !== player &&
              settingsValues.localCoopBindings[slot.player][slot.action] === key,
          )
        : KEYBOARD_BINDING_SLOTS.find(
            (slot) =>
              (slot.action !== action || slot.index !== index) &&
              settingsValues.keyboardBindings[slot.action][slot.index] === key,
          );
      if (conflict) {
        settingsStatus.textContent =
          `${keyboardKeyLabel(key)} is already assigned to ${player ? `Player ${conflict.player === "playerOne" ? "1" : "2"} ${conflict.label}` : conflict.label}. Choose another key or press Escape to cancel.`;
        return;
      }

      const updates = player
        ? {
            localCoopBindings: {
              ...settingsValues.localCoopBindings,
              [player]: {
                ...settingsValues.localCoopBindings[player],
                [action]: key,
              },
            },
          }
        : {
            keyboardBindings: {
              ...settingsValues.keyboardBindings,
              [action]: [...settingsValues.keyboardBindings[action]],
            },
          };
      if (!player) updates.keyboardBindings[action][index] = key;
      try {
        settingsValues = saveSettings(localStorage, updates);
      } catch {
        settingsStatus.textContent = "Keyboard settings could not be saved. Check browser storage permissions.";
        return;
      }
    }

    pendingKeyBinding = null;
    selectSettingsCategory("keyboard");
    const button = getKeyBindingButton(action, index, player);
    button?.focus();
    settingsStatus.textContent =
      key === currentKey ? "That key is already assigned." : "Keyboard key saved.";
  }

  function showSettings() {
    menuContent.hidden = true;
    optionsScreen.hidden = false;
    root.querySelector(`[data-category="${selectedCategory}"]`).focus();
  }

  function hideSettings() {
    optionsScreen.hidden = true;
    menuContent.hidden = false;
    root.querySelector('[data-action="settings"]').focus();
  }

  function showMenuScreen(screen, focusTarget) {
    const menuScreens = [
      modeSelectionScreen,
      survivalWorldScreen,
      loadScreen,
      quitScreen,
    ];
    window.clearTimeout(menuScreenTransitionTimer);
    for (const otherScreen of menuScreens) {
      if (otherScreen === screen || otherScreen.hidden) continue;
      otherScreen.classList.remove("is-active");
      otherScreen.classList.add("is-leaving");
    }
    menuContent.inert = true;
    menuContent.classList.add("is-leaving", "is-transitioning");
    screen.hidden = false;
    screen.classList.remove("is-leaving");
    focusTarget.focus();
    window.requestAnimationFrame(() => screen.classList.add("is-active"));
    menuScreenTransitionTimer = window.setTimeout(() => {
      menuContent.hidden = true;
      menuContent.classList.remove("is-leaving", "is-transitioning");
      for (const otherScreen of menuScreens) {
        if (otherScreen === screen) continue;
        otherScreen.hidden = true;
        otherScreen.classList.remove("is-active", "is-leaving");
      }
    }, 220);
  }

  function returnToMenu(screen, focusTarget) {
    window.clearTimeout(menuScreenTransitionTimer);
    screen.classList.remove("is-active");
    screen.classList.add("is-leaving");
    menuContent.hidden = false;
    menuContent.inert = true;
    menuContent.classList.add("is-transitioning", "is-leaving");
    window.requestAnimationFrame(() => menuContent.classList.remove("is-leaving"));
    menuScreenTransitionTimer = window.setTimeout(() => {
      screen.hidden = true;
      screen.classList.remove("is-leaving");
      menuContent.classList.remove("is-transitioning");
      menuContent.inert = false;
      focusTarget.focus();
    }, 220);
  }

  function refreshSaveSlots() {
    let saveExists = false;
    let storageUnavailable = false;
    try {
      saveExists = localStorage.getItem(SAVE_KEY) !== null;
    } catch {
      storageUnavailable = true;
    }

    for (const [index, slot] of [...loadScreen.querySelectorAll("[data-save-slot]")].entries()) {
      const state = storageUnavailable
        ? "unknown"
        : saveExists && index === 0
          ? "unavailable"
          : "empty";
      const stateLabel =
        state === "unknown"
          ? "STATUS UNAVAILABLE"
          : state === "unavailable"
            ? "SAVE DATA UNAVAILABLE"
            : "EMPTY SLOT";
      slot.dataset.saveState = state;
      slot.dataset.selected = String(index === selectedSaveSlot);
      slot.tabIndex = index === selectedSaveSlot ? 0 : -1;
      slot.setAttribute(
        "aria-label",
        `${slot.querySelector(".save-slot-title").textContent}, ${stateLabel}`,
      );
      slot.querySelector(".save-slot-state").textContent = stateLabel;
    }

    noSavedGames.hidden = saveExists || storageUnavailable;
    emptySaveMessage.hidden = noSavedGames.hidden;
    loadStatus.textContent = storageUnavailable
      ? "Saved games could not be checked. Check browser storage permissions."
      : saveExists
        ? "A save record exists, but this build cannot load it."
        : "";
  }

  function selectSaveSlot(index, focus = false) {
    selectedSaveSlot = index;
    for (const [slotIndex, slot] of [...loadScreen.querySelectorAll("[data-save-slot]")].entries()) {
      const selected = slotIndex === index;
      slot.dataset.selected = String(selected);
      slot.tabIndex = selected ? 0 : -1;
      if (selected && focus) slot.focus();
    }
  }

  function activateSaveSlot(slot) {
    if (slot.dataset.saveState === "empty") {
      loadStatus.textContent = "This slot is empty. No save was created or changed.";
    } else if (slot.dataset.saveState === "unavailable") {
      loadStatus.textContent = "This saved data cannot be loaded by the current build.";
    } else {
      loadStatus.textContent = "Saved games could not be checked. Check browser storage permissions.";
    }
  }

  function showLoadScreen() {
    loadStatus.textContent = "";
    refreshSaveSlots();
    selectSaveSlot(0);
    showMenuScreen(loadScreen, loadScreen.querySelector("[data-save-slot]"));
  }

  function showModeSelectionScreen() {
    showMenuScreen(
      modeSelectionScreen,
      modeSelectionScreen.querySelector('[data-action="story-mode"]'),
    );
  }

  function hideModeSelectionScreen() {
    returnToMenu(
      modeSelectionScreen,
      root.querySelector('[data-action="new"]'),
    );
  }

  function showSurvivalWorldScreen() {
    showMenuScreen(
      survivalWorldScreen,
      survivalWorldScreen.querySelector('[data-action="survival-world"]'),
    );
  }

  function hideSurvivalWorldScreen() {
    returnToMenu(
      survivalWorldScreen,
      modeSelectionScreen.querySelector('[data-action="survival-mode"]'),
    );
  }

  function hideLoadScreen() {
    returnToMenu(loadScreen, root.querySelector('[data-action="load"]'));
  }

  function selectQuitOption(option, focus = false) {
    const buttons = quitScreen.querySelectorAll("[data-quit-option]");
    for (const button of buttons) {
      const selected = button.dataset.quitOption === option;
      button.dataset.selected = String(selected);
      button.tabIndex = selected ? 0 : -1;
      if (selected && focus) button.focus();
    }
  }

  function showQuitScreen() {
    quitStatus.textContent = "";
    selectQuitOption("no");
    showMenuScreen(quitScreen, quitScreen.querySelector('[data-quit-option="no"]'));
  }

  function hideQuitScreen() {
    returnToMenu(quitScreen, root.querySelector('[data-action="exit"]'));
  }

  function attemptQuit() {
    let closeFailed = false;
    try {
      window.close();
    } catch {
      closeFailed = true;
    }

    if (closeFailed || !window.closed) {
      quitStatus.textContent = "Your browser blocked closing this tab. Close it manually to quit.";
    }
  }

  selectSettingsCategory(selectedCategory);

  function openDialog(name) {
    dialogs[name].showModal();
  }

  function startFresh() {
    try {
      localStorage.removeItem(SAVE_KEY);
    } catch {
      overwriteError.textContent = "The saved game could not be replaced. Check browser storage permissions and try again.";
      return;
    }
    dialogs.overwrite.close();
    showModeSelectionScreen();
  }

  root.addEventListener("keydown", (event) => {
    root.dataset.inputMode = "keyboard";
    menuSoundEffects.unlock();

    if (pendingKeyBinding) {
      handleKeyBindingCapture(event);
      return;
    }

    if (!quitScreen.hidden) {
      const quitOption = event.target.closest?.("[data-quit-option]");
      if (event.key === "Escape") {
        event.preventDefault();
        hideQuitScreen();
      } else if (
        quitOption &&
        (event.key === "ArrowUp" || event.key === "ArrowDown")
      ) {
        event.preventDefault();
        selectQuitOption(quitOption.dataset.quitOption === "yes" ? "no" : "yes", true);
      } else if (quitOption && (event.key === "Home" || event.key === "End")) {
        event.preventDefault();
        selectQuitOption(event.key === "Home" ? "yes" : "no", true);
      }
      return;
    }

    if (!survivalWorldScreen.hidden || !modeSelectionScreen.hidden) {
      const screen = !survivalWorldScreen.hidden
        ? survivalWorldScreen
        : modeSelectionScreen;
      const items = [...screen.querySelectorAll("button:not(:disabled)")];
      if (event.key === "Escape") {
        event.preventDefault();
        if (screen === survivalWorldScreen) hideSurvivalWorldScreen();
        else hideModeSelectionScreen();
      } else if (
        ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)
      ) {
        event.preventDefault();
        const currentIndex = items.indexOf(event.target.closest("button"));
        const nextIndex =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : currentIndex < 0
                ? 0
                : (currentIndex +
                    (event.key === "ArrowDown" ? 1 : -1) +
                    items.length) %
                  items.length;
        items[nextIndex]?.focus();
      }
      return;
    }

    if (!loadScreen.hidden) {
      if (event.key === "Escape") {
        event.preventDefault();
        hideLoadScreen();
      } else if (
        event.key === "ArrowUp" ||
        event.key === "ArrowDown" ||
        event.key === "Home" ||
        event.key === "End"
      ) {
        event.preventDefault();
        const items = [
          ...loadScreen.querySelectorAll("[data-save-slot]"),
          loadScreen.querySelector('[data-action="load-back"]'),
        ];
        const currentIndex = items.indexOf(
          event.target.closest?.("[data-save-slot], [data-action='load-back']"),
        );
        const nextIndex =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : currentIndex < 0
                ? event.key === "ArrowDown"
                  ? 0
                  : items.length - 1
                : (currentIndex +
                    (event.key === "ArrowDown" ? 1 : -1) +
                    items.length) %
                  items.length;
        const nextItem = items[nextIndex];
        if (nextItem.hasAttribute("data-save-slot")) {
          selectSaveSlot(Number(nextItem.dataset.saveSlot), true);
        } else {
          nextItem.focus();
        }
      }
      return;
    }

    if (!menuContent.hidden && !event.target.closest?.("dialog")) {
      const items = [
        ...menuContent.querySelectorAll(".menu-button"),
        ...menuContent.querySelectorAll(".menu-footer-link"),
      ];
      const currentIndex = items.indexOf(event.target.closest?.(".menu-button, .menu-footer-link"));
      let nextIndex = -1;
      if (event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1 + items.length) % items.length;
      } else if (event.key === "ArrowUp") {
        nextIndex =
          currentIndex < 0
            ? items.length - 1
            : (currentIndex - 1 + items.length) % items.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = items.length - 1;
      } else if (
        event.target === menuNavigation &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        items[0].click();
        return;
      }

      if (nextIndex >= 0) {
        event.preventDefault();
        items[nextIndex].focus();
        return;
      }
    }

    const categoryTab = event.target.closest?.('[role="tab"][data-category]');
    const isSettingsBack = event.target.closest?.(".options-back") === settingsBack;
    if (categoryTab || isSettingsBack) {
      const categoryTabs = [...optionsScreen.querySelectorAll('[role="tab"][data-category]')];
      const settingsItems = [...categoryTabs, settingsBack];
      const currentIndex = settingsItems.indexOf(categoryTab || settingsBack);
      let nextIndex = currentIndex;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const direction = event.key === "ArrowDown" ? 1 : -1;
        nextIndex = (currentIndex + direction + settingsItems.length) % settingsItems.length;
      } else if (categoryTab && (event.key === "ArrowRight" || event.key === "ArrowLeft")) {
        const categoryIndex = categoryTabs.indexOf(categoryTab);
        const direction = event.key === "ArrowRight" ? 1 : -1;
        const nextCategory = categoryTabs[
          (categoryIndex + direction + categoryTabs.length) % categoryTabs.length
        ];
        nextIndex = settingsItems.indexOf(nextCategory);
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = settingsItems.length - 1;
      }

      if (nextIndex !== currentIndex) {
        event.preventDefault();
        const nextItem = settingsItems[nextIndex];
        if (nextItem === settingsBack) {
          settingsBack.focus();
        } else {
          selectSettingsCategory(nextItem.dataset.category, true);
        }
      }
    }

    if (event.key === "Escape" && !optionsScreen.hidden) {
      event.preventDefault();
      hideSettings();
    }
  });

  root.addEventListener("pointermove", (event) => {
    if (event.pointerType !== "touch") root.dataset.inputMode = "pointer";
  });

  root.addEventListener("pointerdown", () => {
    root.dataset.inputMode = "pointer";
    menuSoundEffects.unlock();
  });

  root.addEventListener("pointerover", (event) => {
    const button = event.target.closest(".menu-button");
    if (button && menuSoundEffects.context?.state === "running") {
      playMenuNavigationSound(button);
    }
  });

  root.addEventListener("focusin", (event) => {
    const button = event.target.closest(".menu-button");
    if (button) playMenuNavigationSound(button);
  });

  root.addEventListener("click", async (event) => {
    if (event.target.closest("button")) {
      menuSoundEffects.play("menuSelect");
    }

    const keyBindingButton = event.target.closest("[data-key-action]");
    if (keyBindingButton && optionsScreen.contains(keyBindingButton)) {
      if (pendingKeyBinding) cancelKeyBindingCapture(false);
      const { keyAction: action, keyIndex: index, localPlayer: player } = keyBindingButton.dataset;
      pendingKeyBinding = { action, index: Number(index), player };
      keyBindingButton.textContent = "PRESS A KEY";
      keyBindingButton.setAttribute("aria-pressed", "true");
      settingsStatus.textContent = "Press a key to assign. Escape cancels.";
      return;
    }
    if (pendingKeyBinding) cancelKeyBindingCapture(false);

    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton && optionsScreen.contains(categoryButton)) {
      selectSettingsCategory(categoryButton.dataset.category);
      return;
    }

    const keyboardModeButton = event.target.closest("[data-keyboard-mode]");
    if (keyboardModeButton && optionsScreen.contains(keyboardModeButton)) {
      keyboardMode = keyboardModeButton.dataset.keyboardMode;
      selectSettingsCategory("keyboard");
      settingsContent
        .querySelector(`[data-keyboard-mode="${keyboardMode}"]`)
        ?.focus();
      settingsStatus.textContent = "";
      return;
    }

    const coopPlayerButton = event.target.closest("[data-coop-player]");
    if (coopPlayerButton && optionsScreen.contains(coopPlayerButton)) {
      selectedCoopPlayer = coopPlayerButton.dataset.coopPlayer;
      selectSettingsCategory("keyboard");
      settingsContent
        .querySelector(`[data-coop-player="${selectedCoopPlayer}"]`)
        ?.focus();
      settingsStatus.textContent = "";
      return;
    }

    const quitOption = event.target.closest("[data-quit-option]");
    if (quitOption && quitScreen.contains(quitOption)) {
      const option = quitOption.dataset.quitOption;
      selectQuitOption(option);
      if (option === "yes") {
        attemptQuit();
      } else {
        hideQuitScreen();
      }
      return;
    }

    const saveSlot = event.target.closest("[data-save-slot]");
    if (saveSlot && loadScreen.contains(saveSlot)) {
      const index = Number(saveSlot.dataset.saveSlot);
      selectSaveSlot(index);
      activateSaveSlot(saveSlot);
      return;
    }

    const button = event.target.closest("button[data-action]");
    if (!button) return;

    switch (button.dataset.action) {
      case "multiplayer-local":
        onStartGame({ mode: "local", soundEffects: menuSoundEffects });
        break;
      case "video":
        navigateWithFade("./?cutscene");
        break;
      case "credits":
        menuError.textContent = "Credits are not available yet.";
        menuError.hidden = false;
        break;
      case "new":
        overwriteError.textContent = "";
        menuError.hidden = true;
        try {
          if (localStorage.getItem(SAVE_KEY) !== null) {
            openDialog("overwrite");
          } else {
            showModeSelectionScreen();
          }
        } catch {
          menuError.textContent = "Saved game data could not be checked. Allow browser storage and try again.";
          menuError.hidden = false;
        }
        break;
      case "reset-local-keyboard":
        try {
          settingsValues = saveSettings(localStorage, {
            localCoopBindings: DEFAULT_LOCAL_COOP_BINDINGS,
          });
          selectSettingsCategory("keyboard");
          settingsContent.querySelector('[data-action="reset-local-keyboard"]')?.focus();
          settingsStatus.textContent = "Local co-op controls reset to defaults.";
        } catch {
          settingsStatus.textContent = "Keyboard settings could not be saved. Check browser storage permissions.";
        }
        break;
      case "story-mode":
        onStartGame({ mode: "story", soundEffects: menuSoundEffects });
        break;
      case "survival-mode":
        showSurvivalWorldScreen();
        break;
      case "survival-world":
        onStartGame({
          mode: "survival",
          world: Number(button.dataset.world),
          soundEffects: menuSoundEffects,
        });
        break;
      case "mode-back":
        hideModeSelectionScreen();
        break;
      case "worlds-back":
        hideSurvivalWorldScreen();
        break;
      case "confirm-overwrite":
        startFresh();
        break;
      case "cancel-overwrite":
        dialogs.overwrite.close();
        break;
      case "load":
        showLoadScreen();
        break;
      case "load-back":
        hideLoadScreen();
        break;
      case "settings":
        showSettings();
        break;
      case "back":
        hideSettings();
        break;
      case "fullscreen":
        try {
          if (document.fullscreenElement) {
            await document.exitFullscreen();
          } else {
            await document.documentElement.requestFullscreen();
          }
          const fullscreenButton = root.querySelector('[data-action="fullscreen"]');
          if (fullscreenButton) {
            fullscreenButton.textContent = document.fullscreenElement
              ? "EXIT FULLSCREEN"
              : "ENTER FULLSCREEN";
          }
          settingsStatus.textContent = "";
        } catch {
          settingsStatus.textContent = "Fullscreen is not available in this browser.";
        }
        break;
      case "reset-keyboard":
        try {
          settingsValues = saveSettings(localStorage, {
            keyboardBindings: DEFAULT_KEYBOARD_BINDINGS,
          });
          selectSettingsCategory("keyboard");
          settingsContent.querySelector('[data-action="reset-keyboard"]')?.focus();
          settingsStatus.textContent = "Keyboard controls reset to defaults.";
        } catch {
          settingsStatus.textContent = "Keyboard settings could not be saved. Check browser storage permissions.";
        }
        break;
      case "exit":
        showQuitScreen();
        break;
      default:
        break;
    }
  });

  root.addEventListener("input", (event) => {
    const input = event.target.closest('input[type="range"][data-setting]');
    if (input) updateSettingControl(input);
  });

  root.addEventListener("change", (event) => {
    const input = event.target.closest("input[data-setting]");
    if (!input) return;

    const key = input.dataset.setting;
    const value = input.type === "checkbox" ? input.checked : Number(input.value);
    try {
      settingsValues = saveSettings(localStorage, { [key]: value });
      menuSoundEffects.setVolumes(
        settingsValues.master,
        settingsValues.effects,
        settingsValues.music,
      );
      settingsStatus.textContent = "Setting saved.";
    } catch {
      if (input.type === "checkbox") {
        input.checked = Boolean(settingsValues[key]);
      } else {
        input.value = String(settingsValues[key]);
      }
      updateSettingControl(input);
      settingsStatus.textContent = "Settings could not be saved. Check browser storage permissions.";
    }
  });

  for (const dialog of Object.values(dialogs)) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  }

  document.addEventListener("fullscreenchange", () => {
    const fullscreenButton = root.querySelector('[data-action="fullscreen"]');
    if (fullscreenButton) {
      fullscreenButton.textContent = document.fullscreenElement
        ? "EXIT FULLSCREEN"
        : "ENTER FULLSCREEN";
    }
  });

  menuNavigation.focus();

  return {
    show() {
      root.hidden = false;
      menuSoundEffects.setBackgroundMusic("mainTheme");
      const activeScreen = [
        survivalWorldScreen,
        modeSelectionScreen,
        optionsScreen,
        loadScreen,
        quitScreen,
      ].find((screen) => !screen.hidden);
      (activeScreen?.querySelector("button:not(:disabled)") || menuNavigation).focus();
    },
    hide() {
      menuSoundEffects.setBackgroundMusic(null);
      root.hidden = true;
      window.clearTimeout(menuScreenTransitionTimer);
      loadScreen.hidden = true;
      loadScreen.classList.remove("is-active", "is-leaving");
      quitScreen.hidden = true;
      quitScreen.classList.remove("is-active", "is-leaving");
      menuContent.hidden = false;
      menuContent.inert = false;
      menuContent.classList.remove("is-leaving", "is-transitioning");
      for (const dialog of Object.values(dialogs)) {
        if (dialog.open) dialog.close();
      }
    },
  };
}

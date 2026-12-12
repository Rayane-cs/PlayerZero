import "./main-menu.css";
import { readSettings, saveSettings } from "../src/game-settings.js";
import { PLAYER_CONTROL_BINDINGS } from "../src/Player.js";

const SAVE_KEY = "player-zero-save";
const SETTINGS_CATEGORIES = ["audio", "video", "controller", "keyboard"];
const KEY_LABELS = {
  arrowdown: "↓",
  arrowleft: "←",
  arrowright: "→",
  arrowup: "↑",
  " ": "SPACE",
};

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

function createSettingsCategoryContent(category, values) {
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
    const bindings = [
      ["MOVE", PLAYER_CONTROL_BINDINGS.movement],
      ["JUMP", PLAYER_CONTROL_BINDINGS.jump],
      ["CLIMB UP", PLAYER_CONTROL_BINDINGS.climbUp],
      ["CLIMB DOWN", PLAYER_CONTROL_BINDINGS.climbDown],
      ["DASH", PLAYER_CONTROL_BINDINGS.dash],
      ["ATTACK", PLAYER_CONTROL_BINDINGS.attack],
    ];
    const rows = bindings
      .map(
        ([action, keys]) => `
          <div class="options-binding-row">
            <dt>${action}</dt>
            <dd>${keys.map((key) => KEY_LABELS[key] || key.toUpperCase()).join(" / ")}</dd>
          </div>
        `,
      )
      .join("");

    return `
      <dl class="options-bindings">${rows}</dl>
      <p class="options-note">PAUSE MENU: ESC</p>
    `;
  }

  return "";
}

export function createMainMenu({ onStartGame }) {
  const { values: initialSettings, error: settingsLoadError } = readSettings(localStorage);
  let settingsValues = initialSettings;
  const root = document.createElement("div");
  root.id = "player-zero-menu";
  root.classList.add("is-title-screen");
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
    <img class="menu-background" src="/assets/backgrounds/main-menu-bg.jpg" alt="" aria-hidden="true">
    <video class="menu-video-background" autoplay muted loop playsinline preload="auto" poster="/assets/backgrounds/main-menu-bg.jpg" aria-hidden="true">
      <source src="/assets/backgrounds/main-menu-bg.mp4" type="video/mp4">
    </video>
    <div class="menu-shade" aria-hidden="true"></div>
    <div class="menu-atmosphere" aria-hidden="true">${particles}</div>
    <main class="menu-content">
      <header class="menu-brand">
        <h1 class="menu-logo"><span>PLAYER</span><span class="menu-logo-accent">ZERO</span></h1>
      </header>
      <nav id="main-menu-nav" class="menu-navigation" aria-label="Main menu" tabindex="-1">
        <button class="menu-button" type="button" data-action="new">
          <span class="menu-flourish menu-flourish-left" aria-hidden="true">❧</span>
          START NEW GAME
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
      <p class="menu-error" role="alert" hidden></p>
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
  const menuVideo = root.querySelector(".menu-video-background");
  const menuNavigation = root.querySelector("#main-menu-nav");
  const optionsScreen = root.querySelector(".options-screen");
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
  let selectedSaveSlot = 0;
  let menuScreenTransitionTimer = 0;
  settingsStatus.textContent = settingsLoadError;

  function setTitleScreenBackground(active) {
    root.classList.toggle("is-title-screen", active);
    if (active) {
      const playback = menuVideo.play();
      if (playback) {
        playback.catch((error) =>
          console.error("Could not play the main menu background video.", error),
        );
      }
    } else {
      menuVideo.pause();
    }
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
    settingsContent.innerHTML = createSettingsCategoryContent(category, settingsValues);
    if (focus) selectedTab.focus();
  }

  function showSettings() {
    setTitleScreenBackground(false);
    menuContent.hidden = true;
    optionsScreen.hidden = false;
    root.querySelector(`[data-category="${selectedCategory}"]`).focus();
  }

  function hideSettings() {
    setTitleScreenBackground(true);
    optionsScreen.hidden = true;
    menuContent.hidden = false;
    root.querySelector('[data-action="settings"]').focus();
  }

  function showMenuScreen(screen, focusTarget) {
    setTitleScreenBackground(false);
    window.clearTimeout(menuScreenTransitionTimer);
    menuContent.inert = true;
    menuContent.classList.add("is-leaving", "is-transitioning");
    screen.hidden = false;
    screen.classList.remove("is-leaving");
    focusTarget.focus();
    window.requestAnimationFrame(() => screen.classList.add("is-active"));
    menuScreenTransitionTimer = window.setTimeout(() => {
      menuContent.hidden = true;
      menuContent.classList.remove("is-leaving", "is-transitioning");
    }, 220);
  }

  function returnToMenu(screen, focusTarget) {
    setTitleScreenBackground(true);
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
    onStartGame();
  }

  root.addEventListener("keydown", (event) => {
    root.dataset.inputMode = "keyboard";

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
      const items = [...menuContent.querySelectorAll(".menu-button")];
      const currentIndex = items.indexOf(event.target.closest?.(".menu-button"));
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
  });

  root.addEventListener("click", async (event) => {
    const categoryButton = event.target.closest("[data-category]");
    if (categoryButton && optionsScreen.contains(categoryButton)) {
      selectSettingsCategory(categoryButton.dataset.category);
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
      case "new":
        overwriteError.textContent = "";
        menuError.hidden = true;
        try {
          if (localStorage.getItem(SAVE_KEY) !== null) {
            openDialog("overwrite");
          } else {
            onStartGame();
          }
        } catch {
          menuError.textContent = "Saved game data could not be checked. Allow browser storage and try again.";
          menuError.hidden = false;
        }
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
      if (root.classList.contains("is-title-screen")) {
        setTitleScreenBackground(true);
      }
    },
    hide() {
      root.hidden = true;
      menuVideo.pause();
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

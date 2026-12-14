import { CHARACTER_SLOTS } from "../src/characters.js";
import { PLAYER_ANIMATION_SHEETS } from "../src/player-animation-sheets.js";
import { getPlayerAnimation } from "../src/player-animations.js";
import { Renderer } from "../src/engine/Renderer.js";
import {
  CUSTOMIZATION_CATEGORIES,
  createDefaultCustomization,
  getCustomizationItems,
  loadCharacterProfile,
  randomizeCustomization,
  saveCharacterProfile,
} from "../src/character-customization.js";
import "./character-select.css";

const PREVIEW_ANIMATIONS = [
  "idle",
  "walk",
  "jump",
  "midair",
  "fall",
  "land",
  "dash",
  "airdash",
  "run",
  "attack",
  "downAttack",
  "death",
  "damage",
  "climb",
];

export function createCharacterSelect({
  onStartGame,
  onReturnToTitle,
  initialCharacterId,
  showAnimationTab = true,
  persistProfile = true,
}) {
  const root = document.createElement("div");
  root.id = "character-select-screen";
  root.innerHTML = `
    <header class="studio-header">
      <button class="studio-button studio-back" type="button" data-action="back">BACK</button>
      <h1 class="studio-title">CHARACTER STUDIO</h1>
      <span aria-hidden="true"></span>
    </header>
    <main class="studio-layout">
      <div class="studio-left-stack${showAnimationTab ? "" : " studio-left-stack-no-motion"}">
        <aside class="studio-identity" aria-label="Character identity">
          <p class="studio-eyebrow">YOUR ADVENTURER</p>
          <div class="character-switcher">
            <button class="icon-button" type="button" data-action="previous" aria-label="Previous character">‹</button>
            <p class="character-label" data-character-label></p>
            <button class="icon-button" type="button" data-action="next" aria-label="Next character">›</button>
          </div>
          <p class="slot-position" data-slot-position></p>
          <label class="studio-label" for="character-name">Character name</label>
          <input id="character-name" name="characterName" type="text" maxlength="24" autocomplete="nickname" aria-describedby="character-select-error">
          <p class="studio-hint">This name appears in your health display.</p>
        </aside>
        ${showAnimationTab ? `
          <section class="studio-motion" aria-labelledby="motion-title">
            <div class="animation-control">
              <p class="studio-eyebrow" id="motion-title">PREVIEW MOTION</p>
              <div class="animation-options" role="group" aria-label="Preview animation">
                ${PREVIEW_ANIMATIONS.map(
                  (animation, index) => `
                    <button class="animation-button" type="button" data-animation="${animation}" aria-pressed="${index === 0}">
                      ${animation[0].toUpperCase()}${animation.slice(1)}
                    </button>
                  `,
                ).join("")}
              </div>
            </div>
          </section>
        ` : ""}
      </div>

      <section class="studio-preview" aria-label="Animated character preview">
        <div class="preview-heading">
          <div>
            <p class="studio-eyebrow">LIVE PREVIEW</p>
            <h1>Shape your legend</h1>
          </div>
          <span class="preview-status"><span aria-hidden="true"></span> READY</span>
        </div>
        <div class="preview-stage">
          <div class="stage-ring stage-ring-outer" aria-hidden="true"></div>
          <div class="stage-ring stage-ring-inner" aria-hidden="true"></div>
          <canvas class="studio-canvas" width="520" height="600" aria-label="Animated character"></canvas>
          <div class="coming-soon-card" data-coming-soon-card hidden>
            <span>LOCKED SLOT</span>
            <strong>Coming soon</strong>
            <p>This character will be available in a future update.</p>
          </div>
          <span class="stage-caption" data-stage-caption>WAYFARER</span>
        </div>
      </section>

      <aside class="studio-customizer" aria-label="Appearance customization">
        <div class="customizer-heading">
          <p class="studio-eyebrow customizer-eyebrow">
            <span>CUSTOMIZE</span>
            <span class="lock-badge" aria-label="Appearance customization locked">LOCKED</span>
          </p>
          <h2 id="customizer-title">Appearance</h2>
        </div>
        <p class="customizer-lock-note" id="customizer-lock-note">Appearance customization is locked.</p>
        <fieldset class="customizer-controls" disabled aria-labelledby="customizer-title" aria-describedby="customizer-lock-note">
          <legend class="studio-visually-hidden">Appearance options</legend>
          <nav class="category-list" aria-label="Customization categories">
            ${CUSTOMIZATION_CATEGORIES.map(
              (category, index) => `
                <button class="category-button" type="button" data-category="${category.id}" aria-pressed="${index === 0}">
                  <span>${category.name}</span>
                  <span class="category-count" data-count="${category.id}"></span>
                </button>
              `,
            ).join("")}
          </nav>
          <section class="item-panel" aria-live="polite">
            <h3 data-category-title></h3>
            <p class="category-description" data-category-description></p>
            <div class="item-list" data-item-list></div>
          </section>
          <div class="customizer-actions">
            <button class="studio-button" type="button" data-action="reset">Reset</button>
            <button class="studio-button" type="button" data-action="randomize">Randomize</button>
          </div>
        </fieldset>
        <div class="locked-slot-panel" data-locked-slot-panel hidden>
          <span aria-hidden="true">✦</span>
          <strong>Coming soon</strong>
          <p>This character slot is reserved for a future update.</p>
        </div>
        <p class="studio-message" id="character-select-error" role="status" aria-live="polite"></p>
      </aside>
    </main>
    <footer class="studio-footer">
      <button class="studio-button studio-button-primary" type="button" data-action="continue">${persistProfile ? "SAVE AND CONTINUE" : "CONTINUE"}</button>
    </footer>
  `;
  document.body.append(root);

  const canvas = root.querySelector(".studio-canvas");
  const nameInput = root.querySelector("#character-name");
  const message = root.querySelector("#character-select-error");
  const startButton = root.querySelector('[data-action="continue"]');
  const characterSwitcher = root.querySelector(".character-switcher");
  if (CHARACTER_SLOTS.length === 1) {
    characterSwitcher.classList.add("is-single-character");
    characterSwitcher.querySelectorAll("button").forEach((button) => {
      button.hidden = true;
    });
    root.querySelector("[data-slot-position]").hidden = true;
  }
  const renderer = new Renderer(canvas, 520, 600);
  const initialIndex = CHARACTER_SLOTS.findIndex(
    ({ id, locked }) => !locked && id === initialCharacterId,
  );
  let characterIndex =
    initialIndex >= 0
      ? initialIndex
      : CHARACTER_SLOTS.findIndex(({ locked }) => !locked);
  let customization = createDefaultCustomization();
  let selectedCategory = CUSTOMIZATION_CATEGORIES[0].id;
  let previewAnimation = "idle";
  let previewTime = 0;
  let lastFrameTime = 0;
  let spriteLoaded = false;
  let spriteRequest = 0;

  const previewPlayer = {
    x: 0,
    y: 0,
    width: 120,
    height: 390,
    facing: 1,
    animation: previewAnimation,
    animationTime: 0,
    damageTime: 0,
    customization,
  };

  function showMessage(text) {
    message.textContent = text;
  }

  function loadSelectedProfile() {
    const character = CHARACTER_SLOTS[characterIndex];
    const locked = Boolean(character.locked);
    root.classList.toggle("is-locked", locked);
    root.querySelector("[data-character-label]").textContent = character.label;
    root.querySelector("[data-slot-position]").textContent =
      `SLOT ${characterIndex + 1} OF ${CHARACTER_SLOTS.length}`;
    root.querySelector("[data-stage-caption]").textContent = locked
      ? "COMING SOON"
      : character.label.toUpperCase();
    root.querySelector(".studio-hint").textContent =
      "This name appears in your health display.";
    nameInput.disabled = locked;
    root.querySelector("[data-coming-soon-card]").hidden = !locked;
    root.querySelector("[data-locked-slot-panel]").hidden = !locked;
    canvas.hidden = locked;

    if (locked) {
      spriteRequest += 1;
      spriteLoaded = false;
      startButton.disabled = true;
      nameInput.value = "";
      for (const button of root.querySelectorAll("[data-animation]")) {
        button.disabled = true;
        button.setAttribute("aria-pressed", "false");
        button.title = "This character slot is coming soon.";
      }
      return;
    }

    const animations = PLAYER_ANIMATION_SHEETS.characters[character.id].animations;
    previewPlayer.characterId = character.id;
    for (const button of root.querySelectorAll("[data-animation]")) {
      button.disabled = !animations[button.dataset.animation];
      button.setAttribute("aria-pressed", String(button.dataset.animation === previewAnimation));
      button.title = button.disabled
        ? `${button.textContent.trim()} animation is unavailable for ${character.label}.`
        : "";
    }
    if (!animations[previewAnimation]) setAnimation("idle");
    const request = ++spriteRequest;
    spriteLoaded = false;
    startButton.disabled = true;
    renderer
      .loadPlayerSprite(character.spriteUrl, character.id)
      .then(() => {
        if (request !== spriteRequest) return;
        spriteLoaded = true;
        startButton.disabled = false;
      })
      .catch((error) => {
        if (request !== spriteRequest) return;
        console.error(error);
        showMessage(`${character.label}'s artwork could not be loaded.`);
        startButton.disabled = true;
      });
    try {
      const profile = loadCharacterProfile(localStorage, character.id);
      nameInput.value = profile.name;
      customization = profile.customization;
      previewPlayer.customization = customization;
      showMessage("");
    } catch (error) {
      nameInput.value = "";
      customization = createDefaultCustomization();
      previewPlayer.customization = customization;
      showMessage(error.message || "Saved appearance could not be loaded.");
    }

    updateCategory();
    if (!spriteLoaded) startButton.disabled = true;
  }

  function updateCategory() {
    const category = CUSTOMIZATION_CATEGORIES.find(({ id }) => id === selectedCategory);
    const items = getCustomizationItems(selectedCategory);
    root.querySelector("[data-category-title]").textContent = category.name;
    root.querySelector("[data-category-description]").textContent =
      selectedCategory === "outfit-colors"
        ? "Palette styles tint the full character because the sprite has no separate outfit layer."
        : "";
    root.querySelector("[data-item-list]").innerHTML = items.length
      ? items
          .map((item) => {
            const selected = customization.items[selectedCategory] === item.id;
            return `
              <button class="palette-option${selected ? " is-selected" : ""}" type="button" data-item="${item.id}" aria-pressed="${selected}">
                <span class="palette-swatch" style="--swatch: ${item.color.swatch}" aria-hidden="true"></span>
                <span class="palette-copy">
                  <span class="palette-name">${item.name}</span>
                  <span class="palette-unlock">${item.unlockRequirement}</span>
                </span>
                <span class="palette-price">${item.price === 0 ? "FREE" : item.price}</span>
              </button>
            `;
          })
          .join("")
      : `<p class="empty-category">No compatible assets are available for this category yet.</p>`;

    for (const button of root.querySelectorAll("[data-category]")) {
      button.setAttribute("aria-pressed", String(button.dataset.category === selectedCategory));
    }
    for (const itemCategory of CUSTOMIZATION_CATEGORIES) {
      const count = getCustomizationItems(itemCategory.id).length;
      root.querySelector(`[data-count="${itemCategory.id}"]`).textContent = count || "—";
    }
  }

  function setAnimation(animation) {
    if (!PLAYER_ANIMATION_SHEETS.characters[previewPlayer.characterId]?.animations[animation]) {
      return;
    }
    previewAnimation = animation;
    previewTime = 0;
    previewPlayer.animation = animation;
    for (const button of root.querySelectorAll("[data-animation]")) {
      button.setAttribute("aria-pressed", String(button.dataset.animation === animation));
    }
  }

  function updateCharacter(direction) {
    characterIndex = (characterIndex + direction + CHARACTER_SLOTS.length) % CHARACTER_SLOTS.length;
    loadSelectedProfile();
  }

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    const controlGroup = button.closest(".customizer-controls");
    if (controlGroup && controlGroup.disabled) return;

    if (button.dataset.action === "back") {
      renderer.destroy();
      onReturnToTitle();
    } else if (button.dataset.action === "previous") {
      updateCharacter(-1);
    } else if (button.dataset.action === "next") {
      updateCharacter(1);
    } else if (button.dataset.action === "reset") {
      customization = createDefaultCustomization();
      previewPlayer.customization = customization;
      updateCategory();
      showMessage("Default appearance restored.");
    } else if (button.dataset.action === "randomize") {
      customization = randomizeCustomization(customization);
      previewPlayer.customization = customization;
      updateCategory();
      showMessage("A new available palette was selected.");
    } else if (button.dataset.category) {
      selectedCategory = button.dataset.category;
      updateCategory();
    } else if (button.dataset.item) {
      customization.items[selectedCategory] = button.dataset.item;
      previewPlayer.customization = customization;
      updateCategory();
      showMessage("");
    } else if (button.dataset.animation) {
      setAnimation(button.dataset.animation);
    } else if (button.dataset.action === "continue") {
      const character = CHARACTER_SLOTS[characterIndex];
      if (character.locked) return;
      const name = nameInput.value.trim();
      if (!name) {
        showMessage("Enter a character name to continue.");
        nameInput.focus();
        return;
      }

      if (persistProfile) {
        try {
          saveCharacterProfile(localStorage, character.id, name, customization);
        } catch {
          showMessage("Character profile could not be saved. Check browser storage permissions.");
          return;
        }
      }

      renderer.destroy();
      onStartGame({
        characterId: character.id,
        name,
        customization,
      });
    }
  });

  function drawPreview(timestamp) {
    if (!root.isConnected) {
      renderer.destroy();
      return;
    }
    if (CHARACTER_SLOTS[characterIndex].locked) {
      lastFrameTime = timestamp;
      requestAnimationFrame(drawPreview);
      return;
    }

    const delta = lastFrameTime ? (timestamp - lastFrameTime) / 1000 : 0;
    lastFrameTime = timestamp;
    const animation = getPlayerAnimation(
      previewAnimation,
      previewPlayer.health,
      previewPlayer.characterId,
    );
    const duration = (animation.totalFrames || animation.frames.length) / animation.fps;
    previewTime = animation.loop
      ? (previewTime + delta) % duration
      : Math.min(previewTime + delta, duration);
    previewPlayer.animationTime = previewTime;
    previewPlayer.x = (renderer.logicalWidth - previewPlayer.width) / 2;
    previewPlayer.y = (renderer.logicalHeight - previewPlayer.height) / 2;
    previewPlayer.customization = customization;
    renderer.renderCharacterPreview(previewPlayer);
    requestAnimationFrame(drawPreview);
  }

  loadSelectedProfile();
  if (!nameInput.disabled) nameInput.focus();
  requestAnimationFrame(drawPreview);
  return root;
}

import { PLAYER_ANIMATION_SHEETS } from "../src/player-animation-sheets.js";
import { Renderer } from "../src/engine/Renderer.js";
import { keyboardKeyLabel, readSettings } from "../src/game-settings.js";
import "./tutorial.css";

const PREVIEW_ANIMATIONS = ["walk", "jump"];
const KEY_NAMES = new Map([
  [" ", "space"],
  ["arrowleft", "arrowleft"],
  ["arrowright", "arrowright"],
  ["arrowup", "arrowup"],
  ["arrowdown", "arrowdown"],
]);

function updateControlPreviews(root, bindings) {
  const previews = [
    ["movement", "Move", [bindings.moveLeft, bindings.moveRight]],
    ["jump", "Jump", [bindings.jump]],
    ["climb", "Climb", [bindings.climbUp, bindings.climbDown]],
    ["dash", "Dash", [bindings.dash]],
  ];

  for (const [action, label, groups] of previews) {
    const row = root.querySelector(`[data-control-preview="${action}"]`);
    row.replaceChildren();
    row.setAttribute(
      "aria-label",
      `${label}: ${groups.map((keys) => keys.map(keyboardKeyLabel).join(" or ")).join("; ")}`,
    );
    groups.forEach((keys, groupIndex) => {
      if (groupIndex > 0) {
        const divider = document.createElement("span");
        divider.className = "key-divider";
        divider.setAttribute("aria-hidden", "true");
        row.append(divider);
      }
      keys.forEach((key, keyIndex) => {
        if (keyIndex > 0) {
          const separator = document.createElement("span");
          separator.className = "key-or";
          separator.textContent = "or";
          row.append(separator);
        }
        const indicator = document.createElement("kbd");
        indicator.dataset.demoKey = KEY_NAMES.get(key) || key;
        indicator.textContent = keyboardKeyLabel(key);
        row.append(indicator);
      });
    });
  }
}

export function createTutorial({
  character,
  name,
  customization,
  onStartAdventure,
  onBackToCharacters,
  onReturnToTitle,
}) {
  const keyboardBindings = readSettings(localStorage).values.keyboardBindings;
  const root = document.createElement("div");
  root.id = "tutorial-screen";
  root.innerHTML = `
    <img class="tutorial-backdrop" src="/assets/backgrounds/main-menu-bg.jpg" alt="" aria-hidden="true">
    <div class="tutorial-shade" aria-hidden="true"></div>
    <div class="tutorial-atmosphere" aria-hidden="true">
      <span></span><span></span><span></span><span></span><span></span><span></span>
    </div>
    <a class="tutorial-skip-link" href="#tutorial-main">Skip to tutorial content</a>
    <div class="tutorial-shell">
      <header class="tutorial-header">
        <a class="tutorial-brand" href="./" aria-label="Player Zero title screen">
          <img src="/assets/logos/logo.png" alt="">
          <span>FIELD JOURNAL <i aria-hidden="true">/</i> MATAHA</span>
        </a>
        <nav class="tutorial-header-actions" aria-label="Tutorial navigation">
          <button type="button" class="journal-button" data-action="back">Change character</button>
          <button type="button" class="journal-button journal-button-primary" data-action="skip">Skip tutorial</button>
        </nav>
      </header>

      <main id="tutorial-main" class="tutorial-main">
        <section class="tutorial-intro" aria-labelledby="tutorial-title">
          <p class="tutorial-eyebrow">YOUR FIRST STEPS INTO THE UNKNOWN</p>
          <h1 id="tutorial-title">THE EXPLORER'S FIELD GUIDE</h1>
          <p class="tutorial-lede">
            Learn the ways of the desert, then set out into Mataha. Your journey
            begins with a few simple steps.
          </p>
          <p class="tutorial-welcome" data-welcome></p>
        </section>

        <section class="journal-section" aria-labelledby="controls-title">
          <div class="section-heading">
            <p class="tutorial-eyebrow">01 <span aria-hidden="true">/</span> THE BASICS</p>
            <h2 id="controls-title">Find your footing</h2>
          </div>
          <div class="controls-grid">
            <article class="journal-card control-card">
              <span class="card-sigil" aria-hidden="true">↔</span>
              <h3>Move</h3>
              <p>Walk the ruins and find your path.</p>
              <div class="key-row" data-control-preview="movement"></div>
            </article>
            <article class="journal-card control-card">
              <span class="card-sigil" aria-hidden="true">↑</span>
              <h3>Jump</h3>
              <p>Leap over gaps and hazards.</p>
              <div class="key-row" data-control-preview="jump"></div>
            </article>
            <article class="journal-card control-card">
              <span class="card-sigil" aria-hidden="true">⌁</span>
              <h3>Climb</h3>
              <p>Use a ladder to climb up or down.</p>
              <div class="key-row" data-control-preview="climb"></div>
            </article>
            <article class="journal-card control-card">
              <span class="card-sigil" aria-hidden="true">»</span>
              <h3>Dash</h3>
              <p>Burst forward to cover ground quickly.</p>
              <div class="key-row" data-control-preview="dash"></div>
            </article>
          </div>
          <p class="tutorial-note">
            <strong>Pause Menu:</strong>
            Press <kbd>Esc</kbd> during gameplay to pause, return to the lobby, or quit to the title screen.
          </p>
        </section>

        <section class="journal-section" aria-labelledby="discoveries-title">
          <div class="section-heading">
            <p class="tutorial-eyebrow">02 <span aria-hidden="true">/</span> WHAT LIES AHEAD</p>
            <h2 id="discoveries-title">A world of discoveries</h2>
          </div>
          <div class="mechanics-grid">
            <article class="journal-card mechanic-card">
              <span class="mechanic-mark" aria-hidden="true">01</span>
              <div>
                <h3>Rooms are scenes</h3>
                <p>Each room has its own scene entry and map. Doors can transition directly to another room scene.</p>
              </div>
            </article>
            <article class="journal-card mechanic-card">
              <span class="mechanic-mark" aria-hidden="true">07</span>
              <div>
                <h3>Seven worlds</h3>
                <p>World folders keep their room maps and world-specific assets together.</p>
              </div>
            </article>
            <article class="journal-card mechanic-card">
              <span class="mechanic-mark hazard-mark" aria-hidden="true">!</span>
              <div>
                <h3>Shifting sand</h3>
                <p>World-specific hazards and gameplay assets will be added to each world's assets folder.</p>
              </div>
            </article>
            <article class="journal-card mechanic-card">
              <span class="mechanic-mark entry-mark" aria-hidden="true">E</span>
              <div>
                <h3>Scene transitions</h3>
                <p>Use a marked door to move between room scenes. Each room has its own player spawn setup.</p>
              </div>
            </article>
          </div>
        </section>

        <section class="journal-section learning-section" aria-labelledby="practice-title">
          <div class="section-heading">
            <p class="tutorial-eyebrow">03 <span aria-hidden="true">/</span> A MOMENT TO PRACTICE</p>
            <h2 id="practice-title">Try the motions</h2>
          </div>
          <div class="practice-grid">
            <div class="journal-card preview-card">
              <div class="preview-copy">
                <h3>Your adventurer</h3>
                <p>Choose a motion to see your selected character in action.</p>
                <div class="preview-actions" role="group" aria-label="Character animation preview">
                  <button type="button" class="journal-button" data-animation="walk" aria-pressed="true">Walk</button>
                  <button type="button" class="journal-button" data-animation="jump" aria-pressed="false">Jump</button>
                </div>
                <p class="preview-status" data-preview-status role="status" aria-live="polite">Loading character preview…</p>
              </div>
              <canvas class="tutorial-preview-canvas" width="520" height="600" aria-label="Animated character preview"></canvas>
            </div>
            <div class="journal-card demo-card">
              <h3>Read the signs</h3>
              <p>These demonstrations show what the game does; they don't change your run.</p>
              <div class="demo-actions">
                <button type="button" class="journal-button" data-demo="hazard">Preview hazard</button>
                <button type="button" class="journal-button" data-demo="collectible">Preview pickup</button>
              </div>
              <div class="demo-stage" data-demo-stage data-state="idle" aria-hidden="true">
                <span class="demo-hazard-icon">!</span>
                <span class="demo-key-icon" aria-hidden="true">✦</span>
              </div>
              <p class="demo-status" data-demo-status role="status" aria-live="polite">Choose a demonstration.</p>
            </div>
          </div>
        </section>

        <section class="tutorial-finish" aria-labelledby="adventure-title">
          <p class="tutorial-eyebrow">YOUR JOURNEY IS READY</p>
          <h2 id="adventure-title">Your story starts now.</h2>
          <p>Enter the Hall of Seven to choose a world and begin your journey.</p>
          <button type="button" class="journal-button journal-button-primary start-button" data-action="start">
            START ADVENTURE
          </button>
          <div class="finish-links">
            <button type="button" class="text-button" data-action="back">Back to characters</button>
            <button type="button" class="text-button" data-action="title">Back to title</button>
          </div>
        </section>
      </main>
      <footer class="tutorial-footer">
        <span>PLAYER ZERO <i aria-hidden="true">/</i> FIELD JOURNAL</span>
        <button type="button" class="journal-button journal-button-primary" data-action="skip">Skip tutorial</button>
      </footer>
    </div>
  `;
  updateControlPreviews(root, keyboardBindings);
  document.body.append(root);

  root.querySelector("[data-welcome]").textContent = `Welcome, ${name}. Your journey begins here.`;

  const canvas = root.querySelector(".tutorial-preview-canvas");
  const previewStatus = root.querySelector("[data-preview-status]");
  const previewRenderer = new Renderer(canvas, 520, 600);
  const previewPlayer = {
    x: 0,
    y: 0,
    width: 120,
    height: 390,
    facing: 1,
    animation: "walk",
    animationTime: 0,
    damageTime: 0,
    health: 3,
    characterId: character.id,
    customization,
  };
  let previewAnimation = "walk";
  let previewTime = 0;
  let lastFrameTime = 0;
  let spriteLoaded = false;
  let previewStopped = false;

  previewRenderer
    .loadPlayerSprite(character.spriteUrl, character.id)
    .then(() => {
      spriteLoaded = true;
      previewStatus.textContent = "";
    })
    .catch((error) => {
      console.error(error);
      previewStatus.textContent = "Character artwork could not be loaded.";
    });

  function setPreviewAnimation(animation) {
    previewAnimation = animation;
    previewTime = 0;
    previewPlayer.animation = animation;
    for (const button of root.querySelectorAll("[data-animation]")) {
      button.setAttribute("aria-pressed", String(button.dataset.animation === animation));
    }
    previewStatus.textContent = `${animation[0].toUpperCase()}${animation.slice(1)} preview`;
  }

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;

    if (button.dataset.action === "start" || button.dataset.action === "skip") {
      stopPreview();
      onStartAdventure();
    } else if (button.dataset.action === "back") {
      stopPreview();
      onBackToCharacters();
    } else if (button.dataset.action === "title") {
      stopPreview();
      onReturnToTitle();
    } else if (button.dataset.animation) {
      setPreviewAnimation(button.dataset.animation);
    } else if (button.dataset.demo) {
      const stage = root.querySelector("[data-demo-stage]");
      const status = root.querySelector("[data-demo-status]");
      stage.dataset.state = button.dataset.demo;
      status.textContent =
        button.dataset.demo === "hazard"
          ? "Hazard contact → health lost → return to the level start."
          : "Contact with the Golden Key collects it and records the discovery.";
    }
  });

  function handleKey(event, pressed) {
    const rawKey = event.key.toLowerCase();
    const key = KEY_NAMES.get(rawKey) || rawKey;
    for (const indicator of root.querySelectorAll("[data-demo-key]")) {
      if (indicator.dataset.demoKey === key) {
        indicator.classList.toggle("is-pressed", pressed);
      }
    }
  }

  const onKeyDown = (event) => handleKey(event, true);
  const onKeyUp = (event) => handleKey(event, false);
  const clearKeys = () => {
    for (const indicator of root.querySelectorAll("[data-demo-key]")) {
      indicator.classList.remove("is-pressed");
    }
  };
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", clearKeys);

  function stopPreview() {
    if (previewStopped) return;
    previewStopped = true;
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
    window.removeEventListener("blur", clearKeys);
    previewRenderer.destroy();
  }

  function drawPreview(timestamp) {
    if (previewStopped || !root.isConnected) {
      stopPreview();
      return;
    }
    if (!spriteLoaded) {
      requestAnimationFrame(drawPreview);
      return;
    }

    const delta = lastFrameTime ? (timestamp - lastFrameTime) / 1000 : 0;
    lastFrameTime = timestamp;
    const animation =
      PLAYER_ANIMATION_SHEETS.characters[character.id].animations[previewAnimation];
    const duration = (animation.totalFrames || animation.frames.length) / animation.fps;
    previewTime = animation.loop
      ? (previewTime + delta) % duration
      : Math.min(previewTime + delta, duration);
    if (!animation.loop && previewTime >= duration) {
      setPreviewAnimation("walk");
    }
    previewPlayer.animationTime = previewTime;
    previewPlayer.x = (previewRenderer.logicalWidth - previewPlayer.width) / 2;
    previewPlayer.y = (previewRenderer.logicalHeight - previewPlayer.height) / 2;
    previewRenderer.renderCharacterPreview(previewPlayer);
    requestAnimationFrame(drawPreview);
  }

  requestAnimationFrame(drawPreview);
  return root;
}

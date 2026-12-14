export const TUTORIAL_CUTSCENE_LINES = Object.freeze([
  Object.freeze({
    speaker: "Niro",
    text: "Where am I? Who's there?",
    voice: "tutorialNiro01",
  }),
  Object.freeze({
    speaker: "???",
    text: "Somewhere between worlds.",
    voice: "tutorialUnknown01",
  }),
  Object.freeze({
    speaker: "Niro",
    text: "I can't see you.",
    voice: "tutorialNiro02",
  }),
  Object.freeze({
    speaker: "???",
    text: "Then follow the light.",
    voice: "tutorialUnknown02",
  }),
]);

export const MATAHA_INTRO_LINES = Object.freeze([
  Object.freeze({
    speaker: "Niro",
    text: "Mataha... an ancient world buried beneath the sand.",
    voice: "matahaIntroNiro01",
  }),
  Object.freeze({
    speaker: "???",
    text: "Seven worlds. Seven secrets. Find the way home.",
    voice: "matahaIntroUnknown01",
  }),
  Object.freeze({
    speaker: "Niro",
    text: "Then I'll uncover every secret.",
    voice: "matahaIntroNiro02",
  }),
]);

const CUTSCENE_FADE_DURATION_MS = 480;
const CUTSCENE_SKIP_HOLD_SECONDS = 0.7;
const AMBIENT_SPOTLIGHT_VISIBLE_SECONDS = 5;
const AMBIENT_SPOTLIGHT_FADE_SECONDS = 1;
const DIALOGUE_CHARACTERS_PER_SECOND = 34;

function punctuationPause(character) {
  if (".!?…".includes(character)) return 0.28;
  if (",:;".includes(character)) return 0.14;
  return 0;
}

function wait(duration) {
  return new Promise((resolve) => window.setTimeout(resolve, duration));
}

export class TutorialCutscene {
  constructor(
    host,
    fadeElement,
    { onComplete, onTypeCharacter, onVoiceLine, onExitInteract },
  ) {
    if (!fadeElement) {
      throw new Error("Tutorial cutscenes require the #screen-fade element.");
    }

    this.fadeElement = fadeElement;
    this.onComplete = onComplete;
    this.onTypeCharacter = onTypeCharacter;
    this.onVoiceLine = onVoiceLine;
    this.onExitInteract = onExitInteract;
    this.isTransitioning = false;
    this.active = false;
    this.escorting = false;
    this.ambientSpotlight = false;
    this.ambientSpotlightTime = 0;
    this.ambientSpotlightFading = false;
    this.exitReady = false;
    this.phase = "opening";
    this.lines = TUTORIAL_CUTSCENE_LINES;
    this.lineIndex = 0;
    this.characterIndex = 0;
    this.typeTimer = 0;
    this.inputGuard = 0;
    this.skipHeld = false;
    this.skipStartedAt = null;
    this.skipHoldTime = 0;
    this.overlay = document.createElement("section");
    this.overlay.className = "tutorial-cutscene";
    this.overlay.hidden = true;
    this.overlay.setAttribute("role", "dialog");
    this.overlay.setAttribute("aria-modal", "true");
    this.overlay.setAttribute("aria-hidden", "true");
    this.overlay.setAttribute(
      "aria-labelledby",
      "tutorial-cutscene-speaker",
    );
    this.overlay.innerHTML = `
      <div class="tutorial-cutscene__dialogue">
        <h2 class="tutorial-cutscene__speaker" id="tutorial-cutscene-speaker"></h2>
        <p class="tutorial-cutscene__text" aria-hidden="true"></p>
        <p class="tutorial-cutscene__announcement" role="status" aria-live="polite"></p>
        <div class="tutorial-cutscene__controls">
          <button class="tutorial-cutscene__continue" type="button">Reveal</button>
        </div>
        <div class="tutorial-cutscene__skip">
          <span class="tutorial-cutscene__skip-label">Hold Esc to skip</span>
          <span class="tutorial-cutscene__skip-track" aria-hidden="true">
            <span class="tutorial-cutscene__skip-fill"></span>
          </span>
        </div>
      </div>
    `;
    host.append(this.overlay);
    this.dialogue = this.overlay.querySelector(".tutorial-cutscene__dialogue");
    this.speaker = this.overlay.querySelector(".tutorial-cutscene__speaker");
    this.text = this.overlay.querySelector(".tutorial-cutscene__text");
    this.announcement = this.overlay.querySelector(
      ".tutorial-cutscene__announcement",
    );
    this.continueButton = this.overlay.querySelector(
      ".tutorial-cutscene__continue",
    );
    this.skipLabel = this.overlay.querySelector(
      ".tutorial-cutscene__skip-label",
    );
    this.skipFill = this.overlay.querySelector(".tutorial-cutscene__skip-fill");
    this.continueButton.addEventListener("click", () => this.advance());
  }

  get isBlocking() {
    return this.active || this.isTransitioning || this.escorting;
  }

  async start(player, camera, renderer) {
    if (this.isBlocking) return false;

    this.isTransitioning = true;
    this.phase = "opening";
    this.lines = TUTORIAL_CUTSCENE_LINES;
    this.escorting = false;
    this.ambientSpotlight = false;
    this.exitReady = false;
    this.dialogue.hidden = false;
    this.overlay.classList.remove("is-ambient", "is-escorting");
    this.overlay.setAttribute("aria-modal", "true");
    this.overlay.setAttribute("aria-labelledby", "tutorial-cutscene-speaker");
    this.lineIndex = 0;
    this.fadeElement.style.removeProperty("opacity");
    this.fadeElement.classList.add("is-covering");
    await wait(this.fadeDuration());

    this.overlay.hidden = false;
    this.overlay.setAttribute("aria-hidden", "false");
    this.active = true;
    this.showLine(this.lineIndex);
    this.updateLightPosition(player, camera, renderer);
    this.fadeElement.style.opacity = "0";
    await wait(this.fadeDuration());
    this.fadeElement.classList.remove("is-covering");
    this.fadeElement.style.removeProperty("opacity");
    this.isTransitioning = false;
    this.continueButton.focus();
    return true;
  }

  fadeDuration() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? 1
      : CUTSCENE_FADE_DURATION_MS;
  }

  handleKeyDown(event) {
    if (this.escorting) {
      if (event.key.toLowerCase() === "e" && this.exitReady) {
        event.preventDefault();
        this.onExitInteract?.();
      }
      return true;
    }
    if (!this.active || event.repeat) return false;

    const key = event.key.toLowerCase();
    if (key === "escape") {
      this.skipHeld = true;
      this.skipStartedAt = performance.now();
      this.skipHoldTime = 0;
      this.skipLabel.textContent = "Keep holding Esc to skip";
      return true;
    }
    if (key === "tab") {
      event.preventDefault();
      this.continueButton.focus();
      return true;
    }
    if (key === "enter" || key === " ") {
      if (this.inputGuard <= 0) this.advance();
      return true;
    }
    return true;
  }

  handleKeyUp(event) {
    if (event.key.toLowerCase() !== "escape" || !this.skipHeld) return false;
    this.skipHeld = false;
    this.skipStartedAt = null;
    this.skipHoldTime = 0;
    this.skipLabel.textContent = "Hold Esc to skip";
    this.skipFill.style.transform = "scaleX(0)";
    return true;
  }

  update(deltaTime, player, camera, renderer) {
    if (!this.active && !this.escorting && !this.ambientSpotlight) return;
    this.updateLightPosition(player, camera, renderer);
    if (this.ambientSpotlight) {
      this.ambientSpotlightTime += deltaTime;
      if (
        !this.ambientSpotlightFading &&
        this.ambientSpotlightTime >= AMBIENT_SPOTLIGHT_VISIBLE_SECONDS
      ) {
        this.ambientSpotlightFading = true;
        this.overlay.classList.add("is-fading");
      }
      if (
        this.ambientSpotlightFading &&
        this.ambientSpotlightTime >=
          AMBIENT_SPOTLIGHT_VISIBLE_SECONDS + AMBIENT_SPOTLIGHT_FADE_SECONDS
      ) {
        this.setAmbientSpotlight(false);
      }
    }
    if (!this.active) return;

    this.inputGuard = Math.max(0, this.inputGuard - deltaTime);
    if (this.skipHeld && this.skipStartedAt !== null) {
      this.skipHoldTime = (performance.now() - this.skipStartedAt) / 1000;
      const progress = Math.min(
        1,
        this.skipHoldTime / CUTSCENE_SKIP_HOLD_SECONDS,
      );
      this.skipFill.style.transform = `scaleX(${progress})`;
      if (progress === 1) {
        void this.finish();
        return;
      }
    }
    if (!this.typing) return;

    this.typeTimer -= deltaTime;
    while (this.typing && this.typeTimer <= 0) {
      if (this.characterIndex >= this.currentLine.text.length) {
        this.completeLine();
        break;
      }

      const character = this.currentLine.text[this.characterIndex];
      this.characterIndex += 1;
      this.text.textContent += character;
      if (
        character.trim() &&
        this.characterIndex % 3 === 0 &&
        this.onTypeCharacter
      ) {
        this.onTypeCharacter();
      }
      this.typeTimer += character.trim()
        ? 1 / DIALOGUE_CHARACTERS_PER_SECOND + punctuationPause(character)
        : 0;
    }
  }

  setAmbientSpotlight(enabled) {
    this.ambientSpotlight = Boolean(enabled);
    if (this.ambientSpotlight) {
      this.ambientSpotlightTime = 0;
      this.ambientSpotlightFading = false;
      this.escorting = false;
      this.dialogue.hidden = true;
      this.overlay.hidden = false;
      this.overlay.classList.remove("is-escorting", "is-fading");
      this.overlay.classList.add("is-ambient");
      this.overlay.setAttribute("aria-hidden", "true");
      this.overlay.setAttribute("aria-modal", "false");
      this.overlay.removeAttribute("aria-labelledby");
      this.overlay.removeAttribute("aria-label");
      return;
    }

    this.ambientSpotlightTime = 0;
    this.ambientSpotlightFading = false;
    this.overlay.classList.remove("is-ambient");
    this.overlay.classList.remove("is-fading");
    if (!this.active && !this.escorting) this.overlay.hidden = true;
  }

  updateLightPosition(player, camera, renderer) {
    const bounds = renderer.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;

    const worldX = (player.renderX ?? player.x) + player.width / 2;
    const worldY = (player.renderY ?? player.y) + player.height * 0.48;
    const screenX = (worldX - camera.x) * camera.zoom;
    const screenY = (worldY - camera.y) * camera.zoom;
    const x =
      bounds.left + (screenX * bounds.width) / renderer.logicalWidth;
    const y =
      bounds.top + (screenY * bounds.height) / renderer.logicalHeight;
    this.overlay.style.setProperty("--light-x", `${x}px`);
    this.overlay.style.setProperty("--light-y", `${y}px`);
  }

  showLine(index) {
    this.lineIndex = index;
    this.currentLine = this.lines[index];
    this.characterIndex = 0;
    this.typeTimer = 0;
    this.inputGuard = 0.15;
    this.typing = true;
    this.skipHeld = false;
    this.skipStartedAt = null;
    this.skipHoldTime = 0;
    this.skipLabel.textContent = "Hold Esc to skip";
    this.skipFill.style.transform = "scaleX(0)";
    this.speaker.textContent = this.currentLine.speaker;
    this.text.textContent = "";
    this.announcement.textContent = "";
    this.onVoiceLine?.(this.currentLine.voice);
    this.continueButton.textContent = "Reveal";
  }

  completeLine() {
    this.typing = false;
    this.text.textContent = this.currentLine.text;
    this.announcement.textContent =
      `${this.currentLine.speaker}: ${this.currentLine.text}`;
    this.continueButton.textContent =
      this.lineIndex === this.lines.length - 1
        ? "Finish"
        : "Continue";
  }

  advance() {
    if (!this.active) return;
    if (this.typing) {
      this.completeLine();
      return;
    }
    if (this.lineIndex + 1 < this.lines.length) {
      this.showLine(this.lineIndex + 1);
      return;
    }
    if (this.phase === "opening") {
      this.enterEscort();
      return;
    }
    void this.finish();
  }

  enterEscort() {
    if (!this.active || this.phase !== "opening") return;

    this.active = false;
    this.escorting = true;
    this.ambientSpotlight = false;
    this.exitReady = false;
    this.onVoiceLine?.(null);
    this.dialogue.hidden = true;
    this.overlay.classList.add("is-escorting");
    this.overlay.classList.remove("is-ambient");
    this.overlay.setAttribute("aria-hidden", "true");
    this.overlay.setAttribute("aria-modal", "false");
    this.overlay.setAttribute("aria-label", "Follow the light to the exit");
    this.onComplete({ phase: "escort" });
  }

  setExitReady(ready) {
    this.exitReady = Boolean(ready);
  }

  startMatahaIntro(
    player,
    camera,
    renderer,
    lines = MATAHA_INTRO_LINES,
  ) {
    if (!this.escorting || !this.exitReady) return false;

    this.escorting = false;
    this.active = true;
    this.exitReady = false;
    this.phase = "mataha";
    this.ambientSpotlight = false;
    this.lines = lines;
    this.dialogue.hidden = false;
    this.overlay.classList.remove("is-escorting");
    this.overlay.setAttribute("aria-hidden", "false");
    this.overlay.setAttribute("aria-modal", "true");
    this.overlay.setAttribute("aria-labelledby", "tutorial-cutscene-speaker");
    this.overlay.removeAttribute("aria-label");
    this.showLine(0);
    this.updateLightPosition(player, camera, renderer);
    this.continueButton.focus();
    return true;
  }

  async finish() {
    if (!this.active || this.isTransitioning) return;
    if (this.phase === "opening") {
      this.enterEscort();
      return;
    }

    this.active = false;
    this.isTransitioning = true;
    this.skipHeld = false;
    this.skipStartedAt = null;
    this.onVoiceLine?.(null);
    this.fadeElement.style.removeProperty("opacity");
    this.fadeElement.classList.add("is-covering");
    await wait(this.fadeDuration());
    this.overlay.hidden = true;
    this.overlay.setAttribute("aria-hidden", "true");
    this.fadeElement.style.opacity = "0";
    await wait(this.fadeDuration());
    this.fadeElement.classList.remove("is-covering");
    this.fadeElement.style.removeProperty("opacity");
    this.isTransitioning = false;
    this.onComplete({ phase: "complete" });
  }
}

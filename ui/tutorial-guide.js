import { keyboardKeyLabel } from "../src/game-settings.js";

export const TUTORIAL_STEPS = Object.freeze([
  {
    title: "Move Right",
    key: "arrowright",
    shift: false,
    description: "Walk right through the room.",
  },
  {
    title: "Move Left",
    key: "arrowleft",
    shift: false,
    description: "Walk back to the left.",
  },
  {
    title: "Look Up",
    key: "arrowup",
    shift: false,
    description: "Hold to look higher through the room.",
  },
  {
    title: "Look Down",
    key: "arrowdown",
    shift: false,
    description: "Hold to look lower through the room.",
  },
  {
    title: "Attack",
    key: "x",
    shift: false,
    description: "Swing your weapon.",
  },
  {
    title: "Dash",
    key: "c",
    shift: false,
    description: "Burst forward.",
  },
  {
    title: "Run Right",
    key: "arrowright",
    shift: true,
    description: "Hold Shift while moving right.",
  },
  {
    title: "Run Left",
    key: "arrowleft",
    shift: true,
    description: "Hold Shift while moving left.",
  },
  {
    title: "Jump",
    key: "w",
    shift: false,
    description: "Jump. Hold W for a higher jump.",
  },
].map((step) => Object.freeze(step)));

export function matchesTutorialStep(event, step) {
  return (
    !event.repeat &&
    event.key.toLowerCase() === step.key &&
    event.shiftKey === step.shift
  );
}

export class TutorialGuide {
  constructor(host, onSkip) {
    this.stepIndex = 0;
    this.pendingKey = null;
    this.onSkip = onSkip;
    this.panel = document.createElement("aside");
    this.panel.className = "tutorial-guide";
    this.panel.hidden = true;
    this.panel.setAttribute("aria-label", "Movement tutorial");
    this.panel.setAttribute("aria-live", "polite");
    this.panel.innerHTML = `
      <p class="tutorial-guide__eyebrow">MATAHA TRAINING</p>
      <h2 class="tutorial-guide__title"></h2>
      <div class="tutorial-guide__keys"></div>
      <p class="tutorial-guide__description"></p>
      <p class="tutorial-guide__progress"></p>
    `;
    host.append(this.panel);
    this.skipButton = document.createElement("button");
    this.skipButton.className = "tutorial-guide-skip";
    this.skipButton.type = "button";
    this.skipButton.textContent = "Skip to Cutscene";
    this.skipButton.hidden = true;
    this.skipButton.addEventListener("click", () => this.onSkip());
    host.append(this.skipButton);
    this.title = this.panel.querySelector(".tutorial-guide__title");
    this.keys = this.panel.querySelector(".tutorial-guide__keys");
    this.description = this.panel.querySelector(".tutorial-guide__description");
    this.progress = this.panel.querySelector(".tutorial-guide__progress");
  }

  show() {
    this.stepIndex = 0;
    this.pendingKey = null;
    this.skipButton.hidden = false;
    this.panel.hidden = false;
    this.render();
  }

  hide() {
    this.cancelPending();
    this.panel.hidden = true;
    this.skipButton.hidden = true;
  }

  handleKeyDown(event) {
    const step = TUTORIAL_STEPS[this.stepIndex];
    if (
      this.panel.hidden ||
      !step ||
      this.pendingKey ||
      !matchesTutorialStep(event, step)
    ) {
      return false;
    }

    this.pendingKey = step.key;
    return true;
  }

  handleKeyUp(event) {
    if (this.pendingKey !== event.key.toLowerCase()) return false;

    this.pendingKey = null;
    this.stepIndex += 1;
    this.render();
    return true;
  }

  cancelPending() {
    this.pendingKey = null;
  }

  render() {
    const step = TUTORIAL_STEPS[this.stepIndex];
    if (!step) {
      this.panel.hidden = true;
      return;
    }

    this.panel.hidden = false;
    this.title.textContent = step.title;
    this.keys.hidden = false;
    this.keys.replaceChildren();
    if (step.shift) {
      this.appendKey("shift");
      const plus = document.createElement("span");
      plus.className = "tutorial-guide__plus";
      plus.textContent = "+";
      plus.setAttribute("aria-hidden", "true");
      this.keys.append(plus);
    }
    this.appendKey(step.key);
    this.description.textContent = step.description;
    this.progress.textContent = `${this.stepIndex + 1} / ${TUTORIAL_STEPS.length} moves`;
  }

  appendKey(key) {
    const element = document.createElement("kbd");
    element.textContent = keyboardKeyLabel(key);
    this.keys.append(element);
  }
}

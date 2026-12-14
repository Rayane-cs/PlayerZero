import {
  createMatahaSecretTaskProgress,
  MATAHA_SECRET_TASKS,
} from "../src/engine/world-task-progress.js";
import "./world-task-screen.css";

export class WorldTaskScreen {
  constructor(host) {
    this.mode = null;
    this.dialog = document.createElement("dialog");
    this.dialog.className = "pause-menu world-task-screen";
    this.dialog.tabIndex = -1;
    this.dialog.addEventListener("cancel", (event) => event.preventDefault());
    host.append(this.dialog);
  }

  get isOpen() {
    return this.dialog.open;
  }

  showTask(progress = createMatahaSecretTaskProgress()) {
    this.mode = "task";
    const cards = MATAHA_SECRET_TASKS.map(
      ({ key, label, icon, required }) => `
        <li class="world-task-card">
          <div class="world-task-icon">
            <img src="${icon}" alt="${label}" />
          </div>
          <span class="world-task-count">${progress[key]}/${required}</span>
          <span class="world-task-label">${label}</span>
        </li>
      `,
    ).join("");
    this.dialog.setAttribute("aria-label", "Mataha secret task");
    this.dialog.innerHTML = `
      <section class="pause-menu-panel world-task-panel" aria-labelledby="world-task-title">
        <h1 id="world-task-title">TASK</h1>
        <p class="world-task-kicker">KILL</p>
        <p class="world-task-world">WORLD 01 · MATAHA</p>
        <ul class="world-task-cards" aria-label="Enemy defeat progress">${cards}</ul>
        <p class="world-task-hint">Press [T] to close</p>
      </section>
    `;
    this.open();
  }

  showWorldClear() {
    this.mode = "world-clear";
    this.dialog.setAttribute("aria-label", "World 1 cleared");
    this.dialog.innerHTML = `
      <section class="pause-menu-panel world-task-panel world-clear-panel" aria-labelledby="world-clear-title">
        <h1 id="world-clear-title">CONGRATULATIONS</h1>
        <p class="world-task-kicker">WORLD 01 · MATAHA CLEARED</p>
        <p class="world-clear-message">You uncovered this world's secret.</p>
        <div class="world-clear-icon">
          <img src="/assets/worlds/world-1/assets/icons/pyramid_icon.png" alt="The secret of Mataha: a pyramid" />
        </div>
        <p class="world-task-hint">Press [E] to continue</p>
      </section>
    `;
    this.open();
  }

  open() {
    if (!this.isOpen) this.dialog.showModal();
    this.dialog.focus();
  }

  close() {
    if (this.isOpen) this.dialog.close();
    this.mode = null;
  }
}

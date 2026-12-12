import "./pause-menu.css";

export class PauseMenu {
  constructor(host, { onResume, onGoToLobby, onQuitToMenu }) {
    this.onResume = onResume;
    this.onGoToLobby = onGoToLobby;
    this.onQuitToMenu = onQuitToMenu;
    this.selectedIndex = 0;
    this.dialog = document.createElement("dialog");
    this.dialog.className = "pause-menu";
    this.dialog.setAttribute("aria-label", "Paused");
    this.dialog.innerHTML = `
      <div class="pause-menu-panel">
        <nav class="pause-menu-actions" aria-label="Pause menu">
          <button type="button" data-pause-action="continue"><span class="pause-menu-option-flourish pause-menu-option-flourish-left" aria-hidden="true">❧</span>Continue<span class="pause-menu-option-flourish pause-menu-option-flourish-right" aria-hidden="true">❧</span></button>
          <button type="button" data-pause-action="lobby"><span class="pause-menu-option-flourish pause-menu-option-flourish-left" aria-hidden="true">❧</span>Return to Lobby<span class="pause-menu-option-flourish pause-menu-option-flourish-right" aria-hidden="true">❧</span></button>
          <button type="button" data-pause-action="quit"><span class="pause-menu-option-flourish pause-menu-option-flourish-left" aria-hidden="true">❧</span>Quit to Menu<span class="pause-menu-option-flourish pause-menu-option-flourish-right" aria-hidden="true">❧</span></button>
        </nav>
      </div>
    `;
    host.append(this.dialog);
    this.buttons = [...this.dialog.querySelectorAll("[data-pause-action]")];
    this.lobbyButton = this.dialog.querySelector('[data-pause-action="lobby"]');

    this.buttons.forEach((button, index) => {
      button.addEventListener("focus", () => {
        this.selectedIndex = index;
      });
      button.addEventListener("click", () => this.activate(index));
    });
    this.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.onResume();
    });
  }

  get isOpen() {
    return this.dialog.open;
  }

  open({ allowLobby = true } = {}) {
    if (this.isOpen) return;
    if (this.lobbyButton) this.lobbyButton.hidden = !allowLobby;
    this.selectedIndex = 0;
    this.dialog.showModal();
    this.focusSelected();
  }

  close() {
    if (this.isOpen) this.dialog.close();
  }

  focusSelected() {
    const button = this.buttons[this.selectedIndex];
    if (!button || button.hidden) this.selectedIndex = this.buttons.findIndex(({ hidden }) => !hidden);
    this.buttons[this.selectedIndex]?.focus();
  }

  handleKeyDown(event) {
    if (!this.isOpen) return false;

    const key = event.key.toLowerCase();
    if (key === "escape" && !event.repeat) {
      event.preventDefault();
      this.onResume();
      return true;
    }

    if (key === "arrowup" || key === "arrowdown") {
      event.preventDefault();
      const direction = key === "arrowdown" ? 1 : -1;
      const visibleButtons = this.buttons
        .map((button, index) => ({ button, index }))
        .filter(({ button }) => !button.hidden);
      const selectedIndex = visibleButtons.findIndex(
        ({ index }) => index === this.selectedIndex,
      );
      const nextIndex =
        (selectedIndex + direction + visibleButtons.length) % visibleButtons.length;
      this.selectedIndex = visibleButtons[nextIndex].index;
      this.focusSelected();
      return true;
    }

    if (key === "enter" && !event.repeat) {
      event.preventDefault();
      this.activate(this.selectedIndex);
      return true;
    }

    return false;
  }

  activate(index) {
    const action = this.buttons[index]?.dataset.pauseAction;
    if (action === "continue") this.onResume();
    else if (action === "lobby") this.onGoToLobby();
    else if (action === "quit") this.onQuitToMenu();
  }
}

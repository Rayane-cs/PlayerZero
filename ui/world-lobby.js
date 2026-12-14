import {
  createShuffledPuzzleOrder,
  getWorldCardState,
  isPuzzleSolved,
  swapPuzzleTiles,
} from "../src/world-gates.js";
import {
  IMPLEMENTED_WORLD_IDS,
  WORLD_ENTRIES,
  LOBBY_SCENE,
} from "../src/scenes/worldScenes.js";
import { createWorldSealSvg } from "./system-theme-art.js";
import "./world-lobby.css";

const PUZZLE_SIDE = 3;
const PUZZLE_TILE_COUNT = PUZZLE_SIDE * PUZZLE_SIDE;
const DOOR_COLUMNS = 4;

function createElement(tag, className = "", text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

export class WorldLobby {
  constructor(host, { getUnlockedWorlds, getSolvedWorlds, onWorldSolved, onEnterWorld }) {
    this.host = host;
    this.getUnlockedWorlds = getUnlockedWorlds;
    this.getSolvedWorlds = getSolvedWorlds;
    this.onWorldSolved = onWorldSolved;
    this.onEnterWorld = onEnterWorld;
    this.puzzleOrders = new Map();
    this.tileButtons = [];
    this.selectedTile = null;
    this.activeWorld = null;
    this.activeDoor = null;
    this.activeDoorIndex = 0;
    this.focusedTileIndex = 0;
    this.didDrag = false;

    this.root = createElement("main", "world-lobby");
    this.root.hidden = true;
    this.root.innerHTML = `
      <header class="world-lobby-heading">
        <p>THE HALL OF SEVEN</p>
        <h1>Choose a World</h1>
        <span>Each sealed gate holds a different trial.</span>
      </header>
      <div class="world-lobby-doors" role="group" aria-label="World gates"></div>
      <p class="world-lobby-hint" role="status" aria-live="polite">Choose an open world to continue.</p>
      <dialog class="world-puzzle-dialog" aria-labelledby="world-puzzle-title">
        <div class="world-puzzle-frame">
          <header class="world-puzzle-heading">
            <div>
              <p>GATE RESTORATION</p>
              <h2 id="world-puzzle-title"></h2>
            </div>
            <button type="button" class="world-puzzle-close" data-close-puzzle aria-label="Close puzzle">×</button>
          </header>
          <p class="world-puzzle-instructions">Drag tiles to swap them, or select two tiles. Restore the seal to enter this world.</p>
          <div class="world-puzzle-board" role="grid" aria-label="3 by 3 world seal puzzle"></div>
          <output class="world-puzzle-progress" aria-live="polite"></output>
          <footer class="world-puzzle-actions">
            <button type="button" data-enter-world hidden></button>
            <button type="button" class="world-puzzle-secondary" data-close-puzzle>Close</button>
          </footer>
        </div>
      </dialog>
    `;
    host.append(this.root);

    this.doorsElement = this.root.querySelector(".world-lobby-doors");
    this.dialog = this.root.querySelector(".world-puzzle-dialog");
    this.board = this.root.querySelector(".world-puzzle-board");
    this.hint = this.root.querySelector(".world-lobby-hint");
    this.title = this.root.querySelector("#world-puzzle-title");
    this.progress = this.root.querySelector(".world-puzzle-progress");
    this.enterButton = this.root.querySelector("[data-enter-world]");
    this.doorButtons = new Map();
    this.buildDoors();

    this.root.addEventListener("click", (event) => {
      const door = event.target.closest("[data-world-id]");
      if (door) {
        this.openDoor(door.dataset.worldId, door);
        return;
      }
      if (event.target.closest("[data-close-puzzle]")) this.closePuzzle();
      if (event.target.closest("[data-enter-world]")) this.enterWorld();
    });
    this.dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      this.closePuzzle();
    });
    this.board.addEventListener("dragover", (event) => event.preventDefault());
    this.board.addEventListener("drop", (event) => this.dropTile(event));
    this.updateDoors();
  }

  get isVisible() {
    return !this.root.hidden;
  }

  get isPuzzleOpen() {
    return this.dialog.open;
  }

  setVisible(visible) {
    this.root.hidden = !visible;
    this.host.dataset.lobby = String(visible);
    if (!visible && this.dialog.open) this.dialog.close();
    if (visible) this.doorButtons.values().next().value?.focus();
    this.updateDoors();
  }

  buildDoors() {
    for (const world of WORLD_ENTRIES) {
      const button = createElement("button", "world-lobby-door");
      button.type = "button";
      button.dataset.worldId = world.id;
      button.classList.add("has-card-art");
      button.style.setProperty("--door-card-image", `url("${world.cardImage}")`);
      button.style.setProperty("--door-accent", world.accent);
      button.style.setProperty("--door-secondary", world.secondary);
      button.style.setProperty("--door-surface", world.surface);
      button.style.setProperty("--system-accent", world.accent);
      button.style.setProperty("--system-secondary", world.secondary);
      button.style.setProperty("--system-antique", world.antique);
      button.style.setProperty("--system-surface", world.surface);
      button.style.setProperty("--system-surface-alt", world.surfaceAlt);

      const frame = createElement("span", "world-lobby-door-frame");
      const seal = createElement("span", "world-lobby-door-seal");
      seal.setAttribute("aria-hidden", "true");
      seal.innerHTML = createWorldSealSvg(world.ornament);
      frame.append(seal);

      const copy = createElement("span", "world-lobby-door-copy");
      copy.append(
        createElement("span", "world-lobby-door-number", `WORLD ${world.number}`),
        createElement("strong", "world-lobby-door-name", world.name),
        createElement("span", "world-lobby-door-state"),
      );
      const lock = createElement("span", "world-lobby-door-lock");
      lock.setAttribute("aria-hidden", "true");
      lock.innerHTML =
        '<svg viewBox="0 0 48 48" focusable="false"><path d="M15 21v-6a9 9 0 0 1 18 0v6"/><rect x="10" y="21" width="28" height="22" rx="3"/><circle cx="24" cy="31" r="2"/><path d="M24 33v5"/></svg>';
      button.append(frame, copy, lock);
      button.addEventListener("focus", () => {
        this.activeDoor = button;
        this.activeDoorIndex = WORLD_ENTRIES.findIndex(({ id }) => id === world.id);
      });
      this.doorsElement.append(button);
      this.doorButtons.set(world.id, button);
    }
  }

  updateDoors() {
    const unlockedWorlds = this.getUnlockedWorlds();
    const solvedWorlds = this.getSolvedWorlds();
    for (const world of WORLD_ENTRIES) {
      const button = this.doorButtons.get(world.id);
      const state = getWorldCardState(world.id, unlockedWorlds, solvedWorlds);
      const locked = state === "locked";
      const label =
        state === "locked"
          ? IMPLEMENTED_WORLD_IDS.has(world.id)
            ? "Locked · Find its key"
            : "Locked · Not available yet"
          : state === "puzzle"
            ? "Open · Solve the puzzle"
            : "Puzzle solved · Enter";
      button.classList.toggle("is-unlocked", !locked);
      button.classList.toggle("is-locked", locked);
      button.setAttribute(
        "aria-label",
        `World ${world.number}, ${world.name}: ${label}`,
      );
      button.querySelector(".world-lobby-door-state").textContent = label;
    }
  }

  openDoor(worldId, doorButton) {
    const world = WORLD_ENTRIES.find((entry) => entry.id === worldId);
    if (!world) return;
    this.activeDoor = doorButton;
    if (!IMPLEMENTED_WORLD_IDS.has(world.id)) {
      this.hint.textContent = `${world.name} is not available yet.`;
      return;
    }
    const state = getWorldCardState(world.id, this.getUnlockedWorlds(), this.getSolvedWorlds());
    if (state === "locked") {
      this.hint.textContent = `${world.name} is locked. Find its key in a previous world.`;
      return;
    }
    this.hint.textContent = "Choose an open world to continue.";
    if (state === "solved") {
      this.onEnterWorld(world);
      return;
    }
    this.openPuzzle(world);
  }

  openPuzzle(world) {
    this.activeWorld = world;
    const order =
      this.puzzleOrders.get(world.id) || createShuffledPuzzleOrder(PUZZLE_TILE_COUNT);
    this.puzzleOrders.set(world.id, order);
    this.selectedTile = null;
    this.focusedTileIndex = 0;
    this.title.textContent = `World ${world.number} · ${world.name}`;
    this.enterButton.textContent = `Enter ${world.name}`;
    this.enterButton.hidden = !isPuzzleSolved(order);
    this.buildPuzzleBoard(world);
    this.updatePuzzle();
    this.dialog.showModal();
    this.tileButtons[0]?.focus();
  }

  buildPuzzleBoard(world) {
    const image = `url("${world.puzzleImage || world.cardImage}")`;
    this.tileButtons = Array.from({ length: PUZZLE_TILE_COUNT }, (_, slot) => {
      const tile = createElement("button", "world-puzzle-tile");
      tile.type = "button";
      tile.draggable = true;
      tile.dataset.puzzleSlot = String(slot);
      tile.style.backgroundImage = image;
      tile.style.setProperty("--tile-column", String(slot % PUZZLE_SIDE));
      tile.style.setProperty("--tile-row", String(Math.floor(slot / PUZZLE_SIDE)));
      tile.tabIndex = slot === 0 ? 0 : -1;
      tile.setAttribute("role", "gridcell");
      tile.addEventListener("click", () => this.selectTile(slot));
      tile.addEventListener("focus", () => {
        this.focusedTileIndex = slot;
      });
      tile.addEventListener("dragstart", (event) => {
        if (isPuzzleSolved(this.puzzleOrders.get(world.id))) {
          event.preventDefault();
          return;
        }
        this.didDrag = true;
        this.selectedTile = slot;
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", String(slot));
        }
      });
      tile.addEventListener("dragend", () => {
        this.selectedTile = null;
        this.updatePuzzle();
        window.setTimeout(() => {
          this.didDrag = false;
        }, 0);
      });
      return tile;
    });
    this.board.replaceChildren(...this.tileButtons);
  }

  selectTile(slot) {
    if (!this.activeWorld) return;
    const order = this.puzzleOrders.get(this.activeWorld.id);
    if (isPuzzleSolved(order)) return;
    if (this.didDrag) {
      this.didDrag = false;
      return;
    }
    if (this.selectedTile === null) {
      this.selectedTile = slot;
    } else if (this.selectedTile !== slot) {
      this.swapTiles(this.selectedTile, slot);
    } else {
      this.selectedTile = null;
    }
    this.updatePuzzle();
  }

  dropTile(event) {
    event.preventDefault();
    const target = event.target.closest("[data-puzzle-slot]");
    if (!target || !event.dataTransfer || !this.activeWorld) return;
    const source = Number(event.dataTransfer.getData("text/plain"));
    const destination = Number(target.dataset.puzzleSlot);
    if (!Number.isInteger(source) || source === destination) return;
    this.swapTiles(source, destination);
    this.selectedTile = null;
    this.updatePuzzle();
  }

  swapTiles(first, second) {
    const worldId = this.activeWorld.id;
    const nextOrder = swapPuzzleTiles(this.puzzleOrders.get(worldId), first, second);
    this.puzzleOrders.set(worldId, nextOrder);
    this.selectedTile = null;
    if (isPuzzleSolved(nextOrder)) {
      this.onWorldSolved(this.activeWorld);
      this.updateDoors();
      this.enterButton.hidden = false;
      this.progress.textContent = `${this.activeWorld.name}'s puzzle is solved. You can enter this world.`;
    }
  }

  updatePuzzle() {
    if (!this.activeWorld) return;
    const order = this.puzzleOrders.get(this.activeWorld.id);
    let correctTiles = 0;
    for (let slot = 0; slot < this.tileButtons.length; slot += 1) {
      const tile = this.tileButtons[slot];
      const piece = order[slot];
      if (piece === slot) correctTiles += 1;
      const column = piece % PUZZLE_SIDE;
      const row = Math.floor(piece / PUZZLE_SIDE);
      tile.style.backgroundPosition =
        `${(column / (PUZZLE_SIDE - 1)) * 100}% ${(row / (PUZZLE_SIDE - 1)) * 100}%`;
      tile.classList.toggle("is-selected", this.selectedTile === slot);
      tile.setAttribute("aria-pressed", String(this.selectedTile === slot));
      tile.setAttribute(
        "aria-label",
        `Puzzle tile ${piece + 1} in position ${slot + 1}, ${piece === slot ? "correct" : "misplaced"}`,
      );
      tile.tabIndex = this.focusedTileIndex === slot ? 0 : -1;
      tile.draggable = !isPuzzleSolved(order);
    }
    this.progress.textContent = isPuzzleSolved(order)
      ? `${this.activeWorld.name}'s gate is open.`
      : `${correctTiles} of ${PUZZLE_TILE_COUNT} tiles are in place · drag or select two tiles to swap`;
  }

  enterWorld() {
    if (
      this.activeWorld &&
      getWorldCardState(this.activeWorld.id, this.getUnlockedWorlds(), this.getSolvedWorlds()) ===
        "solved"
    ) {
      this.onEnterWorld(this.activeWorld);
    }
  }

  closePuzzle() {
    if (!this.dialog.open) return;
    this.dialog.close();
    this.activeWorld = null;
    this.selectedTile = null;
    this.activeDoor?.focus();
  }

  handleKeyDown(event) {
    if (!this.isVisible) return false;
    const key = event.key.toLowerCase();

    if (this.dialog.open) {
      if (key === "escape" && !event.repeat) {
        event.preventDefault();
        this.closePuzzle();
        return true;
      }
      if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key) &&
        event.target.closest?.("[data-puzzle-slot]")
      ) {
        event.preventDefault();
        const row = Math.floor(this.focusedTileIndex / PUZZLE_SIDE);
        const column = this.focusedTileIndex % PUZZLE_SIDE;
        const nextRow = Math.max(
          0,
          Math.min(PUZZLE_SIDE - 1, row + (key === "arrowup" ? -1 : key === "arrowdown" ? 1 : 0)),
        );
        const nextColumn = Math.max(
          0,
          Math.min(
            PUZZLE_SIDE - 1,
            column + (key === "arrowleft" ? -1 : key === "arrowright" ? 1 : 0),
          ),
        );
        this.focusedTileIndex = nextRow * PUZZLE_SIDE + nextColumn;
        this.updatePuzzle();
        this.tileButtons[this.focusedTileIndex]?.focus();
        return true;
      }
      return false;
    }

    if (
      ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(key) &&
      event.target.closest?.("[data-world-id]")
    ) {
      event.preventDefault();
      const row = Math.floor(this.activeDoorIndex / DOOR_COLUMNS);
      const column = this.activeDoorIndex % DOOR_COLUMNS;
      const nextRow = Math.max(
        0,
        Math.min(
          Math.ceil(WORLD_ENTRIES.length / DOOR_COLUMNS) - 1,
          row + (key === "arrowup" ? -1 : key === "arrowdown" ? 1 : 0),
        ),
      );
      const nextColumn = Math.max(
        0,
        Math.min(DOOR_COLUMNS - 1, column + (key === "arrowleft" ? -1 : key === "arrowright" ? 1 : 0)),
      );
      const nextIndex = Math.min(
        WORLD_ENTRIES.length - 1,
        nextRow * DOOR_COLUMNS + nextColumn,
      );
      this.doorButtons.get(WORLD_ENTRIES[nextIndex].id)?.focus();
      return true;
    }
    return false;
  }
}

import "./HealthStaminaHUD.css";
import { HEALTH_STAMINA_HUD_CONFIG } from "./HealthStaminaConfig.js";

const SPRITES = Object.freeze({
  frame: new URL("./assets/w1/rose-city-frame.png", import.meta.url).href,
  healthFull: new URL("./assets/w1/rose-heart-full.png", import.meta.url).href,
  healthDepleted: new URL("./assets/w1/rose-heart-empty.png", import.meta.url).href,
  staminaFull: new URL("./assets/w1/turquoise-crystal-full.png", import.meta.url).href,
  staminaDepleted: new URL("./assets/w1/turquoise-crystal-empty.png", import.meta.url).href,
});

const FRAME_LAYOUT = Object.freeze({
  x: 70,
  y: 195,
  width: 1225,
  height: 371,
  health: Object.freeze({
    centers: [280, 416, 552, 688, 824, 960, 1096],
    centerY: 332,
    width: 150,
    height: 140,
  }),
  stamina: Object.freeze({
    centers: [414, 550, 686, 822, 958],
    centerY: 485,
    width: 140,
    height: 180,
  }),
});

function normalizeResource(value, maximum, name) {
  if (!Number.isFinite(value)) {
    throw new TypeError(`${name} must be a finite number.`);
  }
  return Math.max(0, Math.min(maximum, Math.floor(value)));
}

function validatePositiveNumber(value, name) {
  if (!Number.isFinite(value) || value <= 0) {
    throw new RangeError(`${name} must be a positive number.`);
  }
}

export class HealthStaminaHUD {
  constructor(parent, options = {}) {
    if (!parent || typeof parent.appendChild !== "function") {
      throw new TypeError("HealthStaminaHUD needs a DOM parent element.");
    }

    this.config = { ...HEALTH_STAMINA_HUD_CONFIG, ...options };
    for (const name of ["maxHealth", "maxStamina"]) {
      validatePositiveNumber(this.config[name], name);
    }
    if (!Number.isInteger(this.config.maxHealth) || !Number.isInteger(this.config.maxStamina)) {
      throw new RangeError("HUD resource maximums must be integers.");
    }
    if (
      this.config.maxHealth !== FRAME_LAYOUT.health.centers.length ||
      this.config.maxStamina !== FRAME_LAYOUT.stamina.centers.length
    ) {
      throw new RangeError("Rose City HUD requires seven health and five stamina slots.");
    }

    this.maxHealth = this.config.maxHealth;
    this.maxStamina = this.config.maxStamina;
    this.health = this.maxHealth;
    this.stamina = this.maxStamina;

    this.root = document.createElement("section");
    this.root.className = "health-stamina-hud";
    this.root.setAttribute("role", "group");
    this.root.setAttribute("aria-label", "Player resources");

    this.frame = document.createElement("img");
    this.frame.className = "health-stamina-hud__frame";
    this.frame.src = SPRITES.frame;
    this.frame.alt = "";
    this.frame.setAttribute("aria-hidden", "true");
    this.healthRow = this.createRow("health", this.maxHealth);
    this.staminaRow = this.createRow("stamina", this.maxStamina);
    this.root.append(this.frame, this.healthRow.element, this.staminaRow.element);

    parent.appendChild(this.root);
    this.updateHealth();
    this.updateStamina();
  }

  createRow(resource, count) {
    const row = document.createElement("div");
    row.className = `health-stamina-hud__row health-stamina-hud__row--${resource}`;
    row.setAttribute("role", "group");

    const layout = FRAME_LAYOUT[resource];
    const symbols = Array.from({ length: count }, (_, index) => {
      const cell = document.createElement("span");
      cell.className = `health-stamina-hud__cell health-stamina-hud__cell--${resource}`;
      cell.style.left = `${((layout.centers[index] - FRAME_LAYOUT.x) / FRAME_LAYOUT.width) * 100}%`;
      cell.style.top = `${((layout.centerY - FRAME_LAYOUT.y) / FRAME_LAYOUT.height) * 100}%`;
      cell.style.width = `${(layout.width / FRAME_LAYOUT.width) * 100}%`;
      cell.style.height = `${(layout.height / FRAME_LAYOUT.height) * 100}%`;

      const backplate = document.createElement("span");
      backplate.className = `health-stamina-hud__backplate health-stamina-hud__backplate--${resource}`;

      const symbol = document.createElement("img");
      symbol.className = "health-stamina-hud__symbol";
      symbol.alt = "";
      symbol.setAttribute("aria-hidden", "true");
      cell.append(backplate, symbol);
      row.appendChild(cell);
      return symbol;
    });

    return { element: row, symbols };
  }

  setHealth(value) {
    const previousHealth = this.health;
    this.health = normalizeResource(value, this.maxHealth, "Health");
    if (this.health === previousHealth) return;

    const healedFrom = this.health > previousHealth ? previousHealth : null;
    this.updateHealth(healedFrom);
  }

  updateHealth(healedFrom = null) {
    this.healthRow.element.setAttribute(
      "aria-label",
      `Health ${this.health} of ${this.maxHealth}`,
    );
    this.healthRow.symbols.forEach((symbol, index) => {
      const full = index < this.health;
      const state = full ? "full" : "depleted";
      if (symbol.dataset.state !== state) {
        symbol.dataset.state = state;
        symbol.src = full ? SPRITES.healthFull : SPRITES.healthDepleted;
      }
      symbol.classList.toggle(
        "is-healing",
        healedFrom !== null && full && index >= healedFrom,
      );
    });
  }

  setStamina(value, gained = false) {
    const previousStamina = this.stamina;
    this.stamina = normalizeResource(value, this.maxStamina, "Stamina");
    this.updateStamina(gained && this.stamina > previousStamina ? previousStamina : null);
  }

  updateStamina(gainedFrom = null) {
    this.staminaRow.element.setAttribute(
      "aria-label",
      `Stamina ${this.stamina} of ${this.maxStamina}`,
    );
    this.staminaRow.symbols.forEach((symbol, index) => {
      const full = index < this.stamina;
      const state = full ? "full" : "depleted";
      if (symbol.dataset.state !== state) {
        symbol.dataset.state = state;
        symbol.src = full ? SPRITES.staminaFull : SPRITES.staminaDepleted;
      }
      symbol.classList.toggle(
        "is-gaining",
        gainedFrom !== null && full && index >= gainedFrom,
      );
    });
  }

  destroy() {
    this.root.remove();
  }
}

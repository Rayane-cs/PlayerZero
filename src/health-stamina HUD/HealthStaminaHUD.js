import "./HealthStaminaHUD.css";
import { HEALTH_STAMINA_HUD_CONFIG } from "./HealthStaminaConfig.js";

const SPRITES = Object.freeze({
  healthFull: new URL("./assets/health-full.png", import.meta.url).href,
  healthDepleted: new URL("./assets/health-depleted.png", import.meta.url).href,
  staminaFull: new URL("./assets/stamina-full.png", import.meta.url).href,
  staminaDepleted: new URL("./assets/stamina-depleted.png", import.meta.url).href,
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
    for (const name of ["maxHealth", "maxStamina", "symbolWidth", "symbolHeight"]) {
      validatePositiveNumber(this.config[name], name);
    }
    if (!Number.isInteger(this.config.maxHealth) || !Number.isInteger(this.config.maxStamina)) {
      throw new RangeError("HUD resource maximums must be integers.");
    }
    if (!Number.isFinite(this.config.symbolGap) || this.config.symbolGap < 0) {
      throw new RangeError("symbolGap must be a non-negative number.");
    }

    this.maxHealth = this.config.maxHealth;
    this.maxStamina = this.config.maxStamina;
    this.health = this.maxHealth;
    this.stamina = this.maxStamina;

    this.root = document.createElement("section");
    this.root.className = "health-stamina-hud";
    this.root.setAttribute("role", "group");
    this.root.setAttribute("aria-label", "Player resources");
    this.root.style.setProperty("--hud-symbol-width", `${this.config.symbolWidth}px`);
    this.root.style.setProperty("--hud-symbol-height", `${this.config.symbolHeight}px`);
    this.root.style.setProperty("--hud-symbol-gap", `${this.config.symbolGap}px`);

    this.healthRow = this.createRow("health", this.maxHealth);
    this.staminaRow = this.createRow("stamina", this.maxStamina);
    this.root.append(this.healthRow.element, this.staminaRow.element);

    parent.appendChild(this.root);
    this.updateHealth();
    this.updateStamina();
  }

  createRow(resource, count) {
    const row = document.createElement("div");
    row.className = `health-stamina-hud__row health-stamina-hud__row--${resource}`;
    row.setAttribute("role", "group");

    const symbols = Array.from({ length: count }, () => {
      const symbol = document.createElement("img");
      symbol.className = "health-stamina-hud__symbol";
      symbol.alt = "";
      symbol.setAttribute("aria-hidden", "true");
      row.appendChild(symbol);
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

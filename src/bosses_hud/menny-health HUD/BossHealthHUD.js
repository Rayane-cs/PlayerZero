import { MENNY_BOSS_HEALTH_HUD_CONFIG } from "./BossHealthHUDConfig.js";

const ARTWORK_URL = new URL("./assets/menny_health_hud.png", import.meta.url).href;
const ARTWORK_SOURCE = Object.freeze({ x: 65, y: 457, width: 2606, height: 603 });
const BAR_SOURCE = Object.freeze({ x: 300, y: 665, width: 1800, height: 195 });
const HEALTH_SOURCE = Object.freeze({ x: 300, width: 1800 });
const EMBLEM_SOURCE = Object.freeze({ x: 2080, y: 500, width: 560, height: 550 });
const HEALTH_ANIMATION_MS = 480;
const ENTRY_ANIMATION_MS = 600;
const HUD_MAX_WIDTH = 480;

function validateMaximum(value) {
  if (!Number.isInteger(value) || value <= 0) {
    throw new RangeError("Boss maximum health must be a positive integer.");
  }
}

function normalizeHealth(value, maximum) {
  if (!Number.isFinite(value)) {
    throw new TypeError("Boss health must be a finite number.");
  }
  return Math.max(0, Math.min(maximum, Math.floor(value)));
}

export class BossHealthHUD {
  constructor(options = {}) {
    this.config = { ...MENNY_BOSS_HEALTH_HUD_CONFIG, ...options };
    validateMaximum(this.config.maxHealth);
    if (typeof this.config.name !== "string" || !this.config.name.trim()) {
      throw new TypeError("Boss HUD name must be a non-empty string.");
    }
    if (
      typeof this.config.healthColor !== "string" ||
      typeof this.config.trackColor !== "string"
    ) {
      throw new TypeError("Boss HUD colors must be strings.");
    }
    if (
      this.config.emblemUrl !== null &&
      typeof this.config.emblemUrl !== "string"
    ) {
      throw new TypeError("Boss HUD emblemUrl must be a string or null.");
    }

    this.visible = false;
    this.maxHealth = this.config.maxHealth;
    this.health = this.maxHealth;
    this.startRatio = 1;
    this.targetRatio = 1;
    this.animationStartedAt = 0;
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    this.animationDuration = reduceMotion ? 0 : HEALTH_ANIMATION_MS;
    this.entryAnimationDuration = reduceMotion ? 0 : ENTRY_ANIMATION_MS;
    this.entryAnimationStartedAt = 0;
    this.artworkLoaded = false;
    this.artworkPromise = null;
    this.artwork = new Image();

    this.emblem = this.config.emblemUrl ? new Image() : null;
    if (this.emblem) {
      this.emblem.onerror = () => {
        console.error(
          new Error(`Unable to load boss HUD emblem: ${this.config.emblemUrl}`),
        );
      };
      this.emblem.src = this.config.emblemUrl;
    }
  }

  preload() {
    if (this.artworkLoaded) return Promise.resolve(this.artwork);
    if (this.artworkPromise) return this.artworkPromise;

    this.artworkPromise = new Promise((resolve, reject) => {
      this.artwork.onload = () => {
        this.artworkLoaded = true;
        resolve(this.artwork);
      };
      this.artwork.onerror = () => {
        reject(new Error(`Unable to load boss HUD artwork: ${ARTWORK_URL}`));
      };
      this.artwork.src = ARTWORK_URL;
    });
    return this.artworkPromise;
  }

  show(health = this.maxHealth, maxHealth = this.maxHealth) {
    this.preload().catch((error) => console.error(error));
    this.setHealth(health, maxHealth);
    this.startRatio = this.targetRatio = this.health / this.maxHealth;
    this.animationStartedAt = performance.now();
    this.entryAnimationStartedAt = this.animationStartedAt;
    this.visible = true;
  }

  hide() {
    this.visible = false;
  }

  setHealth(value, maximum = this.maxHealth, now = performance.now()) {
    validateMaximum(maximum);
    const health = normalizeHealth(value, maximum);
    const nextRatio = health / maximum;
    if (maximum === this.maxHealth && nextRatio === this.targetRatio) return;

    this.startRatio = this.getHealthRatio(now);
    this.targetRatio = nextRatio;
    this.animationStartedAt = now;
    this.health = health;
    this.maxHealth = maximum;
  }

  getHealthRatio(now = performance.now()) {
    const progress =
      this.animationDuration === 0
        ? 1
        : Math.max(
            0,
            Math.min(
              1,
              (now - this.animationStartedAt) / this.animationDuration,
            ),
          );
    const easedProgress = progress * progress * (3 - 2 * progress);
    return this.startRatio + (this.targetRatio - this.startRatio) * easedProgress;
  }

  render(context, logicalWidth, timerRemaining = null, now = performance.now()) {
    if (!this.visible || !this.artworkLoaded) return;

    const artworkWidth = Math.min(HUD_MAX_WIDTH, logicalWidth * 0.62);
    const scale = artworkWidth / ARTWORK_SOURCE.width;
    const artworkHeight = ARTWORK_SOURCE.height * scale;
    const artworkX = logicalWidth - artworkWidth - 32;
    const artworkY = 44;
    const trackX = artworkX + (BAR_SOURCE.x - ARTWORK_SOURCE.x) * scale;
    const trackY = artworkY + (BAR_SOURCE.y - ARTWORK_SOURCE.y) * scale;
    const trackWidth = BAR_SOURCE.width * scale;
    const trackHeight = BAR_SOURCE.height * scale;
    const healthX = artworkX + (HEALTH_SOURCE.x - ARTWORK_SOURCE.x) * scale;
    const healthWidth = HEALTH_SOURCE.width * scale;
    const healthRatio = this.getHealthRatio(now);
    const entryProgress =
      this.entryAnimationDuration === 0
        ? 1
        : Math.max(
            0,
            Math.min(
              1,
              (now - this.entryAnimationStartedAt) / this.entryAnimationDuration,
            ),
          );
    const slideProgress = 1 - (1 - entryProgress) ** 3;

    context.save();
    context.globalAlpha *= entryProgress;
    context.translate((artworkWidth + 32) * (1 - slideProgress), 0);
    context.fillStyle = this.config.trackColor;
    context.fillRect(trackX, trackY, trackWidth, trackHeight);
    context.fillStyle = this.config.healthColor;
    context.fillRect(
      healthX + healthWidth * (1 - healthRatio),
      trackY,
      healthWidth * healthRatio,
      trackHeight,
    );
    context.drawImage(
      this.artwork,
      ARTWORK_SOURCE.x,
      ARTWORK_SOURCE.y,
      ARTWORK_SOURCE.width,
      ARTWORK_SOURCE.height,
      artworkX,
      artworkY,
      artworkWidth,
      artworkHeight,
    );

    if (this.emblem) {
      if (this.emblem.complete && this.emblem.naturalWidth > 0) {
        context.drawImage(
          this.emblem,
          artworkX + (EMBLEM_SOURCE.x - ARTWORK_SOURCE.x) * scale,
          artworkY + (EMBLEM_SOURCE.y - ARTWORK_SOURCE.y) * scale,
          EMBLEM_SOURCE.width * scale,
          EMBLEM_SOURCE.height * scale,
        );
      }
    }

    if (Number.isFinite(timerRemaining)) {
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = `bold ${Math.max(18, artworkWidth * 0.046)}px Georgia, serif`;
      context.fillStyle = timerRemaining <= 10 ? "#ff3b30" : "#ffffff";
      context.fillText(`${Math.ceil(timerRemaining)}`, logicalWidth / 2, trackY + trackHeight / 2);
    }
    context.restore();
  }
}

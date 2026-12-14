import {
  getPlayerAnimation,
  PLAYER_ANIMATIONS,
  PLAYER_RENDER_SCALE,
} from "../player-animations.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";
import { getCustomizationFilter } from "../character-customization.js";
import { getAnimationMotion } from "./AnimationMotion.js";
import { getPlayerSwordCollisionShape } from "./CombatHitboxes.js";
import { renderGuardianEnemy } from "./enemies/guardian.js";
import {
  getScorpionCollisionShape,
  renderScorpionEnemy,
  SCORPION_WALK_ANIMATION,
} from "./enemies/scorpion.js";
import { ANCIENT_ENEMY_ANIMATION } from "./enemies/ancient-enemy.js";
import { renderJackalEnemy } from "./enemies/jackal.js";
import { renderScarabEnemy } from "./enemies/scarab.js";
import { BossHealthHUD } from "../bosses_hud/menny-health HUD/index.js";
import {
  ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION,
  ROOM3_BOSS_STATE,
  ROOM3_BOSS_SPRITE_ANIMATIONS,
  getRoom3BossAnimationFrame,
  getRoom3BossAttackHitbox,
  getRoom3BossBandageProjectileHitbox,
  getRoom3BossCollisionShape,
  getRoom3BossGuardianAnimationFrame,
  getRoom3BossGuardianAnimationName,
  getRoom3BossPlayerAnimationName,
  getRoom3BossProjectileAnimationFrame,
  getRoom3BossWarningField,
  getRoom3BossAIDebugInfo,
} from "./Room3BossEncounter.js";

const PLAYER_SPRITE_URL = "/assets/sprites/niro-idle-4x2.png";
const HEALING_VFX_URL = "/vfx/healing/light-pillar.png";
const AIR_DASH_VFX_FRAME_URLS = Object.freeze(
  Array.from(
    { length: 9 },
    (_, index) =>
      `/vfx/movement/air-dash-burst/frame-${String(index + 1).padStart(2, "0")}.png`,
  ),
);
const FOOTSTEP_VFX_URL = "/vfx/movement/footstep-puff.png";
const JUMP_LAUNCH_VFX_URL = "/vfx/movement/super-jump-launch.png";
const ATTACK_VFX_FRAME_URLS = Object.freeze([
  "/vfx/attack/vertical-slash/frame-01.png",
  "/vfx/attack/vertical-slash/frame-02.png",
  "/vfx/attack/vertical-slash/frame-03.png",
  "/vfx/attack/vertical-slash/frame-04.png",
  "/vfx/attack/vertical-slash/frame-05.png",
  "/vfx/attack/vertical-slash/frame-06.png",
  "/vfx/attack/vertical-slash/frame-07.png",
  "/vfx/attack/vertical-slash/frame-08.png",
  "/vfx/attack/vertical-slash/frame-09.png",
]);
const DOWN_ATTACK_VFX_FRAME_URLS = Object.freeze([
  "/vfx/attack/downward-slash/frame-01.png",
  "/vfx/attack/downward-slash/frame-02.png",
  "/vfx/attack/downward-slash/frame-03.png",
  "/vfx/attack/downward-slash/frame-04.png",
  "/vfx/attack/downward-slash/frame-05.png",
  "/vfx/attack/downward-slash/frame-06.png",
  "/vfx/attack/downward-slash/frame-07.png",
  "/vfx/attack/downward-slash/frame-08.png",
  "/vfx/attack/downward-slash/frame-09.png",
]);
const UP_ATTACK_VFX_FRAME_URLS = Object.freeze([
  "/vfx/attack/upward-slash/frame-01.png",
  "/vfx/attack/upward-slash/frame-02.png",
  "/vfx/attack/upward-slash/frame-03.png",
  "/vfx/attack/upward-slash/frame-04.png",
  "/vfx/attack/upward-slash/frame-05.png",
  "/vfx/attack/upward-slash/frame-06.png",
  "/vfx/attack/upward-slash/frame-07.png",
  "/vfx/attack/upward-slash/frame-08.png",
  "/vfx/attack/upward-slash/frame-09.png",
]);
const HIT_SPARK_VFX_FRAME_URLS = Object.freeze(
  Array.from(
    { length: 16 },
    (_, index) =>
      `/vfx/combat/hit-spark/frame-${String(index + 1).padStart(2, "0")}.png`,
  ),
);
const BLOOD_SPLAT_VFX_FRAME_URLS = Object.freeze(
  Array.from(
    { length: 16 },
    (_, index) =>
      `/vfx/combat/blood-splat/frame-${String(index + 1).padStart(2, "0")}.png`,
  ),
);
const HEALING_VFX_SHEET = Object.freeze({
  columns: 5,
  frameCount: 10,
  frameHeight: 400,
  frameRate: 12 * ANIMATION_SPEED_MULTIPLIER,
  frameWidth: 400,
  groundAnchorY: 0.68,
});
const AIR_DASH_VFX_SHEET = Object.freeze({
  frameCount: AIR_DASH_VFX_FRAME_URLS.length,
  frameDuration: 60 / ANIMATION_SPEED_MULTIPLIER,
  frameHeight: 56,
  frameWidth: 76,
  pivotX: 20,
  pivotY: 28,
});
const FOOTSTEP_VFX_SHEET = Object.freeze({
  columns: 8,
  frameCount: 9,
  frameDuration: 60 / ANIMATION_SPEED_MULTIPLIER,
  frameHeight: 28,
  frameWidth: 38,
  pivotX: 28,
  pivotY: 23,
});
const JUMP_LAUNCH_VFX_SHEET = Object.freeze({
  columns: 8,
  frameCount: 10,
  frameDuration: 60 / ANIMATION_SPEED_MULTIPLIER,
  frameHeight: 78,
  frameWidth: 60,
  pivotX: 30,
  pivotY: 66,
});
const ATTACK_VFX_SHEET = Object.freeze({
  frameCount: ATTACK_VFX_FRAME_URLS.length,
  frameSize: 64,
});
const DOWN_ATTACK_VFX_SHEET = Object.freeze({
  frameCount: DOWN_ATTACK_VFX_FRAME_URLS.length,
  frameSize: 64,
});
const UP_ATTACK_VFX_SHEET = Object.freeze({
  frameCount: UP_ATTACK_VFX_FRAME_URLS.length,
  frameSize: 64,
});
const ROOM3_BOSS_RENDER_HEIGHT = 450;
const HIT_SPARK_VFX_SHEET = Object.freeze({
  frameCount: HIT_SPARK_VFX_FRAME_URLS.length,
  frameDuration: 1000 / (24 * ANIMATION_SPEED_MULTIPLIER),
  frameSize: 256,
});
const BLOOD_SPLAT_VFX_SHEET = Object.freeze({
  frameCount: BLOOD_SPLAT_VFX_FRAME_URLS.length,
  frameDuration: 70 / ANIMATION_SPEED_MULTIPLIER,
  frameHeight: 120,
  frameWidth: 128,
  pivotX: 28,
  pivotY: 62,
});
const BREAKABLE_ANIMATION_URL =
  "/assets/worlds/world-1/assets/sprites/stone_wall_destruction_sprite_sheet.png";
const BREAKABLE_ANIMATION = Object.freeze({
  columns: 6,
  frameCount: 36,
  frameDuration: 1000 / (24 * ANIMATION_SPEED_MULTIPLIER),
  frameHeight: 255,
  frameWidth: 453,
  trailingRight: 2,
});
const ROOM1_BACKGROUND_URL =
  "/assets/worlds/world-1/assets/background/background.webp";
const TILE_CULL_MARGIN_RATIO = 0.6;

function getNiroAnimationOvershoot(player, animationName, animationTime, animation) {
  if (player.characterId !== "character-one") {
    return { scaleX: 1, scaleY: 1, rotation: 0, offsetX: 0, offsetY: 0 };
  }

  const duration = animation.frames.length / animation.fps;
  const progress = duration > 0
    ? animation.loop
      ? (animationTime % duration) / duration
      : Math.min(1, animationTime / duration)
    : 0;
  const wave = Math.sin(progress * Math.PI * 2);

  switch (animationName) {
    case "idle":
      return {
        scaleX: 1 - wave * 0.008,
        scaleY: 1 + wave * 0.012,
        rotation: wave * 0.004,
        offsetX: wave * 1.2,
        offsetY: -wave * 1.5,
      };
    case "walk":
      if (progress < 0.14) {
        return {
          scaleX: 0.94,
          scaleY: 1.05,
          rotation: -0.018,
          offsetX: -4,
          offsetY: 2,
        };
      }
      return {
        scaleX: 1 + wave * 0.018,
        scaleY: 1 - wave * 0.012,
        rotation: wave * 0.012,
        offsetX: wave * 2,
        offsetY: -Math.abs(wave) * 3,
      };
    case "run":
      if (progress < 0.12) {
        return {
          scaleX: 0.92,
          scaleY: 1.07,
          rotation: -0.035,
          offsetX: -7,
          offsetY: 3,
        };
      }
      return {
        scaleX: 1 + wave * 0.035,
        scaleY: 1 - wave * 0.022,
        rotation: wave * 0.028,
        offsetX: wave * 5,
        offsetY: -Math.abs(wave) * 5,
      };
    case "jump":
    case "jumpAscent":
      if (progress < 0.16) {
        return {
          scaleX: 0.9,
          scaleY: 1.1,
          rotation: -0.02,
          offsetX: -2,
          offsetY: 5,
        };
      }
      return progress < 0.4
        ? { scaleX: 0.96, scaleY: 1.04, rotation: -0.025, offsetX: -3, offsetY: 2 }
        : { scaleX: 1.025, scaleY: 0.975, rotation: 0.018, offsetX: 3, offsetY: -2 };
    case "land":
      if (progress < 0.1) {
        return { scaleX: 0.94, scaleY: 1.06, rotation: 0.018, offsetX: 3, offsetY: -2 };
      }
      if (progress < 0.25) {
        return { scaleX: 1.12, scaleY: 0.88, rotation: -0.018, offsetX: -4, offsetY: 3 };
      }
      if (progress < 0.55) {
        return { scaleX: 0.94, scaleY: 1.06, rotation: 0.012, offsetX: 3, offsetY: -2 };
      }
      return { scaleX: 1, scaleY: 1, rotation: 0, offsetX: 0, offsetY: 0 };
    case "dash":
    case "airdash":
      if (progress < 0.08) {
        return { scaleX: 0.88, scaleY: 1.12, rotation: -0.04, offsetX: -8, offsetY: 3 };
      }
      if (progress < 0.2) {
        return { scaleX: 0.94, scaleY: 1.06, rotation: -0.035, offsetX: -5, offsetY: 2 };
      }
      if (progress < 0.65) {
        return { scaleX: 1.14, scaleY: 0.92, rotation: 0.02, offsetX: 8, offsetY: -2 };
      }
      return { scaleX: 1.04, scaleY: 0.98, rotation: -0.012, offsetX: -3, offsetY: 1 };
    case "attack":
    case "niro_vertical_slash":
      if (progress < 0.18) {
        return { scaleX: 0.9, scaleY: 1.08, rotation: -0.065, offsetX: -9, offsetY: 3 };
      }
      if (progress < 0.72) {
        return { scaleX: 1.1, scaleY: 0.92, rotation: 0.09, offsetX: 12, offsetY: -4 };
      }
      return { scaleX: 0.98, scaleY: 1.02, rotation: -0.018, offsetX: -4, offsetY: 2 };
    case "downAttack":
      if (progress < 0.12) {
        return { scaleX: 1.08, scaleY: 0.92, rotation: -0.035, offsetX: -5, offsetY: 4 };
      }
      if (progress < 0.3) {
        return { scaleX: 1.05, scaleY: 0.94, rotation: -0.025, offsetX: -3, offsetY: 3 };
      }
      if (progress < 0.7) {
        return { scaleX: 0.94, scaleY: 1.08, rotation: 0.03, offsetX: 4, offsetY: -5 };
      }
      return { scaleX: 1, scaleY: 1, rotation: 0, offsetX: 0, offsetY: 0 };
    case "damage":
    case "hurt":
      if (progress < 0.08) {
        return { scaleX: 0.94, scaleY: 1.06, rotation: -0.025, offsetX: -3, offsetY: 2 };
      }
      return progress < 0.45
        ? { scaleX: 1.08, scaleY: 0.94, rotation: -0.05, offsetX: -8, offsetY: 2 }
        : { scaleX: 1, scaleY: 1, rotation: 0.012, offsetX: 3, offsetY: 0 };
    case "heal":
      if (progress < 0.12) {
        return { scaleX: 0.96, scaleY: 1.04, rotation: -0.012, offsetX: -2, offsetY: 2 };
      }
      return {
        scaleX: 1 + Math.sin(progress * Math.PI) * 0.035,
        scaleY: 1 - Math.sin(progress * Math.PI) * 0.025,
        rotation: Math.sin(progress * Math.PI * 2) * 0.018,
        offsetX: Math.sin(progress * Math.PI * 2) * 3,
        offsetY: -Math.sin(progress * Math.PI) * 4,
      };
    case "midair":
      if (progress < 0.18) {
        return { scaleX: 0.94, scaleY: 1.06, rotation: -0.018, offsetX: -3, offsetY: 3 };
      }
      return {
        scaleX: 1 + wave * 0.012,
        scaleY: 1 - wave * 0.018,
        rotation: wave * 0.018,
        offsetX: wave * 3,
        offsetY: -Math.abs(wave) * 2,
      };
    case "fall":
      if (progress < 0.15) {
        return { scaleX: 0.92, scaleY: 1.1, rotation: -0.025, offsetX: -2, offsetY: 5 };
      }
      if (progress < 0.72) {
        return { scaleX: 1.04, scaleY: 0.96, rotation: 0.022, offsetX: 4, offsetY: -3 };
      }
      return { scaleX: 0.98, scaleY: 1.02, rotation: -0.012, offsetX: -2, offsetY: 2 };
    case "climb":
      if (progress < 0.16) {
        return { scaleX: 0.96, scaleY: 1.04, rotation: -0.015, offsetX: -2, offsetY: 3 };
      }
      return {
        scaleX: 1 + wave * 0.018,
        scaleY: 1 - wave * 0.022,
        rotation: wave * 0.022,
        offsetX: wave * 3,
        offsetY: -Math.abs(wave) * 4,
      };
    case "lookUp":
      if (progress < 0.35) {
        return { scaleX: 0.98, scaleY: 1.04, rotation: -0.018, offsetX: -2, offsetY: 2 };
      }
      if (progress < 0.75) {
        return { scaleX: 1.015, scaleY: 0.985, rotation: 0.012, offsetX: 2, offsetY: -2 };
      }
      return { scaleX: 1, scaleY: 1, rotation: 0, offsetX: 0, offsetY: 0 };
    case "lookDown":
      if (progress < 0.35) {
        return { scaleX: 1.04, scaleY: 0.96, rotation: 0.018, offsetX: 2, offsetY: -2 };
      }
      if (progress < 0.75) {
        return { scaleX: 0.985, scaleY: 1.015, rotation: -0.012, offsetX: -2, offsetY: 2 };
      }
      return { scaleX: 1, scaleY: 1, rotation: 0, offsetX: 0, offsetY: 0 };
    case "death":
      if (progress < 0.14) {
        return { scaleX: 0.94, scaleY: 1.06, rotation: 0.035, offsetX: 3, offsetY: -2 };
      }
      if (progress < 0.42) {
        return { scaleX: 1.1, scaleY: 0.9, rotation: -0.09, offsetX: -8, offsetY: 5 };
      }
      if (progress < 0.72) {
        return { scaleX: 0.96, scaleY: 1.04, rotation: 0.025, offsetX: 4, offsetY: -3 };
      }
      return { scaleX: 1.02, scaleY: 0.98, rotation: -0.018, offsetX: -2, offsetY: 2 };
    default:
      return {
        scaleX: 1 + wave * 0.008,
        scaleY: 1 - wave * 0.006,
        rotation: wave * 0.008,
        offsetX: wave * 2,
        offsetY: -Math.abs(wave) * 2,
      };
  }
}
const SCORPION_WALK_SPRITE_URL =
  "/assets/worlds/world-1/enemies/Scorp/scorp_walk_4x2.png";
const SCORPION_DAMAGE_SPRITE_URL =
  "/assets/worlds/world-1/enemies/Scorp/scorp_damage_4x2.png";
const SCORPION_EXPLODE_SPRITE_URL =
  "/assets/worlds/world-1/enemies/Scorp/scorp_expload_4x2.png";
const JACKAL_SPRITE_URLS = Object.freeze({
  idle: "/assets/worlds/world-1/enemies/Jackal/Jackal_idle_4x2.png",
  walk: "/assets/worlds/world-1/enemies/Jackal/Jackal_walk_4x2.png",
  attack: "/assets/worlds/world-1/enemies/Jackal/Jackal_attack_4x2.png",
  damage: "/assets/worlds/world-1/enemies/Jackal/Jackal_damage_4x2.png",
  explode: "/assets/worlds/world-1/enemies/Jackal/Jackal_expload_4x2.png",
});
const SCARAB_SPRITE_URLS = Object.freeze({
  idle: "/assets/worlds/world-1/enemies/Scarab/Scarab_idle_4x2.png",
  attack: "/assets/worlds/world-1/enemies/Scarab/Scarab_attack_4x2.png",
  damage: "/assets/worlds/world-1/enemies/Scarab/Scarab_damage_4x2.png",
  explode: "/assets/worlds/world-1/enemies/Scarab/Scarab_expload_4x2.png",
});
const ROOM3_BOSS_SPRITE_SHEET_URLS = Object.freeze({
  "mataha-guardian-idle": "/assets/worlds/world-1/boss/idle.png",
  "mataha-guardian-sleeping": "/assets/worlds/world-1/boss/sleeping.png",
  "mataha-guardian-walk": "/assets/worlds/world-1/boss/walk.png",
  "mataha-guardian-run": "/assets/worlds/world-1/boss/run.png",
  "mataha-guardian-step-back": "/assets/worlds/world-1/boss/step-back.png",
  "mataha-guardian-awakening": "/assets/worlds/world-1/boss/wakening.png",
  "mataha-guardian-melee": "/assets/worlds/world-1/boss/one-punch.png",
  "mataha-guardian-double-punch": "/assets/worlds/world-1/boss/double-punch.png",
  "mataha-guardian-jump-in-place": "/assets/worlds/world-1/boss/jump-in-place.png",
  "mataha-guardian-jump-forward": "/assets/worlds/world-1/boss/jump-forward.png",
  "mataha-guardian-ground-slam": "/assets/worlds/world-1/boss/ground-slam.png",
  "mataha-guardian-bandage-attack": "/assets/worlds/world-1/boss/throw-bandage.png",
  "mataha-guardian-damage": "/assets/worlds/world-1/boss/damage.png",
  "mataha-guardian-death": "/assets/worlds/world-1/boss/death.png",
  [ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION]: "/assets/worlds/world-1/boss/bandage.png",
});

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function renderCollisionShape(context, shape, color) {
  if (!shape) return;
  context.save();
  context.strokeStyle = color;
  context.lineWidth = 2;
  if (shape.points) {
    context.beginPath();
    context.moveTo(shape.points[0].x, shape.points[0].y);
    for (const point of shape.points.slice(1)) {
      context.lineTo(point.x, point.y);
    }
    context.closePath();
    context.stroke();
  } else {
    context.strokeRect(shape.x, shape.y, shape.width, shape.height);
  }
  context.restore();
}

export function isTileVisible(tile, viewport) {
  const isRotated = tile.rotation || tile.flipDiagonal;
  const halfWidth = isRotated
    ? Math.hypot(tile.width, tile.height) / 2
    : tile.width / 2;
  const halfHeight = isRotated
    ? Math.hypot(tile.width, tile.height) / 2
    : tile.height / 2;
  const centerX = tile.x + tile.width / 2;
  const centerY = tile.y + tile.height / 2;
  return (
    centerX + halfWidth >= viewport.left &&
    centerX - halfWidth <= viewport.right &&
    centerY + halfHeight >= viewport.top &&
    centerY - halfHeight <= viewport.bottom
  );
}

export class Renderer {
  constructor(canvas, logicalWidth = 1920, logicalHeight = 1080) {
    this.canvas = canvas;
    this.context = canvas.getContext("2d", { alpha: false });
    if (!this.context) {
      throw new Error("This browser does not support a 2D canvas context.");
    }

    this.logicalWidth = logicalWidth;
    this.logicalHeight = logicalHeight;
    this.playerSprite = null;
    this.playerSprites = new Map();
    this.skyBackground = null;
    this.healingVfxImage = null;
    this.airDashVfxFrames = [];
    this.airDashVfxStartTime = null;
    this.wasAirDashing = false;
    this.footstepVfxImage = null;
    this.footstepPuffs = [];
    this.footstepAnimation = null;
    this.lastFootstepStep = null;
    this.nextFootstepSide = 0;
    this.jumpLaunchVfxImage = null;
    this.jumpLaunchVfx = null;
    this.attackVfxFrames = [];
    this.downAttackVfxFrames = [];
    this.upAttackVfxFrames = [];
    this.attackVfx = [];
    this.hitSparkVfxFrames = [];
    this.hitSparkVfx = [];
    this.bloodSplatVfxFrames = [];
    this.bloodSplatVfx = [];
    this.breakableAnimation = null;
    this.room1BackgroundImage = null;
    this.room3BossAnimationSprites = new Map();
    this.scorpionWalkSprite = null;
    this.jackalSprites = null;
    this.scarabSprites = null;
    this.bossHealthHUD = new BossHealthHUD();
    this.showCollisionBoxes = false;
    this.showMovementDebug = false;
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(canvas);
    this.resize();
  }

  loadPlayerSprite(
    url = PLAYER_SPRITE_URL,
    characterId = "character-one",
    includeBossAnimations = false,
  ) {
    const request = (this.playerSpriteRequest || 0) + 1;
    this.playerSpriteRequest = request;
    const characterAnimations = PLAYER_ANIMATIONS[characterId];
    if (!characterAnimations) {
      throw new Error(`Player animation set is not defined for ${characterId}.`);
    }
    const animationSets = includeBossAnimations
      ? [characterAnimations, PLAYER_ANIMATIONS["character-one"]]
      : [characterAnimations];
    const urls = [
      ...new Set([
        url,
        ...animationSets
          .flatMap((animations) => Object.values(animations))
          .map((animation) => animation.assetUrl)
          .filter(Boolean),
      ]),
    ];
    return Promise.all(urls.map((spriteUrl) => this.loadImage(spriteUrl, "player sprite")))
      .then((images) => {
        if (request !== this.playerSpriteRequest) return;
        for (const [index, spriteUrl] of urls.entries()) {
          this.playerSprites.set(spriteUrl, images[index]);
        }
        this.playerSprite = this.playerSprites.get(url);
      });
  }

  loadSkyBackground(url) {
    return this.loadImage(url, "sky background").then((image) => {
      this.skyBackground = image;
    });
  }

  async loadHealingVfx() {
    const image = await this.loadImage(HEALING_VFX_URL, "healing visual effect");
    await image.decode();
    if (
      image.naturalWidth !==
        HEALING_VFX_SHEET.columns * HEALING_VFX_SHEET.frameWidth ||
      image.naturalHeight !==
        (HEALING_VFX_SHEET.frameCount / HEALING_VFX_SHEET.columns) *
          HEALING_VFX_SHEET.frameHeight
    ) {
      throw new Error("Healing visual effect sprite sheet has invalid dimensions.");
    }
    this.healingVfxImage = image;
  }

  async loadAirDashVfx() {
    const frames = await Promise.all(
      AIR_DASH_VFX_FRAME_URLS.map(async (url) => {
        const image = await this.loadImage(url, "air dash visual effect frame");
        await image.decode();
        if (
          image.naturalWidth !== AIR_DASH_VFX_SHEET.frameWidth ||
          image.naturalHeight !== AIR_DASH_VFX_SHEET.frameHeight
        ) {
          throw new Error("Air dash visual effect frame has invalid dimensions.");
        }
        return image;
      }),
    );
    this.airDashVfxFrames = frames;
  }

  async loadFootstepVfx() {
    const image = await this.loadImage(FOOTSTEP_VFX_URL, "footstep visual effect");
    await image.decode();
    if (
      image.naturalWidth !==
        FOOTSTEP_VFX_SHEET.columns * FOOTSTEP_VFX_SHEET.frameWidth ||
      image.naturalHeight !==
        Math.ceil(FOOTSTEP_VFX_SHEET.frameCount / FOOTSTEP_VFX_SHEET.columns) *
          FOOTSTEP_VFX_SHEET.frameHeight
    ) {
      throw new Error("Footstep visual effect sprite sheet has invalid dimensions.");
    }
    this.footstepVfxImage = image;
  }

  async loadJumpLaunchVfx() {
    const image = await this.loadImage(
      JUMP_LAUNCH_VFX_URL,
      "jump launch visual effect",
    );
    await image.decode();
    if (
      image.naturalWidth !==
        JUMP_LAUNCH_VFX_SHEET.columns * JUMP_LAUNCH_VFX_SHEET.frameWidth ||
      image.naturalHeight !==
        Math.ceil(
          JUMP_LAUNCH_VFX_SHEET.frameCount / JUMP_LAUNCH_VFX_SHEET.columns,
        ) * JUMP_LAUNCH_VFX_SHEET.frameHeight
    ) {
      throw new Error("Jump launch visual effect sprite sheet has invalid dimensions.");
    }
    this.jumpLaunchVfxImage = image;
  }

  async loadAttackVfx() {
    const [attackFrames, downAttackFrames, upAttackFrames] = await Promise.all(
      [
        ATTACK_VFX_FRAME_URLS,
        DOWN_ATTACK_VFX_FRAME_URLS,
        UP_ATTACK_VFX_FRAME_URLS,
      ].map(
        async (frameUrls) => {
          const images = await Promise.all(
            frameUrls.map((url) =>
              this.loadImage(url, "attack visual effect frame"),
            ),
          );
          await Promise.all(images.map((image) => image.decode()));
          if (
            images.some(
              (image) =>
                image.naturalWidth !== ATTACK_VFX_SHEET.frameSize ||
                image.naturalHeight !== ATTACK_VFX_SHEET.frameSize,
            )
          ) {
            throw new Error("Attack visual effect frames have invalid dimensions.");
          }
          return images;
        },
      ),
    );
    this.attackVfxFrames = attackFrames;
    this.downAttackVfxFrames = downAttackFrames;
    this.upAttackVfxFrames = upAttackFrames;
  }

  async loadHitSparkVfx() {
    const frames = await Promise.all(
      HIT_SPARK_VFX_FRAME_URLS.map(async (url) => {
        const image = await this.loadImage(url, "hit spark visual effect frame");
        await image.decode();
        if (
          image.naturalWidth !== HIT_SPARK_VFX_SHEET.frameSize ||
          image.naturalHeight !== HIT_SPARK_VFX_SHEET.frameSize
        ) {
          throw new Error("Hit spark visual effect frames have invalid dimensions.");
        }
        return image;
      }),
    );
    this.hitSparkVfxFrames = frames;
  }

  async loadBloodSplatVfx() {
    const frames = await Promise.all(
      BLOOD_SPLAT_VFX_FRAME_URLS.map(async (url) => {
        const image = await this.loadImage(url, "blood splat visual effect frame");
        await image.decode();
        if (
          image.naturalWidth !== BLOOD_SPLAT_VFX_SHEET.frameWidth ||
          image.naturalHeight !== BLOOD_SPLAT_VFX_SHEET.frameHeight
        ) {
          throw new Error("Blood splat visual effect frame has invalid dimensions.");
        }
        return image;
      }),
    );
    this.bloodSplatVfxFrames = frames;
  }

  loadQuestTargetSprites(targets) {
    const urls = [
      ...new Set(
        targets.flatMap(({ spriteUrl, revealSpriteUrl, collectSpriteUrl }) =>
          [spriteUrl, revealSpriteUrl, collectSpriteUrl].filter(Boolean),
        ),
      ),
    ];
    return Promise.all(
      urls.map(async (url) => {
        const image = await this.loadImage(url, "quest target sprite");
        const matchingTargets = targets.filter((target) => target.spriteUrl === url);
        const revealTargets = targets.filter((target) => target.revealSpriteUrl === url);
        const collectTargets = targets.filter((target) => target.collectSpriteUrl === url);
        for (const target of matchingTargets) {
          if (
            target.frameWidth * target.frameCount > image.width ||
            target.frameHeight > image.height
          ) {
            throw new Error(`Quest target sprite has invalid frame dimensions: ${url}`);
          }
        }
        for (const target of revealTargets) {
          const rows = Math.ceil(target.revealFrameCount / target.revealFrameColumns);
          if (
            target.revealFrameWidth * target.revealFrameColumns > image.width ||
            target.revealFrameHeight * rows > image.height
          ) {
            throw new Error(`Quest target reveal sprite has invalid frame dimensions: ${url}`);
          }
        }
        for (const target of collectTargets) {
          const rows = Math.ceil(target.collectFrameCount / target.collectFrameColumns);
          if (
            target.collectFrameWidth * target.collectFrameColumns > image.width ||
            target.collectFrameHeight * rows > image.height
          ) {
            throw new Error(`Quest target collection sprite has invalid frame dimensions: ${url}`);
          }
        }
        this.questTargetSprites ||= new Map();
        this.questTargetSprites.set(url, image);
      }),
    );
  }

  async loadScorpionSprite() {
    if (this.scorpionWalkSprite) return;
    const entries = await Promise.all([
      [this.loadImage(SCORPION_WALK_SPRITE_URL, "World 1 scorpion walk sprite"), "walk"],
      [this.loadImage(SCORPION_DAMAGE_SPRITE_URL, "World 1 scorpion damage sprite"), "damage"],
      [this.loadImage(SCORPION_EXPLODE_SPRITE_URL, "World 1 scorpion explode sprite"), "explode"],
    ].map(async ([promise, name]) => {
      const image = await promise;
      await image.decode();
      return [name, image];
    }));
    const sprites = Object.fromEntries(entries);
    for (const [name, image] of entries) {
      if (
        image.naturalWidth !== 2688 ||
        image.naturalHeight !== 1512
      ) {
        throw new Error(`Scorpion ${name} sprite sheet has invalid dimensions.`);
      }
    }
    this.scorpionWalkSprite = {
      walk: {
        image: sprites.walk,
        frameWidth: 2688 / SCORPION_WALK_ANIMATION.columns,
        frameHeight: 1512 / SCORPION_WALK_ANIMATION.rows,
      },
      damage: {
        image: sprites.damage,
        frameWidth: 2688 / SCORPION_WALK_ANIMATION.columns,
        frameHeight: 1512 / SCORPION_WALK_ANIMATION.rows,
      },
      explode: {
        image: sprites.explode,
        frameWidth: 2688 / SCORPION_WALK_ANIMATION.columns,
        frameHeight: 1512 / SCORPION_WALK_ANIMATION.rows,
      },
    };
  }

  async loadAncientEnemySprites() {
    const families = [
      ["jackal", JACKAL_SPRITE_URLS],
      ["scarab", SCARAB_SPRITE_URLS],
    ];
    for (const [name, urls] of families) {
      const entries = await Promise.all(
        Object.entries(urls).map(async ([state, url]) => {
          const image = await this.loadImage(
            url,
            `World 1 ${name} ${state} sprite`,
          );
          await image.decode();
          if (
            image.naturalWidth !== 2688 ||
            image.naturalHeight !== 1512
          ) {
            throw new Error(`${name} ${state} sprite sheet has invalid dimensions.`);
          }
          return [
            state,
            {
              image,
              frameWidth:
                2688 / ANCIENT_ENEMY_ANIMATION.columns,
              frameHeight:
                1512 / ANCIENT_ENEMY_ANIMATION.rows,
            },
          ];
        }),
      );
      this[`${name}Sprites`] = Object.fromEntries(entries);
    }
  }

  async loadRoom3Assets() {
    const animationNames = Object.keys(ROOM3_BOSS_SPRITE_ANIMATIONS);
    const [animationImages] = await Promise.all([
      Promise.all([
        ...animationNames.map((name) =>
          this.loadImage(ROOM3_BOSS_SPRITE_SHEET_URLS[name], name),
        ),
      ]),
      this.bossHealthHUD.preload(),
    ]);
    await Promise.all(animationImages.map((image) => image.decode()));

    this.room3BossAnimationSprites = new Map(
      animationNames.map((name, index) => {
        const animation = ROOM3_BOSS_SPRITE_ANIMATIONS[name];
        const image = animationImages[index];
        if (
          animation.frameWidth * animation.columns + animation.trailingRight !==
            image.naturalWidth ||
          animation.frameHeight * animation.rows + animation.trailingBottom !==
            image.naturalHeight ||
          animation.frameCount !== animation.columns * animation.rows ||
          animation.bottomPadding.length !== animation.frameCount ||
          animation.frameOffsetsX.length !== animation.frameCount
        ) {
          throw new Error(`Mataha Guardian sprite sheet has invalid dimensions: ${name}`);
        }
        return [
          name,
          {
            ...animation,
            image,
          },
        ];
      }),
    );
  }

  async loadRoom1Background() {
    const image = await this.loadImage(ROOM1_BACKGROUND_URL, "Room 01 background");
    await image.decode();
    this.room1BackgroundImage = image;
  }

  async loadBreakableAnimation() {
    if (this.breakableAnimation) return;
    const image = await this.loadImage(
      BREAKABLE_ANIMATION_URL,
      "stone wall destruction animation",
    );
    await image.decode();
    if (
      image.naturalWidth !==
        BREAKABLE_ANIMATION.columns * BREAKABLE_ANIMATION.frameWidth +
          BREAKABLE_ANIMATION.trailingRight ||
      image.naturalHeight !==
        (BREAKABLE_ANIMATION.frameCount / BREAKABLE_ANIMATION.columns) *
          BREAKABLE_ANIMATION.frameHeight
    ) {
      throw new Error("Stone wall destruction sprite sheet has invalid dimensions.");
    }
    this.breakableAnimation = { image, ...BREAKABLE_ANIMATION };
  }

  loadImage(url, assetName) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error(`Could not load ${assetName}: ${url}`));
      image.src = url;
    });
  }

  resize() {
    const bounds = this.canvas.getBoundingClientRect();
    const pixelRatio = window.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));

    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }

    const scale = height / this.logicalHeight;
    this.logicalWidth = width / scale;
    this.context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  render(
    player,
    tiledMap,
    camera,
    worldBounds,
    climbables,
    time,
    discoveredQuestTargets,
    worldState = {},
  ) {
    const context = this.context;
    const scale = this.canvas.height / this.logicalHeight;
    const players = worldState.players || [player];
    const views = worldState.cameraViews || [{
      camera,
      viewport: {
        x: 0,
        y: 0,
        width: this.logicalWidth,
        height: this.logicalHeight,
      },
    }];
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.fillStyle = "#131209";
    context.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    for (const view of views) {
      const { camera: viewCamera, viewport: screenViewport } = view;
      const viewportWidth = screenViewport.width / viewCamera.zoom;
      const viewportHeight = screenViewport.height / viewCamera.zoom;
      const marginX = viewportWidth * TILE_CULL_MARGIN_RATIO;
      const marginY = viewportHeight * TILE_CULL_MARGIN_RATIO;
      const worldViewport = {
        left: viewCamera.x - marginX,
        top: viewCamera.y - marginY,
        right: viewCamera.x + viewportWidth + marginX,
        bottom: viewCamera.y + viewportHeight + marginY,
      };
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.save();
      context.beginPath();
      context.rect(
        screenViewport.x,
        screenViewport.y,
        screenViewport.width,
        screenViewport.height,
      );
      context.clip();
      context.fillStyle = "#131209";
      context.fillRect(
        screenViewport.x,
        screenViewport.y,
        screenViewport.width,
        screenViewport.height,
      );
      this.renderSkyBackground(screenViewport);
      const survivalBackgroundLayer = tiledMap.layers.find(
        (layer) =>
          layer.type === "imagelayer" &&
          layer.visible !== false &&
          layer.name.toLowerCase() === "survivalbackground",
      );
      if (survivalBackgroundLayer) {
        this.renderFixedBackground(
          tiledMap.images.get(survivalBackgroundLayer.imageUrl),
          screenViewport,
        );
      }
      if (
        !survivalBackgroundLayer &&
        (tiledMap.roomId === 1 || tiledMap.roomId === 2) &&
        tiledMap.worldId === "world-01-mataha"
      ) {
        this.renderFixedBackground(this.room1BackgroundImage, screenViewport);
      }

      context.save();
      context.translate(screenViewport.x, screenViewport.y);
      context.scale(viewCamera.zoom, viewCamera.zoom);
      context.translate(-viewCamera.x, -viewCamera.y);
      context.beginPath();
      context.rect(
        worldBounds.left,
        worldBounds.top,
        worldBounds.right - worldBounds.left,
        worldBounds.bottom - worldBounds.top,
      );
      context.clip();
      this.renderMatahaBackdrops(tiledMap);
      this.renderMap(
        tiledMap,
        time,
        discoveredQuestTargets,
        worldState,
        false,
        worldViewport,
      );
      for (const currentPlayer of players) {
        this.renderJumpLaunchVfx(time, currentPlayer);
      }
      if (tiledMap.worldId) this.renderMatahaWorld(tiledMap, worldState);
      for (const ladder of climbables) this.renderLadder(ladder);
      if (tiledMap.worldId) this.renderMatahaEncounters(worldState.enemies || [], worldState);
      for (const currentPlayer of players) this.renderPlayer(currentPlayer, time);
      this.renderBloodSplatVfx(time);
      if (this.showMovementDebug) {
        for (const currentPlayer of players) this.renderPlayerMovementDebug(currentPlayer);
      }
      for (const currentPlayer of players) this.renderAttackVfx(time, currentPlayer);
      this.renderHitSparkVfx(time);
      this.renderMap(
        tiledMap,
        time,
        discoveredQuestTargets,
        worldState,
        true,
        worldViewport,
      );
      if (worldState.doorPrompt) this.renderDoorPrompt(worldState.doorPrompt);
      if (this.showCollisionBoxes) {
        for (const currentPlayer of players) {
          this.renderCollisionBoxes(
            currentPlayer,
            tiledMap,
            climbables,
            discoveredQuestTargets,
            worldState.collisionRects,
            worldState.enemies,
          );
        }
      }
      context.restore();
      context.restore();
    }
    if (worldState.splitScreen) {
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.fillStyle = "rgba(255, 250, 240, 0.72)";
      context.fillRect(this.logicalWidth / 2 - 1, 0, 2, this.logicalHeight);
    }
    if (tiledMap.worldId) {
      this.renderBossStatus(worldState.enemies || [], worldState.bossEncounter);
    }
  }

  renderFixedBackground(image, viewport = {
    x: 0,
    y: 0,
    width: this.logicalWidth,
    height: this.logicalHeight,
  }) {
    if (!image) return;

    const scale = Math.max(
      viewport.width / image.width,
      viewport.height / image.height,
    );
    const width = image.width * scale;
    const height = image.height * scale;
    this.context.drawImage(
      image,
      viewport.x + (viewport.width - width) / 2,
      viewport.y + (viewport.height - height) / 2,
      width,
      height,
    );
  }

  renderCharacterPreview(player) {
    const scale = this.canvas.height / this.logicalHeight;
    this.context.setTransform(scale, 0, 0, scale, 0, 0);
    this.context.clearRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.renderPlayer(player);
  }

  destroy() {
    this.resizeObserver.disconnect();
  }

  renderCollisionBoxes(
    player,
    tiledMap,
    climbables,
    discoveredQuestTargets,
    collisionRects,
    enemies = [],
  ) {
    const context = this.context;
    context.save();
    context.lineWidth = 2;

    context.strokeStyle = "#ff3b4e";
    for (const rect of collisionRects || tiledMap.collisionRects) {
      if (rect.points) {
        context.beginPath();
        context.moveTo(rect.points[0].x, rect.points[0].y);
        for (const point of rect.points.slice(1)) {
          context.lineTo(point.x, point.y);
        }
        context.closePath();
        context.stroke();
        continue;
      }
      context.strokeRect(rect.x, rect.y, rect.width, rect.height);
    }

    context.strokeStyle = "#ff9d42";
    for (const hazard of tiledMap.hazards) {
      const polygons = hazard.polygons || (hazard.points ? [hazard.points] : null);
      if (polygons) {
        for (const points of polygons) {
          context.beginPath();
          context.moveTo(points[0].x, points[0].y);
          for (const point of points.slice(1)) {
            context.lineTo(point.x, point.y);
          }
          context.closePath();
          context.stroke();
        }
        continue;
      }
      context.strokeRect(hazard.x, hazard.y, hazard.width, hazard.height);
    }

    context.strokeStyle = "#36c5c0";
    for (const target of tiledMap.questTargets) {
      if (target.properties.collectibleClass === "GoldenKey") continue;
      if (target.properties.removeOnDiscovery && discoveredQuestTargets.has(target.targetId)) {
        continue;
      }
      context.strokeRect(target.x, target.y, target.width, target.height);
    }

    context.strokeStyle = "#aa88ff";
    for (const object of tiledMap.interactables) {
      context.strokeRect(object.x, object.y, object.width, object.height);
    }

    context.strokeStyle = "#ffffff";
    for (const box of player.getCollisionBoxes()) {
      context.strokeRect(box.x, box.y, box.width, box.height);
    }
    for (const ladder of climbables) {
      context.strokeStyle = "#55aaff";
      context.strokeRect(ladder.x, ladder.y, ladder.width, ladder.height);
    }
    for (const enemy of enemies) {
      if (enemy.active && enemy.enemyType === "Scorpion") {
        renderCollisionShape(context, getScorpionCollisionShape(enemy), "#ff3b4e");
      }
    }
    context.restore();
  }

  renderMatahaBackdrops(tiledMap) {
    const context = this.context;
    for (const region of tiledMap.regions) {
      const { color, label } = region.properties;
      const gradient = context.createLinearGradient(0, region.y, 0, region.y + region.height);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "#171613");
      context.fillStyle = gradient;
      context.fillRect(region.x, region.y, region.width, region.height);
      context.fillStyle = "rgba(255, 226, 166, 0.12)";
      context.fillRect(region.x, region.y, region.width, 4);
      context.font = "600 26px Georgia, serif";
      context.fillStyle = "rgba(255, 232, 183, 0.52)";
      context.fillText(label, region.x + 48, region.y + 62, region.width - 96);
    }
  }

  renderDoorPrompt(prompt) {
    const context = this.context;
    context.save();
    context.font = '600 26px "Mideltank", Georgia, serif';
    context.textAlign = "center";
    context.textBaseline = "bottom";
    context.lineWidth = 4;
    context.strokeStyle = "rgba(0, 0, 0, 0.9)";
    context.strokeText(prompt.text, prompt.x, prompt.y);
    context.fillStyle = prompt.color ?? "#d8c6ce";
    context.fillText(prompt.text, prompt.x, prompt.y);
    context.restore();
  }

  renderMatahaWorld(tiledMap, worldState) {
    const context = this.context;
    for (const decoration of tiledMap.decorations) {
      this.renderDecoration(decoration);
    }
    for (const object of tiledMap.interactables) {
      if (object.type !== "Switch") continue;
      const activated =
        object.properties.puzzleId &&
        worldState.solvedPuzzles?.has(object.properties.puzzleId);
      context.fillStyle = activated ? "#f4d36b" : "#7c6240";
      context.fillRect(object.x, object.y, object.width, object.height);
      context.fillStyle = activated ? "#fff0a6" : "#c2a16a";
      context.fillRect(object.x + object.width * 0.3, object.y + 8, object.width * 0.4, 12);
    }
    for (const checkpoint of tiledMap.checkpoints) {
      const active = checkpoint.id === worldState.activatedCheckpointId;
      context.fillStyle = active ? "#75e0c3" : "#a8874e";
      context.beginPath();
      context.moveTo(checkpoint.x + checkpoint.width / 2, checkpoint.y);
      context.lineTo(checkpoint.x + checkpoint.width, checkpoint.y + checkpoint.height / 3);
      context.lineTo(checkpoint.x + checkpoint.width / 2, checkpoint.y + checkpoint.height * 2 / 3);
      context.lineTo(checkpoint.x, checkpoint.y + checkpoint.height / 3);
      context.closePath();
      context.fill();
      context.fillStyle = "#f4dda1";
      context.fillRect(checkpoint.x + checkpoint.width / 2 - 4, checkpoint.y + 18, 8, 24);
    }
  }

  renderDecoration(decoration) {
    const context = this.context;
    const { x, y, width, height, properties } = decoration;
    const color = properties.color || "#b18d5c";
    context.fillStyle = color;

    if (properties.style === "pillar") {
      context.fillRect(x + width * 0.25, y, width * 0.5, height);
      context.fillRect(x, y, width, 14);
      context.fillRect(x, y + height - 14, width, 14);
    } else if (properties.style === "obelisk") {
      context.fillRect(x + width * 0.2, y + 20, width * 0.6, height - 20);
      context.beginPath();
      context.moveTo(x, y + 22);
      context.lineTo(x + width / 2, y);
      context.lineTo(x + width, y + 22);
      context.closePath();
      context.fill();
    } else if (properties.style === "arch") {
      context.fillRect(x, y + height * 0.35, width * 0.2, height * 0.65);
      context.fillRect(x + width * 0.8, y + height * 0.35, width * 0.2, height * 0.65);
      context.fillRect(x, y + height * 0.25, width, height * 0.14);
    } else if (properties.style === "glyph") {
      context.strokeStyle = color;
      context.lineWidth = 5;
      for (let index = 0; index < 4; index += 1) {
        const glyphX = x + 12 + index * (width - 24) / 3;
        context.beginPath();
        context.moveTo(glyphX, y + 8);
        context.lineTo(glyphX, y + height - 8);
        context.lineTo(glyphX + 14, y + height / 2);
        context.stroke();
      }
    } else {
      context.fillRect(x + width * 0.1, y + height * 0.25, width * 0.8, height * 0.75);
      context.fillStyle = "rgba(24, 21, 17, 0.5)";
      context.fillRect(x + width * 0.2, y + height * 0.42, width * 0.18, height * 0.17);
      context.fillRect(x + width * 0.62, y + height * 0.42, width * 0.18, height * 0.17);
    }
  }

  renderMatahaEncounters(enemies, worldState = {}) {
    const context = this.context;
    for (const enemy of enemies) {
      if (!enemy.active) continue;
      if (enemy.isRoom3Boss) {
        this.renderRoom3Boss(context, enemy);
        this.renderRoom3BossProjectiles(context, enemy);
        if (this.showCollisionBoxes) {
          renderCollisionShape(context, getRoom3BossCollisionShape(enemy), "#ff3b4e");
          renderCollisionShape(context, getRoom3BossAttackHitbox(enemy), "#f6ca52");
          for (const volley of enemy.projectiles) {
            for (const projectile of volley.members || [volley]) {
              renderCollisionShape(
                context,
                getRoom3BossBandageProjectileHitbox(projectile),
                "#69f4ed",
              );
            }
          }
        }
        continue;
      }
      const sprite = this.matahaSprites?.get(enemy.enemyType);
      if (enemy.enemyType === "Guardian") renderGuardianEnemy(context, enemy, sprite);
      else if (enemy.enemyType === "Scorpion") {
        renderScorpionEnemy(context, enemy, this.scorpionWalkSprite);
      } else if (enemy.enemyType === "Jackal") {
        renderJackalEnemy(context, enemy, this.jackalSprites);
      } else if (enemy.enemyType === "Scarab") {
        renderScarabEnemy(context, enemy, this.scarabSprites);
      } else {
        throw new Error(`Unsupported Mataha enemy type: ${enemy.enemyType}`);
      }
    }
  }

  renderRoom3BossProjectiles(context, boss) {
    const animation = this.room3BossAnimationSprites.get(
      ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION,
    );
    if (!animation && boss.projectiles.length > 0) {
      throw new Error("Mataha Guardian bandage projectile sprite is not loaded.");
    }
    if (!animation) return;

    for (const volley of boss.projectiles) {
      for (const projectile of volley.members || [volley]) {
        const frameIndex = getRoom3BossProjectileAnimationFrame(projectile);
        const sourceX = (frameIndex % animation.columns) * animation.frameWidth;
        const sourceY =
          Math.floor(frameIndex / animation.columns) * animation.frameHeight;
        const angle = Math.atan2(projectile.vy, projectile.vx);
        const motion = getAnimationMotion({
          state: "active",
          time: projectile.animationTime || boss.animationTime,
          frameCount: animation.frameCount,
          fps: animation.fps,
          loop: animation.loop,
        });

        context.save();
        context.translate(projectile.x, projectile.y);
        context.rotate(angle);
        context.scale(motion.scaleX, motion.scaleY);
        context.drawImage(
          animation.image,
          sourceX,
          sourceY,
          animation.frameWidth,
          animation.frameHeight,
          -96,
          -54,
          192,
          108,
        );
        context.restore();
      }
    }
  }

  renderRoom3Boss(context, boss) {
    // Boss attack/warning fields stay active for gameplay but are not drawn.
    // Use F3 debug collision view to inspect hitboxes when needed.

    const guardianAnimationName = getRoom3BossGuardianAnimationName(boss);
    if (guardianAnimationName) {
      const animation = this.room3BossAnimationSprites.get(guardianAnimationName);
      if (!animation) {
        throw new Error(`Mataha Guardian sprite sheet is not loaded: ${guardianAnimationName}`);
      }
      const frameIndex = getRoom3BossGuardianAnimationFrame(
        boss,
        guardianAnimationName,
      );
      const sourceX = (frameIndex % animation.columns) * animation.frameWidth;
      const sourceY =
        Math.floor(frameIndex / animation.columns) * animation.frameHeight;
      const sourceHeight =
        animation.frameHeight - animation.bottomPadding[frameIndex];
      const scale =
        ROOM3_BOSS_RENDER_HEIGHT /
        (animation.scaleFrameHeight || animation.frameHeight);
      const frameOffsetX = (animation.frameOffsetsX?.[frameIndex] || 0) * scale;
      const displayWidth = animation.frameWidth * scale;
      const displayHeight = sourceHeight * scale;
      const centerX = boss.x + boss.width / 2;
      const groundY = boss.y + boss.height;
      const damageFlashAlpha =
        boss.state === ROOM3_BOSS_STATE.DAMAGED ||
        boss.state === ROOM3_BOSS_STATE.DEFEATED
          ? Math.max(0, 1 - boss.stateTime / 0.18) * 0.9
          : 0;
      const motionState =
        boss.state === ROOM3_BOSS_STATE.DAMAGED
          ? "damage"
          : boss.state === ROOM3_BOSS_STATE.DEFEATED
            ? "death"
            : boss.attackPhase === "preparation"
              ? "preparation"
              : boss.attackPhase === "active"
                ? "active"
                : boss.attackPhase === "recovery"
                  ? "recovery"
                  : "idle";
      const motion =
        guardianAnimationName === "mataha-guardian-awakening"
          ? { scaleX: 1, scaleY: 1, rotation: 0, offsetX: 0, offsetY: 0 }
          : getAnimationMotion({
              state: motionState,
              time: boss.stateTime || boss.animationTime,
              frameCount: animation.frameCount,
              fps: animation.fps,
              loop: animation.loop,
            });

      context.save();
      context.translate(centerX + motion.offsetX, groundY + motion.offsetY);
      context.rotate(motion.rotation);
      context.scale((boss.direction || 1) * motion.scaleX, motion.scaleY);
      context.drawImage(
        animation.image,
        sourceX,
        sourceY,
        animation.frameWidth,
        sourceHeight,
        -displayWidth / 2 + frameOffsetX,
        -displayHeight,
        displayWidth,
        displayHeight,
      );
      if (damageFlashAlpha > 0) {
        context.globalAlpha = damageFlashAlpha;
        context.filter = "brightness(0) invert(1)";
        context.shadowColor = "#fff";
        context.shadowBlur = 28;
        context.drawImage(
          animation.image,
          sourceX,
          sourceY,
          animation.frameWidth,
          sourceHeight,
          -displayWidth / 2 + frameOffsetX,
          -displayHeight,
          displayWidth,
          displayHeight,
        );
      }
      context.restore();
      if (typeof this.renderRoom3BossAIDebugOverlay === "function") {
        this.renderRoom3BossAIDebugOverlay(context, boss);
      }
      return;
    }

    const animationName = getRoom3BossPlayerAnimationName(boss);
    const animation = PLAYER_ANIMATIONS["character-one"][animationName];
    const sprite = this.playerSprites.get(animation.assetUrl);
    if (!sprite) {
      throw new Error(`Niro boss animation sprite is not loaded: ${animation.assetUrl}`);
    }
    const frameIndex = getRoom3BossAnimationFrame(boss);
    const [sourceX, sourceY, sourceWidth, sourceHeight] = animation.frames[frameIndex];
    const displayHeight = 360;
    const scale = displayHeight / sourceHeight;
    const displayWidth = sourceWidth * scale;
    const centerX = boss.x + boss.width / 2;
    const groundY = boss.y + boss.height;
    const motion = getAnimationMotion({
      state: animationName,
      time: boss.animationTime,
      frameCount: animation.frames.length,
      fps: animation.fps,
      loop: animation.loop,
    });

    context.save();
    context.translate(centerX + motion.offsetX, groundY + motion.offsetY);
    context.rotate(motion.rotation);
    context.scale((boss.direction || 1) * motion.scaleX, motion.scaleY);
    context.drawImage(
      sprite,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      -displayWidth / 2,
      -displayHeight,
      displayWidth,
      displayHeight,
    );
    context.restore();

    if (typeof this.renderRoom3BossAIDebugOverlay === "function") {
      this.renderRoom3BossAIDebugOverlay(context, boss);
    }
  }

  renderRoom3BossAIDebugOverlay(context, boss) {
    if (!boss.ai?.debugEnabled) return;
    const debugInfo = getRoom3BossAIDebugInfo(
      boss,
      boss.aiDebugPlayer || {
        x: boss.x,
        y: boss.y,
        width: 60,
        height: 100,
      },
    );
    if (debugInfo) this.renderBossAIDebug(context, boss, debugInfo);
  }

  renderBossAIDebug(context, boss, debugInfo) {
    const x = boss.x + boss.width / 2;
    const y = boss.y - 40;
    context.save();
    context.font = "11px monospace";
    context.fillStyle = "#00ff00";
    context.textAlign = "center";

    let lineY = y;
    const lineHeight = 14;

    if (debugInfo.predictor) {
    const p = debugInfo.predictor;
    context.fillText(`AI: ${p.recentActions?.join(" > ") || "learning"}`, x, lineY);
    lineY += lineHeight;
    if (p.prediction) {
      context.fillText(`Predict: ${p.prediction.action} (${p.prediction.confidence})`, x, lineY);
      lineY += lineHeight;
    }
    if (p.pendingCounter) {
      context.fillStyle = "#ffaa00";
      context.fillText(`Counter: ${p.pendingCounter.action} (${p.pendingCounter.confidence})`, x, lineY);
      lineY += lineHeight;
      context.fillStyle = "#00ff00";
    }
    context.fillText(`Timer: ${Math.max(0, p.reactionTimer).toFixed(0)}ms`, x, lineY);
    lineY += lineHeight;
    }

    if (debugInfo.aiming) {
    const a = debugInfo.aiming;
    context.fillText(`Aim: (${a.predictedPos.x}, ${a.predictedPos.y})`, x, lineY);
    lineY += lineHeight;
    context.fillText(`Vel: (${a.smoothedVelocity.x}, ${a.smoothedVelocity.y})`, x, lineY);
    }

    context.restore();
  }

  renderBossStatus(enemies, room3Boss) {
    const boss =
      room3Boss || enemies.find((enemy) => enemy.active && enemy.enemyType === "Guardian");
    if (!boss) return;
    const context = this.context;
    if (boss.isRoom3Boss) {
      const fightActive =
        boss.state === ROOM3_BOSS_STATE.FIGHTING ||
        boss.state === ROOM3_BOSS_STATE.ATTACKING ||
        boss.state === ROOM3_BOSS_STATE.DAMAGED;
      this.bossHealthHUD.render(
        context,
        this.logicalWidth,
        fightActive ? boss.timerRemaining : null,
      );
      return;
    }

    const width = 300;
    const x = (this.logicalWidth - width) / 2;
    context.fillStyle = "rgba(25, 18, 13, 0.86)";
    context.fillRect(x - 16, 24, width + 32, 48);
    context.fillStyle = "#f0d496";
    context.font = "bold 18px Georgia, serif";
    context.textAlign = "center";
    const bossLabel =
      boss.state === "telegraph"
        ? "THE GUARDIAN — PREPARE"
        : `THE GUARDIAN — ${boss.state.toUpperCase()}`;
    context.fillText(bossLabel, this.logicalWidth / 2, 42);
    context.fillStyle = "#5c3326";
    context.fillRect(x, 50, width, 10);
    context.fillStyle =
      boss.state === "recover" || boss.attackPhase === "recovery"
        ? "#f3d16a"
        : "#bd633e";
    context.fillRect(x, 50, width * boss.health / boss.maxHealth, 10);
    context.textAlign = "left";
  }

  renderSkyBackground(viewport = {
    x: 0,
    y: 0,
    width: this.logicalWidth,
    height: this.logicalHeight,
  }) {
    if (!this.skyBackground) return;

    const scale = Math.max(
      viewport.width / this.skyBackground.width,
      viewport.height / this.skyBackground.height,
    );
    const width = this.skyBackground.width * scale;
    const height = this.skyBackground.height * scale;
    this.context.drawImage(
      this.skyBackground,
      viewport.x + (viewport.width - width) / 2,
      viewport.y + (viewport.height - height) / 2,
      width,
      height,
    );
  }

  renderMap(
    tiledMap,
    time,
    discoveredQuestTargets,
    worldState,
    foreground = false,
    viewport,
  ) {
    const context = this.context;
    const map = tiledMap.data;

    for (const layer of tiledMap.layers) {
      if (layer.visible === false || layer.opacity === 0) continue;
      const playerForeground =
        layer.playerForeground ?? layer.name.toLowerCase() === "foreground";
      if (playerForeground !== foreground) continue;
      if (
        layer.type === "imagelayer" &&
        layer.name.toLowerCase() === "survivalbackground"
      ) {
        continue;
      }
      if (
        !foreground &&
        tiledMap.roomId === 1 &&
        tiledMap.worldId === "world-01-mataha" &&
        layer.name.toLowerCase() === "bg"
      ) {
        continue;
      }
      context.save();
      context.globalAlpha *= layer.opacity ?? 1;
      if (layer.type === "imagelayer" && layer.imageUrl) {
        const usesSharedBackground =
          tiledMap.roomId === 2 &&
          tiledMap.worldId === "world-01-mataha" &&
          layer.name.toLowerCase() === "bg";
        if (!usesSharedBackground) {
          const image = tiledMap.images.get(layer.imageUrl);
          context.drawImage(
            image,
            (layer.x || 0) * map.tilewidth + (layer.offsetx || 0),
            (layer.y || 0) * map.tileheight + (layer.offsety || 0),
          );
        }
      } else if (layer.type === "tilelayer") {
        for (const tile of layer.tiles) {
          if (isTileVisible(tile, viewport)) this.drawTiledTile(tiledMap, tile);
        }
      } else if (layer.type === "objectgroup") {
        for (const tile of layer.tileObjects) {
          if (isTileVisible(tile, viewport)) {
            this.drawTiledTile(tiledMap, tile, time);
          }
        }
        if (layer.name === "QuestTargets") {
          this.renderQuestTargets(
            tiledMap.questTargets,
            time,
            discoveredQuestTargets,
            worldState,
          );
        }
      }
      context.restore();
    }
  }

  renderQuestTargets(targets, time, discoveredQuestTargets, worldState = {}) {
    if (!this.questTargetSprites) return;

    const context = this.context;
    for (const target of targets) {
      const discovered = discoveredQuestTargets.has(target.targetId);
      const collecting =
        target.collectSpriteUrl &&
        Number.isFinite(target.collectAnimationStartedAt);
      const collectionComplete =
        collecting &&
        time - target.collectAnimationStartedAt >=
          (target.collectFrameCount / target.collectFrameRate) * 1000;
      if (
        (target.properties.hiddenUntilDiscovered && !discovered) ||
        (target.properties.removeOnDiscovery &&
          discovered &&
          (!collecting || collectionComplete)) ||
        (target.properties.requiresBossDefeated && !worldState.bossDefeated)
      ) {
        continue;
      }
      const hasRevealSheet = !collecting && Boolean(target.revealSpriteUrl);
      const revealing = hasRevealSheet && !target.revealComplete;
      const spriteUrl = collecting
        ? target.collectSpriteUrl
        : hasRevealSheet
          ? target.revealSpriteUrl
          : target.spriteUrl;
      const image = this.questTargetSprites.get(spriteUrl);
      if (!image) continue;

      const frame = collecting
        ? Math.min(
            target.collectFrameCount - 1,
            Math.floor(
              ((time - target.collectAnimationStartedAt) * target.collectFrameRate) /
                1000,
            ),
          )
        : hasRevealSheet
          ? revealing
            ? Math.min(
                target.revealFrameCount - 1,
                Math.floor(
                  ((time - target.revealStartedAt) * target.revealFrameRate) / 1000,
                ),
              )
            : target.revealFrameCount - 1
          : target.frameCount > 1 && target.frameRate > 0
            ? Math.floor((time * target.frameRate) / 1000) % target.frameCount
            : 0;
      const sourceWidth = collecting
        ? target.collectFrameWidth
        : hasRevealSheet
          ? target.revealFrameWidth
          : target.frameWidth;
      const sourceHeight = collecting
        ? target.collectFrameHeight
        : hasRevealSheet
          ? target.revealFrameHeight
          : target.frameHeight;
      const columns = collecting
        ? target.collectFrameColumns
        : hasRevealSheet
          ? target.revealFrameColumns
          : target.frameCount;
      const sourceX = (frame % columns) * sourceWidth;
      const sourceY = collecting || hasRevealSheet
        ? Math.floor(frame / columns) * sourceHeight
        : 0;
      const scale = target.properties.fitSprite
        ? Math.min(target.width / sourceWidth, target.height / sourceHeight)
        : null;
      const drawWidth = scale === null ? target.width : sourceWidth * scale;
      const drawHeight = scale === null ? target.height : sourceHeight * scale;
      const floatOffset =
        !revealing && !collecting && target.properties.float
          ? Math.sin((time * ANIMATION_SPEED_MULTIPLIER) / 300) * 8
          : 0;
      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        target.x + (target.width - drawWidth) / 2,
        target.y + (target.height - drawHeight) / 2 + floatOffset,
        drawWidth,
        drawHeight,
      );
    }
  }

  drawTiledTile(tiledMap, tile, time = 0) {
    const context = this.context;
    const { tileset } = tile;
    let image = tiledMap.images.get(tileset.imageUrl);
    let sourceWidth = tileset.tilewidth;
    let sourceHeight = tileset.tileheight;
    let sourceX =
      tileset.margin + (tile.tileId % tileset.columns) * (tileset.tilewidth + tileset.spacing);
    let sourceY =
      tileset.margin + Math.floor(tile.tileId / tileset.columns) * (tileset.tileheight + tileset.spacing);
    if (tile.breakable && tile.animationStartedAt !== null) {
      const animation = this.breakableAnimation;
      if (!animation) {
        throw new Error("Stone wall destruction animation was not loaded before rendering.");
      }
      const elapsed = Math.max(0, time - tile.animationStartedAt);
      const frameIndex = Math.floor(elapsed / animation.frameDuration);
      if (tile.health === 0 && frameIndex >= tile.animationFrameCount) return;
      if (frameIndex < tile.animationFrameCount) {
        image = animation.image;
        sourceWidth = animation.frameWidth;
        sourceHeight = animation.frameHeight;
        sourceX = (frameIndex % animation.columns) * sourceWidth;
        sourceY = Math.floor(frameIndex / animation.columns) * sourceHeight;
      }
    }

    context.save();
    if (tile.objectOrigin) {
      context.translate(tile.objectOrigin.x, tile.objectOrigin.y);
      if (tile.rotation) context.rotate((tile.rotation * Math.PI) / 180);
      context.translate(
        tile.x + tile.width / 2 - tile.objectOrigin.x,
        tile.y + tile.height / 2 - tile.objectOrigin.y,
      );
    } else {
      context.translate(tile.x + tile.width / 2, tile.y + tile.height / 2);
      if (tile.rotation) context.rotate((tile.rotation * Math.PI) / 180);
    }
    if (tile.flipDiagonal) {
      context.rotate(Math.PI / 2);
      context.scale(-1, 1);
    }
    if (tile.flipHorizontal) context.scale(-1, 1);
    if (tile.flipVertical) context.scale(1, -1);
    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      -tile.width / 2,
      -tile.height / 2,
      tile.width,
      tile.height,
    );
    context.restore();
  }

  renderLadder(ladder) {
    const context = this.context;
    const railInset = 12;
    context.fillStyle = "#795b38";
    context.fillRect(ladder.x + railInset, ladder.y, 7, ladder.height);
    context.fillRect(ladder.x + ladder.width - railInset - 7, ladder.y, 7, ladder.height);
    context.fillStyle = "#b08a55";
    for (let y = ladder.y + 16; y < ladder.y + ladder.height; y += 32) {
      context.fillRect(ladder.x + railInset, y, ladder.width - railInset * 2, 5);
    }
  }

  renderPlayer(player, time = 0) {
    if (!this.playerSprite) return;

    const animation = getPlayerAnimation(
      player.animation,
      player.health,
      player.characterId || "character-one",
    );
    const sprite = this.playerSprites.get(animation.assetUrl) || this.playerSprite;
    const frameCount = animation.totalFrames || animation.frames.length;
    const frameIndex = animation.loop
      ? Math.floor(player.animationTime * animation.fps) % frameCount
      : Math.min(
          Math.floor(player.animationTime * animation.fps),
          frameCount - 1,
        );
    const [sourceX, sourceY, sourceWidth, sourceHeight] =
      animation.frames[frameIndex];
    const height = player.height * PLAYER_RENDER_SCALE;
    const width = height * (sourceWidth / sourceHeight);
    const centerX = (player.renderX ?? player.x) + player.width / 2;
    const bottomY = (player.renderY ?? player.y) + player.height;
    const overshoot = getNiroAnimationOvershoot(
      player,
      player.animation,
      player.animationTime,
      animation,
    );
    const {
      scaleX = 1,
      scaleY = 1,
      rotation = 0,
      offsetX = 0,
      offsetY = 0,
    } = overshoot;

    const context = this.context;
    this.renderHealingEffect(player);
    this.renderAirDashVfx(player, time);
    this.renderFootstepPuffs(player, time);
    context.save();
    if (player.characterId === "character-one") {
      context.translate(centerX + offsetX, bottomY + offsetY);
      context.rotate(rotation);
      context.scale(player.facing * scaleX, scaleY);
    } else {
      context.translate(centerX, bottomY - height / 2);
      context.scale(player.facing, 1);
    }
    if (player.damageTime > 0 || player.invulnerabilityTime > 0) {
      context.filter = "sepia(1) saturate(8) hue-rotate(-35deg)";
      const flickerTime = player.invulnerabilityTime || player.damageTime;
      context.globalAlpha = Math.floor(flickerTime * 16) % 2 ? 0.45 : 1;
    } else {
      context.filter = getCustomizationFilter(player.customization);
    }
    context.drawImage(
      sprite,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      -width / 2,
      player.characterId === "character-one" ? -height : -height / 2,
      width,
      height,
    );
    context.restore();
    if (this.showCollisionBoxes) {
      renderCollisionShape(
        context,
        getPlayerSwordCollisionShape(player),
        "#4cf0c4",
      );
    }
  }

  renderPlayerMovementDebug(player) {
    const info = player.getMovementDebugInfo();
    const x = player.x - 12;
    const y = player.y - 72;
    const lines = [
      `state: ${info.state}`,
      `velocity: ${info.velocityX.toFixed(0)}, ${info.velocityY.toFixed(0)}`,
      `grounded: ${info.grounded}`,
      `coyote/buffer: ${info.coyoteTicks}/${info.jumpBufferTicks}`,
      `air dash: ${info.dashAvailable}`,
      `double jump: ${info.doubleJumpAvailable}`,
    ];
    const context = this.context;
    context.save();
    context.font = "12px monospace";
    context.textBaseline = "top";
    context.fillStyle = "rgba(12, 14, 18, 0.85)";
    context.fillRect(x, y, 190, lines.length * 16 + 8);
    context.fillStyle = "#b8ffcf";
    lines.forEach((line, index) => {
      context.fillText(line, x + 6, y + 4 + index * 16);
    });
    context.restore();
  }

  renderHealingEffect(player) {
    if (player.animation !== "heal") return;
    if (!this.healingVfxImage) {
      throw new Error("Healing visual effect was not loaded before rendering.");
    }

    const frameIndex =
      Math.floor(player.animationTime * HEALING_VFX_SHEET.frameRate) %
      HEALING_VFX_SHEET.frameCount;
    const sourceX =
      (frameIndex % HEALING_VFX_SHEET.columns) * HEALING_VFX_SHEET.frameWidth;
    const sourceY =
      Math.floor(frameIndex / HEALING_VFX_SHEET.columns) *
      HEALING_VFX_SHEET.frameHeight;
    const size = player.height * 2.5;
    const centerX = (player.renderX ?? player.x) + player.width / 2;
    const bottomY = (player.renderY ?? player.y) + player.height;
    const context = this.context;

    context.save();
    context.globalAlpha *= 0.8;
    context.drawImage(
      this.healingVfxImage,
      sourceX,
      sourceY,
      HEALING_VFX_SHEET.frameWidth,
      HEALING_VFX_SHEET.frameHeight,
      centerX - size / 2,
      bottomY - size * HEALING_VFX_SHEET.groundAnchorY,
      size,
      size,
    );
    context.restore();
  }

  renderAirDashVfx(player, time) {
    const isAirDashing = player.animation === "airdash";
    if (isAirDashing && !this.wasAirDashing) {
      this.airDashVfxStartTime = time;
    }
    this.wasAirDashing = isAirDashing;

    if (this.airDashVfxStartTime === null) return;
    const elapsed = time - this.airDashVfxStartTime;
    const duration =
      AIR_DASH_VFX_SHEET.frameCount * AIR_DASH_VFX_SHEET.frameDuration;
    if (elapsed < 0 || elapsed >= duration) {
      this.airDashVfxStartTime = null;
      return;
    }
    if (this.airDashVfxFrames.length !== AIR_DASH_VFX_SHEET.frameCount) {
      throw new Error("Air dash visual effect was not loaded before rendering.");
    }

    const frameIndex = Math.floor(elapsed / AIR_DASH_VFX_SHEET.frameDuration);
    const frame = this.airDashVfxFrames[frameIndex];
    const scale = (player.height * PLAYER_RENDER_SCALE) /
      AIR_DASH_VFX_SHEET.frameHeight;
    const centerX = (player.renderX ?? player.x) + player.width / 2;
    const centerY = (player.renderY ?? player.y) + player.height / 2;
    const context = this.context;

    context.save();
    context.globalAlpha *= 0.9;
    context.imageSmoothingEnabled = false;
    context.translate(centerX, centerY);
    context.scale(player.facing, 1);
    context.drawImage(
      frame,
      -AIR_DASH_VFX_SHEET.pivotX * scale,
      -AIR_DASH_VFX_SHEET.pivotY * scale,
      AIR_DASH_VFX_SHEET.frameWidth * scale,
      AIR_DASH_VFX_SHEET.frameHeight * scale,
    );
    context.restore();
  }

  renderFootstepPuffs(player, time) {
    const isWalking =
      player.grounded &&
      Math.abs(player.velocityX) > 20 &&
      (player.animation === "walk" || player.animation === "run");

    if (isWalking) {
      const animation = getPlayerAnimation(
        player.animation,
        player.health,
        player.characterId,
      );
      const stepInterval =
        (animation.frames.length / 2 / animation.fps) * 1000;
      if (this.footstepAnimation !== player.animation) {
        this.footstepAnimation = player.animation;
        this.lastFootstepStep = Math.floor(
          (player.animationTime * 1000) / stepInterval,
        );
      }

      const step = Math.floor((player.animationTime * 1000) / stepInterval);
      if (step > this.lastFootstepStep) {
        if (!this.footstepVfxImage) {
          throw new Error("Footstep visual effect was not loaded before rendering.");
        }
        const side = this.nextFootstepSide;
        this.footstepPuffs.push({
          x:
            (player.renderX ?? player.x) +
            player.width * (side === 0 ? 0.25 : 0.75),
          y: (player.renderY ?? player.y) + player.height,
          facing: player.facing || 1,
          startTime: time,
        });
        this.nextFootstepSide = 1 - side;
        this.lastFootstepStep = step;
      }
    } else {
      this.footstepAnimation = null;
      this.lastFootstepStep = null;
    }

    const duration =
      FOOTSTEP_VFX_SHEET.frameCount * FOOTSTEP_VFX_SHEET.frameDuration;
    this.footstepPuffs = this.footstepPuffs.filter(
      (puff) => time - puff.startTime >= 0 && time - puff.startTime < duration,
    );
    if (this.footstepPuffs.length && !this.footstepVfxImage) {
      throw new Error("Footstep visual effect was not loaded before rendering.");
    }

    for (const puff of this.footstepPuffs) {
      const elapsed = time - puff.startTime;
      const frameIndex = Math.floor(
        elapsed / FOOTSTEP_VFX_SHEET.frameDuration,
      );
      const sourceX =
        (frameIndex % FOOTSTEP_VFX_SHEET.columns) *
        FOOTSTEP_VFX_SHEET.frameWidth;
      const sourceY =
        Math.floor(frameIndex / FOOTSTEP_VFX_SHEET.columns) *
        FOOTSTEP_VFX_SHEET.frameHeight;
      const scale =
        (player.height * 0.6) / FOOTSTEP_VFX_SHEET.frameHeight;
      const context = this.context;

      context.save();
      context.globalAlpha *= 0.85;
      context.imageSmoothingEnabled = false;
      context.translate(puff.x, puff.y);
      context.scale(puff.facing, 1);
      context.drawImage(
        this.footstepVfxImage,
        sourceX,
        sourceY,
        FOOTSTEP_VFX_SHEET.frameWidth,
        FOOTSTEP_VFX_SHEET.frameHeight,
        -FOOTSTEP_VFX_SHEET.pivotX * scale,
        -FOOTSTEP_VFX_SHEET.pivotY * scale,
        FOOTSTEP_VFX_SHEET.frameWidth * scale,
        FOOTSTEP_VFX_SHEET.frameHeight * scale,
      );
      context.restore();
    }
  }

  triggerHitSparkVfx(x, y, time, size) {
    if (this.hitSparkVfxFrames.length !== HIT_SPARK_VFX_SHEET.frameCount) {
      throw new Error("Hit spark visual effect was not loaded before triggering.");
    }

    this.hitSparkVfx.push({ x, y, startTime: time, size });
  }

  renderHitSparkVfx(time) {
    const duration =
      HIT_SPARK_VFX_SHEET.frameCount * HIT_SPARK_VFX_SHEET.frameDuration;
    this.hitSparkVfx = this.hitSparkVfx.filter((effect) => {
      const elapsed = time - effect.startTime;
      return elapsed >= 0 && elapsed < duration;
    });

    for (const effect of this.hitSparkVfx) {
      const frameIndex = Math.floor(
        (time - effect.startTime) / HIT_SPARK_VFX_SHEET.frameDuration,
      );
      const context = this.context;
      const size = effect.size;

      context.save();
      context.imageSmoothingEnabled = false;
      context.drawImage(
        this.hitSparkVfxFrames[frameIndex],
        effect.x - size / 2,
        effect.y - size / 2,
        size,
        size,
      );
      context.restore();
    }
  }

  triggerBloodSplatVfx(player, time) {
    if (this.bloodSplatVfxFrames.length !== BLOOD_SPLAT_VFX_SHEET.frameCount) {
      throw new Error("Blood splat visual effect was not loaded before triggering.");
    }

    this.bloodSplatVfx.push({
      x: (player.renderX ?? player.x) + player.width / 2,
      y: (player.renderY ?? player.y) + player.height / 2,
      direction:
        Math.sign(player.velocityX) || -(player.facing || 1),
      startTime: time,
      scale: (player.height * PLAYER_RENDER_SCALE) /
        BLOOD_SPLAT_VFX_SHEET.frameHeight,
    });
  }

  renderBloodSplatVfx(time) {
    const duration =
      BLOOD_SPLAT_VFX_SHEET.frameCount * BLOOD_SPLAT_VFX_SHEET.frameDuration;
    this.bloodSplatVfx = this.bloodSplatVfx.filter((effect) => {
      const elapsed = time - effect.startTime;
      return elapsed >= 0 && elapsed < duration;
    });

    for (const effect of this.bloodSplatVfx) {
      const frameIndex = Math.floor(
        (time - effect.startTime) / BLOOD_SPLAT_VFX_SHEET.frameDuration,
      );
      const context = this.context;
      const scale = effect.scale;

      context.save();
      context.imageSmoothingEnabled = false;
      context.translate(effect.x, effect.y);
      context.scale(effect.direction, 1);
      context.drawImage(
        this.bloodSplatVfxFrames[frameIndex],
        -BLOOD_SPLAT_VFX_SHEET.pivotX * scale,
        -BLOOD_SPLAT_VFX_SHEET.pivotY * scale,
        BLOOD_SPLAT_VFX_SHEET.frameWidth * scale,
        BLOOD_SPLAT_VFX_SHEET.frameHeight * scale,
      );
      context.restore();
    }
  }

  triggerJumpLaunchVfx(player, time) {
    if (!this.jumpLaunchVfxImage) {
      throw new Error("Jump launch visual effect was not loaded before triggering.");
    }

    this.jumpLaunchVfx = {
      x: (player.renderX ?? player.x) + player.width / 2,
      y: (player.renderY ?? player.y) + player.height,
      playerId: player.playerId,
      scale:
        (player.height * PLAYER_RENDER_SCALE) /
        JUMP_LAUNCH_VFX_SHEET.frameHeight,
      startTime: time,
    };
    this.jumpLaunchVfxByPlayer ||= new Map();
    this.jumpLaunchVfxByPlayer.set(player, this.jumpLaunchVfx);
  }

  triggerAttackVfx(player, time) {
    const type =
      player.animation === "downAttack"
        ? "downAttack"
        : player.animation === "upAttack"
          ? "upAttack"
          : "attack";
    const frames =
      type === "downAttack"
        ? this.downAttackVfxFrames
        : type === "upAttack"
          ? this.upAttackVfxFrames
          : this.attackVfxFrames;
    const sheet =
      type === "downAttack"
        ? DOWN_ATTACK_VFX_SHEET
        : type === "upAttack"
          ? UP_ATTACK_VFX_SHEET
          : ATTACK_VFX_SHEET;
    if (frames.length !== sheet.frameCount) {
      throw new Error("Attack visual effect was not loaded before triggering.");
    }

    const facing = player.facing || 1;
    const animation = getPlayerAnimation(
      player.animation,
      player.health,
      player.characterId || "character-one",
    );
    const scale =
      (player.height * PLAYER_RENDER_SCALE * 1.5) /
      sheet.frameSize;
    this.attackVfx.push({
      type,
      playerId: player.playerId,
      facing,
      forwardOffset: player.width * 0.65,
      scale,
      frameDuration:
        (animation.frames.length /
          (animation.fps * ANIMATION_SPEED_MULTIPLIER) *
          1000) /
        sheet.frameCount,
      startTime: time,
    });
  }

  renderAttackVfx(time, player) {
    this.attackVfx = this.attackVfx.filter(
      (effect) => {
        const sheet =
          effect.type === "downAttack"
            ? DOWN_ATTACK_VFX_SHEET
            : effect.type === "upAttack"
              ? UP_ATTACK_VFX_SHEET
              : ATTACK_VFX_SHEET;
        const elapsed = time - effect.startTime;
        return (
          elapsed >= 0 &&
          elapsed < sheet.frameCount * effect.frameDuration
        );
      },
    );

    for (const effect of this.attackVfx) {
      if (effect.playerId !== player.playerId) continue;
      const isDownAttack = effect.type === "downAttack";
      const isUpAttack = effect.type === "upAttack";
      const isDirectionalAttack = isDownAttack || isUpAttack;
      const sheet =
        isDownAttack
          ? DOWN_ATTACK_VFX_SHEET
          : isUpAttack
            ? UP_ATTACK_VFX_SHEET
            : ATTACK_VFX_SHEET;
      const frames = isDownAttack
        ? this.downAttackVfxFrames
        : isUpAttack
          ? this.upAttackVfxFrames
          : this.attackVfxFrames;
      if (frames.length !== sheet.frameCount) {
        throw new Error("Attack visual effect was not loaded before rendering.");
      }

      const elapsed = time - effect.startTime;
      const duration = sheet.frameCount * effect.frameDuration;
      const progress = Math.min(1, elapsed / duration);
      const frameIndex = Math.floor(
        elapsed / effect.frameDuration,
      );
      const centerX = (player.renderX ?? player.x) + player.width / 2;
      const centerY = (player.renderY ?? player.y) + player.height / 2;
      const size = sheet.frameSize * effect.scale;
      const x = isDirectionalAttack
        ? centerX
        : centerX +
          effect.facing *
            (effect.forwardOffset + player.width * 0.15 * progress);
      const y =
        centerY +
        (isDownAttack
          ? player.height * 0.2
          : isUpAttack
            ? -player.height * 0.2
            : 0);
      const context = this.context;

      context.save();
      context.globalAlpha *= 0.95;
      context.imageSmoothingEnabled = false;
      context.translate(x, y);
      if (isDownAttack) context.rotate(Math.PI);
      if (isUpAttack) context.rotate((Math.PI / 2) * effect.facing);
      context.scale(isDirectionalAttack ? 1 : effect.facing, 1);
      context.drawImage(
        frames[frameIndex],
        -size / 2,
        -size / 2,
        size,
        size,
      );
      context.restore();
    }
  }

  renderJumpLaunchVfx(time, player = null) {
    const effect = player
      ? this.jumpLaunchVfxByPlayer?.get(player)
      : this.jumpLaunchVfx;
    if (!effect) return;

    const elapsed = time - effect.startTime;
    const duration =
      JUMP_LAUNCH_VFX_SHEET.frameCount *
      JUMP_LAUNCH_VFX_SHEET.frameDuration;
    if (elapsed < 0 || elapsed >= duration) {
      if (this.jumpLaunchVfx === effect) this.jumpLaunchVfx = null;
      if (player) this.jumpLaunchVfxByPlayer?.delete(player);
      return;
    }

    const frameIndex = Math.floor(
      elapsed / JUMP_LAUNCH_VFX_SHEET.frameDuration,
    );
    const sourceX =
      (frameIndex % JUMP_LAUNCH_VFX_SHEET.columns) *
      JUMP_LAUNCH_VFX_SHEET.frameWidth;
    const sourceY =
      Math.floor(frameIndex / JUMP_LAUNCH_VFX_SHEET.columns) *
      JUMP_LAUNCH_VFX_SHEET.frameHeight;
    const { x, y, scale } = effect;
    const context = this.context;

    context.save();
    context.globalAlpha *= 0.9;
    context.imageSmoothingEnabled = false;
    context.translate(x, y);
    context.drawImage(
      this.jumpLaunchVfxImage,
      sourceX,
      sourceY,
      JUMP_LAUNCH_VFX_SHEET.frameWidth,
      JUMP_LAUNCH_VFX_SHEET.frameHeight,
      -JUMP_LAUNCH_VFX_SHEET.pivotX * scale,
      -JUMP_LAUNCH_VFX_SHEET.pivotY * scale,
      JUMP_LAUNCH_VFX_SHEET.frameWidth * scale,
      JUMP_LAUNCH_VFX_SHEET.frameHeight * scale,
    );
    context.restore();
  }
}

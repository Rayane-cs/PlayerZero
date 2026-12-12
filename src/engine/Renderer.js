import {
  getPlayerAnimation,
  PLAYER_ANIMATIONS,
  PLAYER_RENDER_SCALE,
} from "../player-animations.js";
import { getCustomizationFilter } from "../character-customization.js";
import { getPlayerSwordCollisionShape } from "./CombatHitboxes.js";
import {
  GUARD_NPC_SPRITE_URL,
  renderGuardNpc as renderGuardNpcSprite,
  validateGuardNpcSprite,
} from "./npcs/guard.js";
import { renderGuardianEnemy } from "./enemies/guardian.js";
import { renderMummyEnemy } from "./enemies/mummy.js";
import {
  renderScorpionEnemy,
  SCORPION_WALK_ANIMATION,
} from "./enemies/scorpion.js";
import { THORNBLOOM_ANIMATIONS } from "./enemies/thornbloom-stalker.js";
import { renderThornbloomStalker } from "./enemies/thornbloom-stalker-renderer.js";
import { ROSETHORN_ANIMATIONS } from "./enemies/rosethorn-matriarch.js";
import { renderRosethornMatriarch } from "./enemies/rosethorn-matriarch-renderer.js";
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
} from "./Room3BossEncounter.js";

const PLAYER_SPRITE_URL = "/assets/sprites/niro-idle-6x4.png";
const TILE_CULL_MARGIN_RATIO = 0.5;
const ROOM1_BACKGROUND_URL =
  "/assets/worlds/world-1/assets/Egyptian_pyramid_interior_backgr…_2475f32d.jpg";
const SCORPION_WALK_SPRITE_URL =
  "/assets/worlds/world-1/enemies/SCORPION/walk.png";
const ROOM2_BACKGROUND_URL = "/assets/worlds/world-2/assets/room-background.jpg";
const ROOM1_BACKGROUND_URLS = Object.freeze({
  "world-01-mataha": ROOM1_BACKGROUND_URL,
  "world-02-rose-city": ROOM2_BACKGROUND_URL,
});
const ROOM3_BACKGROUND_URL = ROOM1_BACKGROUND_URL;
const MATAHA_ROOM2_ATMOSPHERE = Object.freeze({
  lightRays: Object.freeze({
    columns: 4,
    frameCount: 16,
    frameHeight: 192,
    frameRate: 8,
    frameWidth: 341,
    opacity: 0.2,
    rows: 4,
    trailingRight: 1,
    trailingBottom: 0,
    instances: Object.freeze([
      Object.freeze({ x: 700, y: 650, width: 650, height: 365, frameOffset: 0 }),
      Object.freeze({ x: 1500, y: 650, width: 650, height: 365, frameOffset: 7 }),
    ]),
  }),
  hieroglyphs: Object.freeze({
    columns: 6,
    frameCount: 24,
    frameHeight: 382,
    frameRate: 10,
    frameWidth: 453,
    opacity: 0.28,
    rows: 4,
    trailingRight: 2,
    trailingBottom: 2,
    instances: Object.freeze([
      Object.freeze({ x: 780, y: 680, width: 250, height: 211, frameOffset: 0 }),
      Object.freeze({ x: 1430, y: 680, width: 250, height: 211, frameOffset: 6 }),
      Object.freeze({ x: 2050, y: 680, width: 250, height: 211, frameOffset: 12 }),
      Object.freeze({ x: 2420, y: 680, width: 250, height: 211, frameOffset: 18 }),
    ]),
  }),
});
const MATAHA_ROOM2_VFX_URLS = Object.freeze({
  lightRays: "/assets/worlds/world-1/assets/mataha-room02-light-rays.png",
  hieroglyphs: "/assets/worlds/world-1/assets/mataha-room02-hieroglyph-glow.png",
});
const ROOM3_BOSS_SPRITE_SHEET_URLS = Object.freeze({
  "mataha-guardian-idle": "/assets/worlds/world-1/boss/idle.png",
  "mataha-guardian-walk": "/assets/worlds/world-1/boss/walk.png",
  "mataha-guardian-awakening": "/assets/worlds/world-1/boss/awakening.png",
  "mataha-guardian-melee": "/assets/worlds/world-1/boss/melee_wind_up.png",
  "mataha-guardian-mana-field": "/assets/worlds/world-1/boss/mana-field.png",
  "mataha-guardian-ground-slam": "/assets/worlds/world-1/boss/ground-slam.png",
  "mataha-guardian-bandage-attack": "/assets/worlds/world-1/boss/bandage-attack.png",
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

function isTileVisible(tile, viewport) {
  const radius =
    tile.rotation || tile.flipDiagonal
      ? Math.hypot(tile.width, tile.height) / 2
      : 0;
  const centerX = tile.x + tile.width / 2;
  const centerY = tile.y + tile.height / 2;
  return (
    centerX + radius >= viewport.left &&
    centerX - radius <= viewport.right &&
    centerY + radius >= viewport.top &&
    centerY - radius <= viewport.bottom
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
    this.room3BackgroundImage = null;
    this.room3BossAnimationSprites = new Map();
    this.room1BackgroundImage = null;
    this.matahaRoom2Atmosphere = null;
    this.scorpionWalkSprite = null;
    this.thornbloomStalkerSprites = new Map();
    this.rosethornMatriarchSprites = new Map();
    this.bossHealthHUD = new BossHealthHUD();
    this.showCollisionBoxes = false;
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
        this.playerSprites = new Map(urls.map((spriteUrl, index) => [spriteUrl, images[index]]));
        this.playerSprite = this.playerSprites.get(url);
      });
  }

  loadSkyBackground(url) {
    return this.loadImage(url, "sky background").then((image) => {
      this.skyBackground = image;
    });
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

  loadGuardNpcSprite() {
    return this.loadImage(GUARD_NPC_SPRITE_URL, "World 1 guard sprite").then((image) => {
      validateGuardNpcSprite(image);
      this.guardNpcSprite = image;
    });
  }

  async loadScorpionSprite() {
    if (this.scorpionWalkSprite) return;
    const image = await this.loadImage(
      SCORPION_WALK_SPRITE_URL,
      "World 1 scorpion walk sprite",
    );
    await image.decode();

    const frameHeight =
      (image.naturalHeight - SCORPION_WALK_ANIMATION.trailingPadding) /
      SCORPION_WALK_ANIMATION.rows;
    if (
      image.naturalWidth % SCORPION_WALK_ANIMATION.columns !== 0 ||
      !Number.isInteger(frameHeight) ||
      SCORPION_WALK_ANIMATION.frameCount !==
        SCORPION_WALK_ANIMATION.columns * SCORPION_WALK_ANIMATION.rows
    ) {
      throw new Error("Scorpion walk sprite sheet has invalid dimensions.");
    }

    this.scorpionWalkSprite = {
      image,
      frameWidth: image.naturalWidth / SCORPION_WALK_ANIMATION.columns,
      frameHeight,
    };
  }

  async loadThornbloomStalkerSprites() {
    const animationEntries = Object.entries(THORNBLOOM_ANIMATIONS);
    if (animationEntries.every(([name]) => this.thornbloomStalkerSprites.has(name))) {
      return;
    }

    const loadedSprites = await Promise.all(
      animationEntries.map(async ([name, animation]) => {
        const image = await this.loadImage(
          animation.assetUrl,
          `Thornbloom Stalker ${name} animation`,
        );
        await image.decode();
        if (
          image.naturalWidth !== animation.imageWidth ||
          image.naturalHeight !== animation.imageHeight ||
          animation.frameWidth * animation.columns + animation.trailingPadding !==
            image.naturalWidth ||
          animation.frameHeight * animation.rows + animation.trailingPadding !==
            image.naturalHeight
        ) {
          throw new Error(
            `Thornbloom Stalker ${name} sprite sheet has invalid dimensions.`,
          );
        }
        return [
          name,
          {
            image,
            frameWidth: animation.frameWidth,
            frameHeight: animation.frameHeight,
          },
        ];
      }),
    );
    this.thornbloomStalkerSprites = new Map(loadedSprites);
  }

  async loadRosethornMatriarchSprites() {
    const animationEntries = Object.entries(ROSETHORN_ANIMATIONS);
    if (animationEntries.every(([name]) => this.rosethornMatriarchSprites.has(name))) return;
    const loadedSprites = await Promise.all(
      animationEntries.map(async ([name, animation]) => {
        const image = await this.loadImage(animation.assetUrl, `Rosethorn Matriarch ${name} animation`);
        await image.decode();
        if (
          image.naturalWidth !== animation.imageWidth ||
          image.naturalHeight !== animation.imageHeight ||
          animation.frameWidth * animation.columns + animation.trailingPadding !== image.naturalWidth ||
          animation.frameHeight * animation.rows + animation.trailingPadding !== image.naturalHeight
        ) {
          throw new Error(`Rosethorn Matriarch ${name} sprite sheet has invalid dimensions.`);
        }
        return [name, { image, frameWidth: animation.frameWidth, frameHeight: animation.frameHeight }];
      }),
    );
    this.rosethornMatriarchSprites = new Map(loadedSprites);
  }

  async loadRoom3Assets() {
    const animationNames = Object.keys(ROOM3_BOSS_SPRITE_ANIMATIONS);
    const [room3Assets] = await Promise.all([
      Promise.all([
        this.loadImage(ROOM3_BACKGROUND_URL, "Room 03 background"),
        ...animationNames.map((name) =>
          this.loadImage(ROOM3_BOSS_SPRITE_SHEET_URLS[name], name),
        ),
      ]),
      this.bossHealthHUD.preload(),
    ]);
    const [background, ...animationImages] = room3Assets;
    await Promise.all([background, ...animationImages].map((image) => image.decode()));

    this.room3BackgroundImage = background;
    this.room3BossAnimationSprites = new Map(
      animationNames.map((name, index) => {
        const animation = ROOM3_BOSS_SPRITE_ANIMATIONS[name];
        const image = animationImages[index];
        const trailingPadding = animation.trailingPadding || 0;
        const usableWidth = image.naturalWidth - trailingPadding;
        if (
          usableWidth <= 0 ||
          usableWidth % animation.columns !== 0 ||
          image.naturalHeight % animation.rows !== 0 ||
          animation.frameCount !== animation.columns * animation.rows ||
          animation.bottomPadding.length !== animation.frameCount
        ) {
          throw new Error(`Mataha Guardian sprite sheet has invalid dimensions: ${name}`);
        }
        return [
          name,
          {
            ...animation,
            image,
            frameWidth: usableWidth / animation.columns,
            frameHeight: image.naturalHeight / animation.rows,
          },
        ];
      }),
    );
  }

  async loadMatahaRoom2Atmosphere() {
    if (this.matahaRoom2Atmosphere) return;

    const [lightRays, hieroglyphs] = await Promise.all([
      this.loadImage(MATAHA_ROOM2_VFX_URLS.lightRays, "Mataha Room 02 light rays"),
      this.loadImage(
        MATAHA_ROOM2_VFX_URLS.hieroglyphs,
        "Mataha Room 02 hieroglyph glow",
      ),
    ]);
    await Promise.all([lightRays.decode(), hieroglyphs.decode()]);

    for (const [image, name, animation] of [
      [lightRays, "light rays", MATAHA_ROOM2_ATMOSPHERE.lightRays],
      [hieroglyphs, "hieroglyph glow", MATAHA_ROOM2_ATMOSPHERE.hieroglyphs],
    ]) {
      if (
        animation.frameCount !== animation.columns * animation.rows ||
        animation.frameWidth * animation.columns + animation.trailingRight !==
          image.naturalWidth ||
        animation.frameHeight * animation.rows + animation.trailingBottom !==
          image.naturalHeight
      ) {
        throw new Error(`Mataha Room 02 ${name} sprite sheet has invalid dimensions.`);
      }
    }

    this.matahaRoom2Atmosphere = { lightRays, hieroglyphs };
  }

  async loadRoom1Assets(worldId = "world-01-mataha") {
    const url = ROOM1_BACKGROUND_URLS[worldId];
    if (!url) {
      throw new Error(`Room 01 background is not configured for ${worldId}.`);
    }
    this.room1BackgroundImage = await this.loadImage(
      url,
      "Room 01 background",
    );
    await this.room1BackgroundImage.decode();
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
    const viewportWidth = this.logicalWidth / camera.zoom;
    const viewportHeight = this.logicalHeight / camera.zoom;
    const marginX = viewportWidth * TILE_CULL_MARGIN_RATIO;
    const marginY = viewportHeight * TILE_CULL_MARGIN_RATIO;
    const viewport = {
      left: camera.x - marginX,
      top: camera.y - marginY,
      right: camera.x + viewportWidth + marginX,
      bottom: camera.y + viewportHeight + marginY,
    };
    context.setTransform(scale, 0, 0, scale, 0, 0);
    context.fillStyle = "#131209";
    context.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
    this.renderSkyBackground();

    context.save();
    context.scale(camera.zoom, camera.zoom);
    context.translate(-camera.x, -camera.y);
    context.beginPath();
    context.rect(
      worldBounds.left,
      worldBounds.top,
      worldBounds.right - worldBounds.left,
      worldBounds.bottom - worldBounds.top,
    );
    context.clip();
    if (tiledMap.roomId === 2 && tiledMap.worldId === "world-01-mataha") {
      this.renderRoom3Background(worldBounds);
    } else if (tiledMap.roomId === 1 && ROOM1_BACKGROUND_URLS[tiledMap.worldId]) {
      this.renderRoom1Background(worldBounds, camera);
    }
    this.renderMatahaBackdrops(tiledMap);
    this.renderMap(
      tiledMap,
      time,
      discoveredQuestTargets,
      worldState,
      false,
      viewport,
    );
    if (tiledMap.worldId) this.renderMatahaWorld(tiledMap, worldState);
    for (const ladder of climbables) this.renderLadder(ladder);
    if (tiledMap.worldId) this.renderMatahaEncounters(worldState.enemies || [], worldState);
    this.renderGuardNpc(tiledMap, time);
    this.renderPlayer(player);
    this.renderMap(
      tiledMap,
      time,
      discoveredQuestTargets,
      worldState,
      true,
      viewport,
    );
    if (worldState.doorPrompt) this.renderDoorPrompt(worldState.doorPrompt);
    if (this.showCollisionBoxes) {
      this.renderCollisionBoxes(
        player,
        tiledMap,
        climbables,
        discoveredQuestTargets,
        worldState.collisionRects,
        worldState.enemies,
      );
    }
    context.restore();
    if (tiledMap.worldId) {
      this.renderBossStatus(worldState.enemies || [], worldState.bossEncounter);
    }
  }

  renderRoom3Background(worldBounds) {
    const context = this.context;
    context.fillStyle = "#171613";
    context.fillRect(
      worldBounds.left,
      worldBounds.top,
      worldBounds.right - worldBounds.left,
      worldBounds.bottom - worldBounds.top,
    );
    if (!this.room3BackgroundImage) return;

    context.drawImage(
      this.room3BackgroundImage,
      worldBounds.left,
      worldBounds.top,
      worldBounds.right - worldBounds.left,
      Math.min(1080, worldBounds.bottom - worldBounds.top),
    );
  }

  renderRoom1Background(worldBounds, camera) {
    const context = this.context;
    context.fillStyle = "#171613";
    context.fillRect(
      worldBounds.left,
      worldBounds.top,
      worldBounds.right - worldBounds.left,
      worldBounds.bottom - worldBounds.top,
    );
    if (!this.room1BackgroundImage) return;

    // Draw a camera-following backdrop that always fills the visible viewport.
    // This keeps the background present even when the player jumps high, while
    // still allowing a gentle horizontal follow (not a 1:1 tile-locked placement).
    const image = this.room1BackgroundImage;
    const viewportWidth = this.logicalWidth / camera.zoom;
    const viewportHeight = this.logicalHeight / camera.zoom;
    const coverScale = Math.max(
      viewportWidth / image.width,
      viewportHeight / image.height,
    );
    const drawWidth = image.width * coverScale;
    const drawHeight = image.height * coverScale;
    const roomWidth = Math.max(1, worldBounds.right - worldBounds.left);
    const roomHeight = Math.max(1, worldBounds.bottom - worldBounds.top);
    const maxOffsetX = Math.max(0, drawWidth - viewportWidth);
    const maxOffsetY = Math.max(0, drawHeight - viewportHeight);
    const progressX =
      viewportWidth >= roomWidth
        ? 0.5
        : (camera.x - worldBounds.left) / (roomWidth - viewportWidth);
    const progressY =
      viewportHeight >= roomHeight
        ? 0.5
        : (camera.y - worldBounds.top) / (roomHeight - viewportHeight);
    const drawX = camera.x - clamp(progressX, 0, 1) * maxOffsetX;
    const drawY = camera.y - clamp(progressY, 0, 1) * maxOffsetY;

    context.drawImage(image, drawX, drawY, drawWidth, drawHeight);
  }

  renderCharacterPreview(player) {
    const scale = this.canvas.height / this.logicalHeight;
    this.context.setTransform(scale, 0, 0, scale, 0, 0);
    this.context.fillStyle = "#131209";
    this.context.fillRect(0, 0, this.logicalWidth, this.logicalHeight);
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
        renderCollisionShape(context, enemy, "#ff3b4e");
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
      } else if (enemy.enemyType === "ThornbloomStalker") {
        renderThornbloomStalker(context, enemy, this.thornbloomStalkerSprites);
        if (this.showCollisionBoxes) {
          for (const shape of enemy.collisionShapes) {
            renderCollisionShape(context, shape, "#ff3b4e");
          }
          for (const shape of enemy.fieldShapes) {
            renderCollisionShape(context, shape, "#69f4ed");
          }
        }
      } else if (enemy.enemyType === "RosethornMatriarch") {
        renderRosethornMatriarch(context, enemy, this.rosethornMatriarchSprites);
        if (this.showCollisionBoxes) {
          for (const shape of enemy.collisionShapes) {
            renderCollisionShape(context, shape, "#ff3b4e");
          }
          for (const shape of enemy.fieldShapes) {
            renderCollisionShape(context, shape, "#69f4ed");
          }
          for (const shape of enemy.attackFieldShapes) {
            renderCollisionShape(context, shape, "#ff9a3b");
          }
        }
      } else renderMummyEnemy(context, enemy, sprite);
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

        context.save();
        context.translate(projectile.x, projectile.y);
        context.rotate(angle);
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

    const guardianAnimationName =
      boss.state === ROOM3_BOSS_STATE.DORMANT
        ? "mataha-guardian-awakening"
        : getRoom3BossGuardianAnimationName(boss);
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
      const scale = 360 / (animation.scaleFrameHeight || animation.frameHeight);
      const displayWidth = animation.frameWidth * scale;
      const displayHeight = sourceHeight * scale;
      const centerX = boss.x + boss.width / 2;
      const groundY = boss.y + boss.height;
      const damageFlashAlpha =
        boss.state === ROOM3_BOSS_STATE.DAMAGED
          ? Math.max(0, 1 - boss.stateTime / 0.18) * 0.9
          : 0;

      context.save();
      context.translate(centerX, groundY);
      context.scale(boss.direction || 1, 1);
      context.drawImage(
        animation.image,
        sourceX,
        sourceY,
        animation.frameWidth,
        sourceHeight,
        -displayWidth / 2,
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
          -displayWidth / 2,
          -displayHeight,
          displayWidth,
          displayHeight,
        );
      }
      context.restore();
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

    context.save();
    context.translate(centerX, groundY);
    context.scale(boss.direction || 1, 1);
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
  }

  renderGuardNpc(tiledMap, time) {
    renderGuardNpcSprite(this.context, this.guardNpcSprite, tiledMap, time);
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

  renderSkyBackground() {
    if (!this.skyBackground) return;

    const scale = Math.max(
      this.logicalWidth / this.skyBackground.width,
      this.logicalHeight / this.skyBackground.height,
    );
    const width = this.skyBackground.width * scale;
    const height = this.skyBackground.height * scale;
    this.context.drawImage(
      this.skyBackground,
      (this.logicalWidth - width) / 2,
      (this.logicalHeight - height) / 2,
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
      if ((layer.name.toLowerCase() === "foreground") !== foreground) continue;
      // Room 1 uses a camera-fill background rendered by code so it follows the
      // camera on high jumps; skip the static Tiled bg object to avoid overlap.
      if (
        tiledMap.roomId === 1 &&
        tiledMap.worldId === "world-01-mataha" &&
        layer.name.toLowerCase() === "bg"
      ) {
        continue;
      }

      context.save();
      context.globalAlpha *= layer.opacity ?? 1;
      if (layer.type === "imagelayer" && layer.imageUrl) {
        const image = tiledMap.images.get(layer.imageUrl);
        context.drawImage(
          image,
          (layer.x || 0) * map.tilewidth + (layer.offsetx || 0),
          (layer.y || 0) * map.tileheight + (layer.offsety || 0),
        );
      } else if (layer.type === "tilelayer") {
        for (const tile of layer.tiles) {
          if (isTileVisible(tile, viewport)) this.drawTiledTile(tiledMap, tile);
        }
      } else if (layer.type === "objectgroup") {
        for (const tile of layer.tileObjects) {
          if (isTileVisible(tile, viewport)) this.drawTiledTile(tiledMap, tile);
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
      if (
        !foreground &&
        tiledMap.roomId === 2 &&
        tiledMap.worldId === "world-01-mataha" &&
        layer.type === "imagelayer" &&
        layer.name.toLowerCase() === "bg"
      ) {
        this.renderMatahaRoom2Atmosphere(time);
      }
      context.restore();
    }
  }

  renderMatahaRoom2Atmosphere(time) {
    const images = this.matahaRoom2Atmosphere;
    if (!images) return;

    this.renderMatahaRoom2AtmosphereSheet(
      images.lightRays,
      MATAHA_ROOM2_ATMOSPHERE.lightRays,
      time,
    );
    this.renderMatahaRoom2AtmosphereSheet(
      images.hieroglyphs,
      MATAHA_ROOM2_ATMOSPHERE.hieroglyphs,
      time,
    );
  }

  renderMatahaRoom2AtmosphereSheet(image, animation, time) {
    const context = this.context;
    context.save();
    context.globalAlpha *= animation.opacity;
    for (const instance of animation.instances) {
      const frame =
        (Math.floor((time * animation.frameRate) / 1000) +
          instance.frameOffset) %
        animation.frameCount;
      const sourceX = (frame % animation.columns) * animation.frameWidth;
      const sourceY =
        Math.floor(frame / animation.columns) * animation.frameHeight;
      context.drawImage(
        image,
        sourceX,
        sourceY,
        animation.frameWidth,
        animation.frameHeight,
        instance.x,
        instance.y,
        instance.width,
        instance.height,
      );
    }
    context.restore();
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
          ? Math.sin(time / 300) * 8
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

  drawTiledTile(tiledMap, tile) {
    const context = this.context;
    const { tileset } = tile;
    const image = tiledMap.images.get(tileset.imageUrl);
    const sourceX =
      tileset.margin + (tile.tileId % tileset.columns) * (tileset.tilewidth + tileset.spacing);
    const sourceY =
      tileset.margin + Math.floor(tile.tileId / tileset.columns) * (tileset.tileheight + tileset.spacing);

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
      tileset.tilewidth,
      tileset.tileheight,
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

  renderPlayer(player) {
    if (!this.playerSprite) return;

    const animation = getPlayerAnimation(
      player.animation,
      player.health,
      player.characterId,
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

    const context = this.context;
    context.save();
    context.translate(centerX, bottomY - height / 2);
    context.scale(player.facing, 1);
    if (player.damageTime > 0) {
      context.filter = "sepia(1) saturate(8) hue-rotate(-35deg)";
      context.globalAlpha = Math.floor(player.damageTime * 16) % 2 ? 0.45 : 1;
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
      -height / 2,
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
}

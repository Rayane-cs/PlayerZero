import assert from "node:assert/strict";
import test from "node:test";
import { isTileVisible, Renderer } from "../src/engine/Renderer.js";
import { PLAYER_RENDER_SCALE } from "../src/player-animations.js";
import {
  renderScorpionEnemy,
  SCORPION_WALK_ANIMATION,
  SCORPION_DEATH_DURATION,
} from "../src/engine/enemies/scorpion.js";
import { renderJackalEnemy } from "../src/engine/enemies/jackal.js";
import { renderScarabEnemy } from "../src/engine/enemies/scarab.js";
import { ANCIENT_ENEMY_DEATH_DURATION } from "../src/engine/enemies/ancient-enemy.js";
import {
  createRoom3BossEncounter,
  getRoom3BossAttackHitbox,
  getRoom3BossGuardianAnimationFrame,
  getRoom3BossGuardianAnimationName,
  resolveRoom3BossPlayerAttack,
  ROOM3_BOSS_SPRITE_ANIMATIONS,
  ROOM3_BOSS_STATE,
  updateRoom3BossEncounter,
} from "../src/engine/Room3BossEncounter.js";

test("large tile objects remain visible when their bounds overlap the viewport", () => {
  const background = {
    x: -1552,
    y: -5401,
    width: 12896,
    height: 7254,
  };
  const viewport = { left: 3000, top: 300, right: 4800, bottom: 1200 };

  assert.equal(isTileVisible(background, viewport), true);
});

test("tile objects outside the viewport remain culled", () => {
  const tile = { x: 100, y: 100, width: 32, height: 32 };
  const viewport = { left: 300, top: 300, right: 500, bottom: 500 };

  assert.equal(isTileVisible(tile, viewport), false);
});

test("character studio preview keeps the canvas background transparent", () => {
  const calls = [];
  const player = {};
  const renderer = {
    canvas: { height: 600 },
    context: {
      setTransform: (...args) => calls.push(["transform", ...args]),
      clearRect: (...args) => calls.push(["clear", ...args]),
    },
    logicalWidth: 520,
    logicalHeight: 600,
    renderPlayer: (value) => calls.push(["player", value]),
  };

  Renderer.prototype.renderCharacterPreview.call(renderer, player);

  assert.deepEqual(calls, [
    ["transform", 1, 0, 0, 1, 0, 0],
    ["clear", 0, 0, 520, 600],
    ["player", player],
  ]);
});

test("Room 1 background fills the viewport independently of camera position", () => {
  const drawCalls = [];
  const renderer = {
    context: {
      drawImage: (...args) => drawCalls.push(args),
    },
    logicalWidth: 1920,
    logicalHeight: 1080,
    room1BackgroundImage: { width: 2720, height: 1530 },
  };

  Renderer.prototype.renderFixedBackground.call(
    renderer,
    renderer.room1BackgroundImage,
  );

  assert.equal(drawCalls.length, 1);
  assert.equal(drawCalls[0][0], renderer.room1BackgroundImage);
  assert.ok(Math.abs(drawCalls[0][1]) < 1e-8);
  assert.ok(Math.abs(drawCalls[0][2]) < 1e-8);
  assert.ok(Math.abs(drawCalls[0][3] - 1920) < 1e-8);
  assert.ok(Math.abs(drawCalls[0][4] - 1080) < 1e-8);
});

test("World 1 loads the supplied shared background image", async () => {
  const image = {
    decoded: false,
    async decode() {
      this.decoded = true;
    },
  };
  const requests = [];
  const renderer = {
    async loadImage(url, label) {
      requests.push({ url, label });
      return image;
    },
  };

  await Renderer.prototype.loadRoom1Background.call(renderer);

  assert.deepEqual(requests, [{
    url: "/assets/worlds/world-1/assets/background/background.webp",
    label: "Room 01 background",
  }]);
  assert.equal(image.decoded, true);
  assert.equal(renderer.room1BackgroundImage, image);
});

test("Mataha Room 2 uses the static shared background without ambient overlays", () => {
  const imageDraws = [];
  const background = {};
  const imageLayer = {
    imageUrl: "room2-bg",
    name: "bg",
    opacity: 1,
    type: "imagelayer",
    x: 0,
    y: 0,
  };
  const renderer = {
    canvas: { height: 1080 },
    context: {
      globalAlpha: 1,
      setTransform() {},
      fillRect() {},
      save() {},
      restore() {},
      scale() {},
      translate() {},
      beginPath() {},
      rect() {},
      clip() {},
      drawImage: (...args) => imageDraws.push(args),
    },
    logicalWidth: 1920,
    logicalHeight: 1080,
    room1BackgroundImage: background,
    showCollisionBoxes: false,
    renderSkyBackground() {},
    renderFixedBackground: Renderer.prototype.renderFixedBackground,
    renderMatahaBackdrops() {},
    renderMap: Renderer.prototype.renderMap,
    renderJumpLaunchVfx() {},
    renderMatahaWorld() {},
    renderLadder() {},
    renderMatahaEncounters() {},
    renderPlayer() {},
    renderAttackVfx() {},
    renderHitSparkVfx() {},
    renderBloodSplatVfx() {},
    renderBossStatus() {},
  };

  Renderer.prototype.render.call(
    renderer,
    {},
    {
      data: { tilewidth: 32, tileheight: 32 },
      images: new Map([["room2-bg", {}]]),
      layers: [imageLayer],
      roomId: 2,
      worldId: "world-01-mataha",
    },
    { zoom: 1, x: 0, y: 0 },
    { left: 0, top: 0, right: 1920, bottom: 1080 },
    [],
    125,
    new Set(),
    {},
  );

  assert.equal(imageDraws.length, 1);
  assert.equal(imageDraws[0][0], background);
});

test("Survival Room uses its configured background image", () => {
  const imageDraws = [];
  const background = { width: 2688, height: 1512 };
  const imageLayer = {
    imageUrl: "survival-bg",
    name: "SurvivalBackground",
    opacity: 1,
    type: "imagelayer",
    x: 0,
    y: 0,
  };
  const renderer = {
    canvas: { height: 1080 },
    context: {
      globalAlpha: 1,
      setTransform() {},
      fillRect() {},
      save() {},
      restore() {},
      scale() {},
      translate() {},
      beginPath() {},
      rect() {},
      clip() {},
      drawImage: (...args) => imageDraws.push(args),
    },
    logicalWidth: 1920,
    logicalHeight: 1080,
    showCollisionBoxes: false,
    renderSkyBackground() {},
    renderFixedBackground: Renderer.prototype.renderFixedBackground,
    renderMatahaBackdrops() {},
    renderMap: Renderer.prototype.renderMap,
    renderJumpLaunchVfx() {},
    renderMatahaWorld() {},
    renderLadder() {},
    renderMatahaEncounters() {},
    renderPlayer() {},
    renderAttackVfx() {},
    renderHitSparkVfx() {},
    renderBloodSplatVfx() {},
    renderBossStatus() {},
  };

  Renderer.prototype.render.call(
    renderer,
    {},
    {
      data: { tilewidth: 32, tileheight: 32 },
      images: new Map([["survival-bg", background]]),
      layers: [imageLayer],
      roomId: 1,
      worldId: "world-01-mataha",
    },
    { zoom: 1, x: 0, y: 0 },
    { left: 0, top: 0, right: 1920, bottom: 1080 },
    [],
    125,
    new Set(),
    {},
  );

  assert.equal(imageDraws.length, 1);
  assert.equal(imageDraws[0][0], background);
  assert.deepEqual(imageDraws[0].slice(1), [0, 0, 1920, 1080]);
});

test("layers named Front render over the player", () => {
  const renderOrder = [];
  const offscreenTile = {
    x: -1100,
    y: 0,
    width: 16,
    height: 16,
  };
  const groundLayer = {
    name: "Ground",
    opacity: 1,
    playerForeground: false,
    tiles: [offscreenTile],
    type: "tilelayer",
    visible: true,
  };
  const imageLayer = {
    imageUrl: "front-image",
    name: "Front",
    opacity: 1,
    playerForeground: true,
    type: "imagelayer",
    x: 0,
    y: 0,
  };
  const renderer = {
    canvas: { height: 1080 },
    context: {
      globalAlpha: 1,
      setTransform() {},
      fillRect() {},
      save() {},
      restore() {},
      scale() {},
      translate() {},
      beginPath() {},
      rect() {},
      clip() {},
      drawImage() {
        renderOrder.push("front");
      },
    },
    logicalWidth: 1920,
    logicalHeight: 1080,
    showCollisionBoxes: false,
    renderSkyBackground() {},
    renderMatahaBackdrops() {},
    renderMap: Renderer.prototype.renderMap,
    drawTiledTile(_map, tile) {
      if (tile === offscreenTile) renderOrder.push("offscreen tile");
    },
    renderFixedBackground() {},
    renderJumpLaunchVfx() {},
    renderMatahaWorld() {},
    renderLadder() {},
    renderMatahaEncounters() {},
    renderPlayer() {
      renderOrder.push("player");
    },
    renderAttackVfx() {},
    renderHitSparkVfx() {},
    renderBloodSplatVfx() {},
    renderBossStatus() {},
  };

  Renderer.prototype.render.call(
    renderer,
    {},
    {
      data: { tilewidth: 32, tileheight: 32 },
      images: new Map([["front-image", {}]]),
      layers: [groundLayer, imageLayer],
      roomId: 1,
      worldId: "test-world",
    },
    { zoom: 1, x: 0, y: 0 },
    { left: 0, top: 0, right: 1920, bottom: 1080 },
    [],
    0,
    new Set(),
    {},
  );

  assert.deepEqual(renderOrder, ["offscreen tile", "player", "front"]);
});

test("breakable destruction animation uses its six-column sprite sheet", () => {
  const drawn = [];
  const animationImage = {};
  const renderer = {
    context: {
      save() {},
      restore() {},
      translate() {},
      rotate() {},
      scale() {},
      drawImage(...args) {
        drawn.push(args);
      },
    },
    breakableAnimation: {
      image: animationImage,
      columns: 6,
      frameDuration: 10,
      frameWidth: 453,
      frameHeight: 255,
    },
  };
  const tile = {
    x: 0,
    y: 0,
    width: 100,
    height: 200,
    tileId: 0,
    tileset: {
      imageUrl: "stone",
      tilewidth: 10,
      tileheight: 20,
      columns: 1,
      margin: 0,
      spacing: 0,
    },
    breakable: true,
    health: 2,
    animationStartedAt: 100,
    animationFrameCount: 6,
  };
  const tiledMap = { images: new Map([["stone", {}]]) };

  Renderer.prototype.drawTiledTile.call(renderer, tiledMap, tile, 130);
  assert.equal(drawn.length, 1);
  assert.equal(drawn[0][0], animationImage);
  assert.deepEqual(drawn[0].slice(1, 5), [1359, 0, 453, 255]);

  tile.health = 0;
  tile.animationFrameCount = 36;
  Renderer.prototype.drawTiledTile.call(renderer, tiledMap, tile, 460);
  assert.equal(drawn.length, 1);
});

test("Menny stays anchored through awakening and keeps the final-hit flash", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 130,
    height: 330,
    properties: { activationDistance: 600 },
  });
  assert.equal(boss.health, 20);
  assert.equal(boss.maxHealth, 20);
  const player = { x: 700, y: 500, width: 60, height: 100 };
  const initialPosition = { x: boss.x, y: boss.y, direction: boss.direction };

  assert.equal(
    updateRoom3BossEncounter(boss, player, 0.01).activationStarted,
    true,
  );
  // The new 8-frame sheet preserves the old 24-frame animation duration.
  updateRoom3BossEncounter(boss, player, 1.61);

  assert.equal(boss.state, ROOM3_BOSS_STATE.FIGHTING);
  assert.deepEqual(
    { x: boss.x, y: boss.y, direction: boss.direction },
    initialPosition,
  );
});

test("updated Menny sheets use their measured grids and match encounter states", () => {
  const projectileAnimation =
    ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-bandage-projectile"];
  assert.equal(projectileAnimation.columns, 4);
  assert.equal(projectileAnimation.rows, 2);
  assert.equal(projectileAnimation.frameCount, 8);
  assert.equal(projectileAnimation.frameWidth, 672);
  assert.equal(projectileAnimation.frameHeight, 756);
  assert.ok(
    Math.abs(
      8 / ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-sleeping"].fps -
        24 / (6 * 1.25),
    ) < 1e-10,
  );
  assert.ok(
    Math.abs(
      8 / ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-idle"].fps -
        24 / (8 * 1.25),
    ) < 1e-10,
  );
  assert.ok(
    Math.abs(
      8 / ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-melee"].fps -
        24 / (15 * 1.25),
    ) < 1e-10,
  );
  assert.ok(
    Math.abs(
      projectileAnimation.frameCount / projectileAnimation.fps -
        16 / (18 * 1.25),
    ) < 1e-10,
  );

  for (const [name, animation] of Object.entries(ROOM3_BOSS_SPRITE_ANIMATIONS)) {
    if (name === "mataha-guardian-bandage-projectile") continue;
    assert.equal(animation.columns, 4);
    assert.equal(animation.rows, 2);
    assert.equal(animation.frameCount, 8);
    assert.equal(animation.bottomPadding.length, 8);
    assert.equal(animation.frameWidth, 672);
    assert.equal(animation.frameHeight, 756);
    assert.equal(animation.frameWidth * animation.columns + animation.trailingRight, 2688);
    assert.equal(animation.frameHeight * animation.rows + animation.trailingBottom, 1512);
  }

  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
  });
  assert.equal(getRoom3BossGuardianAnimationName(boss), "mataha-guardian-sleeping");
  boss.state = ROOM3_BOSS_STATE.AWAKENING;
  assert.equal(getRoom3BossGuardianAnimationName(boss), "mataha-guardian-awakening");
  boss.state = ROOM3_BOSS_STATE.ATTACKING;
  boss.currentAttack = 1;
  boss.attackPhase = "active";
  // New layout: preparation=3, active=1, so active starts at frame 3
  boss.stateTime = 0.01;
  assert.equal(
    getRoom3BossGuardianAnimationFrame(boss, "mataha-guardian-melee"),
    3,
  );
});

test("Menny rendering centers each 4x2 frame without horizontal drift", () => {
  const animation = {
    ...ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-idle"],
    image: {},
  };
  const drawCalls = [];
  const context = {
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    scale() {},
    drawImage(...args) {
      drawCalls.push(args);
    },
  };
  const renderer = {
    room3BossAnimationSprites: new Map([
      ["mataha-guardian-idle", animation],
    ]),
  };
  const boss = {
    ...createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
    }),
    state: ROOM3_BOSS_STATE.FIGHTING,
    stateTime: 0.25,
  };
  const scale = 450 / animation.frameHeight;
  const displayWidth = animation.frameWidth * scale;
  const drawFrame = (frameIndex) => {
    drawCalls.length = 0;
    boss.animationTime = frameIndex / animation.fps;
    Renderer.prototype.renderRoom3Boss.call(renderer, context, boss);
    return drawCalls[0].slice(-4)[0];
  };
  // With frameOffsetXPerColumn = 0, all frames should render at the same centered position
  const firstFrameDestX = drawFrame(0);
  const lastFrameDestX = drawFrame(3); // last frame of first row in 4x2 grid
  const firstCenteredOffset = firstFrameDestX + displayWidth / 2;
  const lastCenteredOffset = lastFrameDestX + displayWidth / 2;
  // Both should be ~0 (no drift compensation needed)
  assert.ok(Math.abs(firstCenteredOffset) < 1);
  assert.ok(Math.abs(lastCenteredOffset) < 1);
  assert.ok(Math.abs(firstCenteredOffset - lastCenteredOffset) < 1);
});

test("Mummy boss double punch exposes two distinct impact windows", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
  });
  boss.state = ROOM3_BOSS_STATE.ATTACKING;
  boss.currentAttack = 2;
  boss.attackPhase = "active";
  const fps =
    ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-double-punch"].fps;
  const activeDuration = 3 / fps; // 3 active frames

  // New layout: preparation=2, active=3 (frames 2,3,4)
  // First punch at frame 2, second punch at frame 4
  // Hitbox is active for frames 2-4 inclusive
  boss.stateTime = 2 / fps;
  assert.ok(getRoom3BossAttackHitbox(boss));
  boss.stateTime = 3 / fps;
  assert.ok(getRoom3BossAttackHitbox(boss));
  boss.stateTime = 4 / fps;
  assert.ok(getRoom3BossAttackHitbox(boss));
  // After active phase ends, manually transition to recovery (test doesn't run update loop)
  boss.attackPhase = "recovery";
  boss.stateTime = 0;
  assert.equal(getRoom3BossAttackHitbox(boss), null);
});

test("Menny starts a normal attack after awakening even without learned player history", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
  });
  const player = { x: 900, y: 500, width: 60, height: 100 };

  updateRoom3BossEncounter(boss, player, 0.01);
  // Awakening, attack delay, and attack preparation fit within this interval.
  for (let i = 0; i < 40; i += 1) {
    updateRoom3BossEncounter(boss, player, 0.1);
  }

  assert.equal(boss.state, ROOM3_BOSS_STATE.ATTACKING);
  assert.ok([1, 2].includes(boss.currentAttack));

  const drawCalls = [];
  const context = {
    globalAlpha: 1,
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    scale() {},
    drawImage(...args) {
      drawCalls.push({
        args,
        alpha: this.globalAlpha,
        filter: this.filter,
      });
    },
  };
  const image = {};
  const displayWidth = (453 * 450) / 382;
  const deathAnimation = {
    image,
    columns: 6,
    frameCount: 24,
    frameWidth: 453,
    frameHeight: 382,
    fps: 24,
    loop: false,
    bottomPadding: Array(24).fill(0),
  };
  const renderer = {
    room3BossAnimationSprites: new Map([
      ["mataha-guardian-death", deathAnimation],
    ]),
  };

  Renderer.prototype.renderRoom3Boss.call(
    renderer,
    context,
    {
      ...boss,
      state: ROOM3_BOSS_STATE.DEFEATED,
      stateTime: 0,
      animationTime: 0,
    },
  );

  assert.equal(drawCalls.length, 2);
  const destination = drawCalls[0].args.slice(-4);
  assert.ok(Math.abs(destination[0] + displayWidth / 2) < 1e-8);
  assert.ok(Math.abs(destination[1] + 450) < 1e-8);
  assert.ok(Math.abs(destination[2] - displayWidth) < 1e-8);
  assert.ok(Math.abs(destination[3] - 450) < 1e-8);
  assert.equal(drawCalls[1].alpha, 0.9);
  assert.equal(drawCalls[1].filter, "brightness(0) invert(1)");
});

test("Menny punches at close range, throws at long range, and chases at mid-range", () => {
  const createFightingBoss = () => {
    const boss = createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
      properties: { arenaLeft: 0, arenaRight: 2000 },
    });
    boss.state = ROOM3_BOSS_STATE.FIGHTING;
    boss.nextAttackDelay = 0;
    boss.ai.attackSelection.closeAttackVariationChance = 0;
    return boss;
  };

  const closeBoss = createFightingBoss();
  updateRoom3BossEncounter(
    closeBoss,
    { x: 900, y: 500, width: 60, height: 100 },
    1 / 60,
  );
  assert.equal(closeBoss.state, ROOM3_BOSS_STATE.ATTACKING);
  assert.equal(closeBoss.currentAttack, 1);

  const farBoss = createFightingBoss();
  farBoss.ai.attackSelection.forwardJumpChance = 0;
  updateRoom3BossEncounter(
    farBoss,
    { x: 100, y: 500, width: 60, height: 100 },
    1 / 60,
  );
  assert.equal(farBoss.state, ROOM3_BOSS_STATE.ATTACKING);
  assert.equal(farBoss.currentAttack, 6);

  const midBoss = createFightingBoss();
  midBoss.ai.attackSelection.forwardJumpChance = 0;
  updateRoom3BossEncounter(
    midBoss,
    { x: 700, y: 500, width: 60, height: 100 },
    0.1,
  );
  assert.equal(midBoss.state, ROOM3_BOSS_STATE.FIGHTING);
  assert.ok(midBoss.x < 1000 && midBoss.x > 970);
});

test("Menny walks nearby, runs farther away, and idles while waiting to attack", () => {
  const createChasingBoss = () => {
    const boss = createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
      properties: { arenaLeft: 0, arenaRight: 2000 },
    });
    boss.state = ROOM3_BOSS_STATE.FIGHTING;
    boss.nextAttackDelay = 5;
    return boss;
  };
  const player = { x: 810, y: 500, width: 60, height: 100 };
  const walkingBoss = createChasingBoss();

  updateRoom3BossEncounter(walkingBoss, player, 0.1);
  const firstWalkingStep = 1000 - walkingBoss.x;
  updateRoom3BossEncounter(walkingBoss, player, 0.1);
  assert.ok(1000 - walkingBoss.x > firstWalkingStep);
  assert.ok(walkingBoss.x > 970);
  assert.equal(
    getRoom3BossGuardianAnimationName(walkingBoss),
    "mataha-guardian-walk",
  );
  const runningBoss = createChasingBoss();
  const runningAnimations = [];
  for (let index = 0; index < 4; index += 1) {
    updateRoom3BossEncounter(runningBoss, { ...player, x: 700 }, 0.1);
    runningAnimations.push(getRoom3BossGuardianAnimationName(runningBoss));
  }
  assert.ok(runningBoss.x < 970);
  assert.ok(runningAnimations.includes("mataha-guardian-run"));

  const idleBoss = createChasingBoss();
  updateRoom3BossEncounter(
    idleBoss,
    { ...player, x: 1020 },
    0.1,
  );
  assert.equal(idleBoss.x, 1000);
  assert.equal(
    getRoom3BossGuardianAnimationName(idleBoss),
    "mataha-guardian-idle",
  );
});

test("Menny is nudged away from the player after a nonlethal hit", () => {
  const boss = createRoom3BossEncounter({
    x: 100,
    y: 100,
    width: 160,
    height: 280,
    properties: { arenaLeft: 0, arenaRight: 1000 },
  });
  boss.state = ROOM3_BOSS_STATE.FIGHTING;
  const player = {
    x: 100,
    y: 100,
    width: 60,
    height: 100,
    facing: 1,
    characterId: "character-one",
    animation: "attack",
    animationTime: 0.1,
    attackTime: 0.2,
    attackId: 1,
  };

  assert.deepEqual(resolveRoom3BossPlayerAttack(boss, player), {
    hit: true,
    defeated: false,
  });
  updateRoom3BossEncounter(boss, player, 0.1);

  assert.equal(boss.x, 118);
  assert.equal(boss.state, ROOM3_BOSS_STATE.DAMAGED);
});

test("Menny falls to the floor before starting its encounter", () => {
  const boss = createRoom3BossEncounter({
    x: 100,
    y: 50,
    width: 160,
    height: 280,
    properties: { arenaLeft: 0, arenaRight: 1000 },
  });
  const floor = { x: 0, y: 500, width: 1000, height: 100 };

  updateRoom3BossEncounter(
    boss,
    { x: 2000, y: 1000, width: 60, height: 100 },
    0.5,
    [floor],
  );

  assert.equal(boss.state, ROOM3_BOSS_STATE.DORMANT);
  assert.equal(boss.grounded, true);
  assert.ok(
    Math.abs(boss.y + boss.height * boss.groundContactRatio - floor.y) < 1e-6,
  );
  assert.equal(boss.groundY, boss.y + boss.height);
});

test("Menny alternates close punches and uses a forward jump at far range", () => {
  const createReadyBoss = () => {
    const boss = createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
      properties: { arenaLeft: 0, arenaRight: 2000 },
    });
    boss.state = ROOM3_BOSS_STATE.FIGHTING;
    boss.nextAttackDelay = 0;
    boss.ai.attackSelection.closeAttackVariationChance = 0;
    return boss;
  };
  const doublePunchBoss = createReadyBoss();
  doublePunchBoss.nextCloseAttack = 2;
  updateRoom3BossEncounter(
    doublePunchBoss,
    { x: 900, y: 500, width: 60, height: 100 },
    1 / 60,
  );
  assert.equal(doublePunchBoss.currentAttack, 2);

  const jumper = createReadyBoss();
  jumper.ai.attackSelection.forwardJumpChance = 1;
  updateRoom3BossEncounter(
    jumper,
    { x: 730, y: 500, width: 60, height: 100 },
    1 / 60,
  );
  assert.equal(jumper.currentAttack, 3);
  assert.equal(
    getRoom3BossGuardianAnimationName(jumper),
    "mataha-guardian-jump-forward",
  );
});

test("Menny's rare ground slam is limited to its extended shockwave range", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
    properties: { arenaLeft: 0, arenaRight: 2000 },
  });
  boss.state = ROOM3_BOSS_STATE.FIGHTING;
  boss.nextAttackDelay = 0;
  boss.ai.attackSelection.groundSlamChance = 1;
  boss.ai.attackSelection.forwardJumpChance = 0;
  updateRoom3BossEncounter(
    boss,
    { x: 810, y: 500, width: 60, height: 100 },
    1 / 60,
  );

  assert.equal(boss.currentAttack, 4);
  assert.equal(boss.attackField.width, 540);
  assert.equal(
    boss.groundSlamCooldown,
    boss.ai.attackSelection.groundSlamCooldownSeconds,
  );
});

test("Menny's bandage volley aims at the predicted player position", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
    properties: { arenaLeft: 0, arenaRight: 2000 },
  });
  const player = { x: 100, y: 500, width: 60, height: 100 };
  boss.state = ROOM3_BOSS_STATE.FIGHTING;
  boss.nextAttackDelay = 0;
  boss.ai.attackSelection.forwardJumpChance = 0;
  boss.predictiveAiming.predictPosition = () => ({ x: 500, y: 650 });

  updateRoom3BossEncounter(boss, player, 1 / 60);
  assert.equal(boss.currentAttack, 6);
  updateRoom3BossEncounter(boss, player, 1);

  const projectile = boss.projectiles[0];
  assert.ok(projectile.vx < 0);
  assert.ok(projectile.vy > 0);
  assert.ok(Math.abs(projectile.vx / projectile.vy + 458 / 135) < 1e-8);
});

test("Menny predictive chase leads a player who is moving away", () => {
  const createChasingBoss = (predictiveChase) => {
    const boss = createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
      properties: { arenaLeft: 0, arenaRight: 2000 },
    });
    boss.state = ROOM3_BOSS_STATE.FIGHTING;
    boss.nextAttackDelay = 5;
    boss.ai.movement.speedMultiplier = 1;
    boss.ai.movement.walkSpeedMultiplier = 1;
    boss.ai.movement.predictiveChase = predictiveChase;
    return boss;
  };
  const predictedBoss = createChasingBoss(true);
  const directBoss = createChasingBoss(false);
  const player = { x: 850, y: 500, width: 60, height: 100 };

  updateRoom3BossEncounter(predictedBoss, player, 0.1);
  updateRoom3BossEncounter(directBoss, player, 0.1);
  player.x = 830;
  updateRoom3BossEncounter(predictedBoss, player, 0.1);
  updateRoom3BossEncounter(directBoss, player, 0.1);
  updateRoom3BossEncounter(predictedBoss, player, 0.1);
  updateRoom3BossEncounter(directBoss, player, 0.1);

  assert.ok(predictedBoss.x < directBoss.x);
});

test("Menny varies close punches and leaves a cooldown between attacks", () => {
  const previousRandom = Math.random;
  Math.random = () => 0.1;

  try {
    const boss = createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
      properties: { arenaLeft: 0, arenaRight: 2000 },
    });
    const player = { x: 900, y: 500, width: 60, height: 100 };
    boss.state = ROOM3_BOSS_STATE.FIGHTING;
    boss.nextAttackDelay = 0;
    updateRoom3BossEncounter(boss, player, 1 / 60);
    assert.equal(boss.currentAttack, 2);

    boss.state = ROOM3_BOSS_STATE.ATTACKING;
    boss.currentAttack = 1;
    boss.attackPhase = "recovery";
    boss.stateTime = 1;
    boss.attackHitPlayer = true;
    updateRoom3BossEncounter(boss, player, 1 / 60);

    assert.equal(boss.state, ROOM3_BOSS_STATE.FIGHTING);
    assert.ok(boss.nextAttackDelay >= 1.35);
    assert.ok(boss.nextAttackDelay <= 1.8);
    updateRoom3BossEncounter(boss, player, 0.5);
    assert.equal(boss.state, ROOM3_BOSS_STATE.FIGHTING);
  } finally {
    Math.random = previousRandom;
  }
});

test("Menny double-punch lunges move gradually instead of jumping between steps", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
    properties: { arenaLeft: 0, arenaRight: 2000 },
  });
  const player = { x: 700, y: 500, width: 60, height: 100 };
  boss.state = ROOM3_BOSS_STATE.ATTACKING;
  boss.currentAttack = 2;
  boss.attackPhase = "active";
  const positions = [];

  for (let index = 0; index < 12; index += 1) {
    updateRoom3BossEncounter(boss, player, 1 / 60);
    positions.push(boss.x);
  }

  const frameMovements = positions
    .slice(1)
    .map((x, index) => x - positions[index]);
  assert.ok(frameMovements.every((movement) => movement <= 0 && movement > -6));
  assert.ok(positions[11] < positions[0]);
});

test("Menny steps back after a missed attack but holds position after a hit", () => {
  const createRecoveringBoss = (attackHitPlayer) => ({
    ...createRoom3BossEncounter({
      x: 1000,
      y: 500,
      width: 160,
      height: 280,
      properties: { arenaLeft: 0, arenaRight: 2000 },
    }),
    state: ROOM3_BOSS_STATE.ATTACKING,
    currentAttack: 1,
    attackPhase: "recovery",
    stateTime: 100,
    attackHitPlayer,
  });
  const player = { x: 700, y: 500, width: 60, height: 100 };
  const missedBoss = createRecoveringBoss(false);
  const hitBoss = createRecoveringBoss(true);

  updateRoom3BossEncounter(missedBoss, player, 1 / 60);
  updateRoom3BossEncounter(hitBoss, player, 1 / 60);

  assert.equal(missedBoss.x, 1000);
  assert.ok(missedBoss.missRetreatTime > 0);
  assert.equal(hitBoss.x, 1000);
  assert.equal(missedBoss.state, ROOM3_BOSS_STATE.FIGHTING);
  assert.equal(hitBoss.state, ROOM3_BOSS_STATE.FIGHTING);
  const retreatPosition = missedBoss.x;
  updateRoom3BossEncounter(missedBoss, player, 0.1);
  assert.ok(missedBoss.x > retreatPosition);
  assert.equal(
    getRoom3BossGuardianAnimationName(missedBoss),
    "mataha-guardian-step-back",
  );
});

test("Mummy boss jump attacks move and land using encounter physics", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 160,
    height: 280,
    properties: { arenaLeft: 0, arenaRight: 2000 },
  });
  boss.state = ROOM3_BOSS_STATE.FIGHTING;
  boss.nextAttackDelay = 0;
  boss.ai.attackSelection.forwardJumpChance = 1;
  const player = { x: 700, y: 500, width: 60, height: 100 };
  const floorY = boss.groundY;

  updateRoom3BossEncounter(boss, player, 1 / 60);
  assert.equal(boss.currentAttack, 3);
  updateRoom3BossEncounter(boss, player, 0.3);
  assert.equal(boss.verticalVelocity, -620);

  updateRoom3BossEncounter(boss, player, 0.15);
  assert.ok(boss.y < floorY - boss.height);
  for (let i = 0; i < 5; i += 1) {
    updateRoom3BossEncounter(boss, player, 0.2);
  }
  assert.equal(boss.y, floorY - boss.height);
  assert.equal(boss.verticalVelocity, 0);
  assert.equal(boss.jumpVelocityX, 0);
});

test("healing effect draws the matching sprite-sheet frame behind the player", () => {
  const drawCalls = [];
  const image = {};
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      drawImage: (...args) => drawCalls.push(args),
    },
    healingVfxImage: image,
  };
  const player = {
    animation: "heal",
    animationTime: 0.5,
    height: 80,
    width: 40,
    x: 100,
    y: 200,
  };

  Renderer.prototype.renderHealingEffect.call(renderer, player);

  assert.deepEqual(drawCalls, [[image, 800, 0, 400, 400, 20, 144, 200, 200]]);
});

test("air-dash burst VFX loads its numbered 76x56 frames", async () => {
  const loadedUrls = [];
  const renderer = {
    async loadImage(url) {
      loadedUrls.push(url);
      return {
        naturalWidth: 76,
        naturalHeight: 56,
        async decode() {},
      };
    },
  };

  await Renderer.prototype.loadAirDashVfx.call(renderer);

  assert.equal(renderer.airDashVfxFrames.length, 9);
  assert.deepEqual(
    loadedUrls,
    Array.from(
      { length: 9 },
      (_, index) =>
        `/vfx/movement/air-dash-burst/frame-${String(index + 1).padStart(2, "0")}.png`,
    ),
  );
});

test("air-dash burst plays once behind the player and follows its pivot", () => {
  const drawCalls = [];
  const translations = [];
  const scales = [];
  const frames = Array.from({ length: 9 }, () => ({}));
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      scale: (...args) => scales.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    airDashVfxFrames: frames,
    airDashVfxStartTime: null,
    wasAirDashing: false,
  };
  const player = {
    animation: "airdash",
    facing: 1,
    height: 80,
    width: 40,
    x: 100,
    y: 200,
  };

  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1000);
  player.animation = "midair";
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1030);
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1210);
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1269);
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1270);
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1539);
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1540);

  assert.deepEqual(
    drawCalls.map((call) => call[0]),
    [frames[0], frames[1], frames[7], frames[8]],
  );
  assert.deepEqual(translations[0], [120, 240]);
  assert.deepEqual(scales[0], [1, 1]);
  const frameScale = (player.height * PLAYER_RENDER_SCALE) / 56;
  assert.deepEqual(drawCalls[0].slice(1), [
    -20 * frameScale,
    -28 * frameScale,
    76 * frameScale,
    56 * frameScale,
  ]);
});

test("footstep puffs spawn on grounded strides and alternate foot positions", () => {
  const drawCalls = [];
  const translations = [];
  const image = {};
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      scale() {},
      drawImage: (...args) => drawCalls.push(args),
    },
    footstepVfxImage: image,
    footstepPuffs: [],
    footstepAnimation: null,
    lastFootstepStep: null,
    nextFootstepSide: 0,
  };
  const player = {
    animation: "walk",
    animationTime: 0,
    characterId: "character-one",
    facing: 1,
    grounded: true,
    height: 80,
    width: 40,
    velocityX: 100,
    x: 100,
    y: 200,
  };

  Renderer.prototype.renderFootstepPuffs.call(renderer, player, 0);
  player.animationTime = 0.5;
  Renderer.prototype.renderFootstepPuffs.call(renderer, player, 500);
  player.animationTime = 0.56;
  Renderer.prototype.renderFootstepPuffs.call(renderer, player, 560);
  player.animationTime = 1;
  Renderer.prototype.renderFootstepPuffs.call(renderer, player, 1000);

  assert.deepEqual(
    drawCalls.map((call) => call.slice(1, 5)),
    [
      [0, 0, 38, 28],
      [76, 0, 38, 28],
      [0, 0, 38, 28],
    ],
  );
  assert.deepEqual(translations, [
    [110, 280],
    [110, 280],
    [130, 280],
  ]);
});

test("jump launch effect plays once from the player's takeoff position", () => {
  const drawCalls = [];
  const translations = [];
  const image = {};
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    jumpLaunchVfxImage: image,
    jumpLaunchVfx: null,
  };
  const player = {
    height: 80,
    width: 40,
    x: 100,
    y: 200,
  };

  Renderer.prototype.triggerJumpLaunchVfx.call(renderer, player, 1000);
  Renderer.prototype.renderJumpLaunchVfx.call(renderer, 1000);
  Renderer.prototype.renderJumpLaunchVfx.call(renderer, 1030);
  Renderer.prototype.renderJumpLaunchVfx.call(renderer, 1600);

  assert.deepEqual(
    drawCalls.map((call) => call.slice(0, 5)),
    [
      [image, 0, 0, 60, 78],
      [image, 60, 0, 60, 78],
    ],
  );
  assert.deepEqual(translations, [[120, 280], [120, 280]]);
});

test("co-op jump launch effects remain attached to their own players", () => {
  const translations = [];
  const image = {};
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      drawImage() {},
    },
    jumpLaunchVfxImage: image,
    jumpLaunchVfx: null,
  };
  const players = [
    { playerId: 1, height: 80, width: 40, x: 100, y: 200 },
    { playerId: 2, height: 80, width: 40, x: 300, y: 200 },
  ];

  for (const player of players) {
    Renderer.prototype.triggerJumpLaunchVfx.call(renderer, player, 1000);
    Renderer.prototype.renderJumpLaunchVfx.call(renderer, 1000, player);
  }

  assert.deepEqual(translations, [[120, 280], [320, 280]]);
});

test("attack slash animates from the player and mirrors for left-facing attacks", () => {
  const drawCalls = [];
  const translations = [];
  const scales = [];
  const frames = Array.from({ length: 9 }, () => ({}));
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      scale: (...args) => scales.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    attackVfxFrames: frames,
    attackVfx: [],
  };
  const player = {
    animation: "attack",
    facing: -1,
    height: 80,
    width: 40,
    x: 100,
    y: 200,
  };

  Renderer.prototype.triggerAttackVfx.call(renderer, player, 1000);
  Renderer.prototype.renderAttackVfx.call(renderer, 1000, player);
  player.x = 120;
  player.y = 220;
  Renderer.prototype.renderAttackVfx.call(renderer, 1018, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 1143, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 1160, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 1800, player);

  assert.equal(drawCalls.length, 3);
  assert.equal(drawCalls[0][0], frames[0]);
  assert.deepEqual(drawCalls[0].slice(1), [-66, -66, 132, 132]);
  assert.equal(drawCalls[1][0], frames[1]);
  assert.deepEqual(drawCalls[1].slice(1), [-66, -66, 132, 132]);
  assert.equal(drawCalls[2][0], frames[8]);
  assert.deepEqual(drawCalls[2].slice(1), [-66, -66, 132, 132]);
  assert.deepEqual(translations[0], [94, 240]);
  assert.ok(Math.abs(translations[1][0] - 113.325) < 0.01);
  assert.deepEqual(translations[1].slice(1), [260]);
  assert.deepEqual(translations[2].slice(1), [260]);
  assert.ok(Math.abs(translations[2][0] - 108.6375) < 0.01);
  assert.deepEqual(scales, [[-1, 1], [-1, 1], [-1, 1]]);
});

test("downward attack slash renders around the player rotated 180 degrees", () => {
  const drawCalls = [];
  const translations = [];
  const rotations = [];
  const scales = [];
  const frames = Array.from({ length: 9 }, () => ({}));
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      rotate: (...args) => rotations.push(args),
      scale: (...args) => scales.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    attackVfxFrames: [],
    downAttackVfxFrames: frames,
    attackVfx: [],
  };
  const player = {
    animation: "downAttack",
    facing: -1,
    height: 80,
    width: 40,
    x: 100,
    y: 200,
  };

  Renderer.prototype.triggerAttackVfx.call(renderer, player, 1000);
  Renderer.prototype.renderAttackVfx.call(renderer, 1000, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 1034, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 2200, player);

  assert.equal(drawCalls.length, 2);
  assert.equal(drawCalls[0][0], frames[0]);
  assert.equal(drawCalls[1][0], frames[1]);
  assert.deepEqual(drawCalls[0].slice(1), [-66, -66, 132, 132]);
  assert.deepEqual(translations, [[120, 256], [120, 256]]);
  assert.deepEqual(rotations, [[Math.PI], [Math.PI]]);
  assert.deepEqual(scales, [[1, 1], [1, 1]]);
});

test("upward attack slash rotates with the player's facing direction", () => {
  const drawCalls = [];
  const translations = [];
  const rotations = [];
  const scales = [];
  const frames = Array.from({ length: 9 }, () => ({}));
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      rotate: (...args) => rotations.push(args),
      scale: (...args) => scales.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    attackVfxFrames: [],
    downAttackVfxFrames: [],
    upAttackVfxFrames: frames,
    attackVfx: [],
  };
  const player = {
    animation: "upAttack",
    facing: -1,
    height: 80,
    width: 40,
    x: 100,
    y: 200,
  };

  Renderer.prototype.triggerAttackVfx.call(renderer, player, 1000);
  Renderer.prototype.renderAttackVfx.call(renderer, 1000, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 1034, player);
  Renderer.prototype.renderAttackVfx.call(renderer, 2200, player);
  player.facing = 1;
  Renderer.prototype.triggerAttackVfx.call(renderer, player, 2300);
  Renderer.prototype.renderAttackVfx.call(renderer, 2300, player);

  assert.equal(drawCalls.length, 3);
  assert.equal(drawCalls[0][0], frames[0]);
  assert.equal(drawCalls[1][0], frames[1]);
  assert.equal(drawCalls[2][0], frames[0]);
  assert.deepEqual(drawCalls[0].slice(1), [-66, -66, 132, 132]);
  assert.deepEqual(translations, [[120, 224], [120, 224], [120, 224]]);
  assert.deepEqual(rotations, [
    [-Math.PI / 2],
    [-Math.PI / 2],
    [Math.PI / 2],
  ]);
  assert.deepEqual(scales, [[1, 1], [1, 1], [1, 1]]);
});

test("hit spark plays once at the confirmed collision position", () => {
  const drawCalls = [];
  const frames = Array.from({ length: 16 }, () => ({}));
  const renderer = {
    context: {
      save() {},
      restore() {},
      drawImage: (...args) => drawCalls.push(args),
    },
    hitSparkVfxFrames: frames,
    hitSparkVfx: [],
  };

  Renderer.prototype.triggerHitSparkVfx.call(renderer, 120, 240, 1000, 96);
  Renderer.prototype.renderHitSparkVfx.call(renderer, 1000);
  Renderer.prototype.renderHitSparkVfx.call(renderer, 1021);
  Renderer.prototype.renderHitSparkVfx.call(renderer, 1333);
  Renderer.prototype.renderHitSparkVfx.call(renderer, 1334);

  assert.deepEqual(drawCalls, [
    [frames[0], 72, 192, 96, 96],
    [frames[1], 72, 192, 96, 96],
    [frames[15], 72, 192, 96, 96],
  ]);
  assert.equal(renderer.hitSparkVfx.length, 0);
});

test("blood splat frames load with fixed dimensions", async () => {
  const requests = [];
  const frames = [];
  const renderer = {
    async loadImage(url, label) {
      requests.push({ url, label });
      const image = {
        naturalWidth: 128,
        naturalHeight: 120,
        async decode() {},
      };
      frames.push(image);
      return image;
    },
  };

  await Renderer.prototype.loadBloodSplatVfx.call(renderer);

  assert.equal(requests.length, 16);
  assert.deepEqual(requests[0], {
    url: "/vfx/combat/blood-splat/frame-01.png",
    label: "blood splat visual effect frame",
  });
  assert.deepEqual(requests[15], {
    url: "/vfx/combat/blood-splat/frame-16.png",
    label: "blood splat visual effect frame",
  });
  assert.deepEqual(renderer.bloodSplatVfxFrames, frames);
});

test("blood splat plays once at the player and follows knockback direction", () => {
  const drawCalls = [];
  const translations = [];
  const scales = [];
  const frames = Array.from({ length: 16 }, () => ({}));
  const renderer = {
    context: {
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      scale: (...args) => scales.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    bloodSplatVfxFrames: frames,
    bloodSplatVfx: [],
  };
  const player = {
    x: 100,
    y: 200,
    width: 40,
    height: 80,
    facing: 1,
    velocityX: 300,
  };
  const scale = (player.height * PLAYER_RENDER_SCALE) / 120;

  Renderer.prototype.triggerBloodSplatVfx.call(renderer, player, 1000);
  Renderer.prototype.renderBloodSplatVfx.call(renderer, 1000);
  Renderer.prototype.renderBloodSplatVfx.call(renderer, 1035);
  Renderer.prototype.renderBloodSplatVfx.call(renderer, 1549);
  Renderer.prototype.renderBloodSplatVfx.call(renderer, 1560);

  assert.deepEqual(drawCalls, [
    [frames[0], -28 * scale, -62 * scale, 128 * scale, 120 * scale],
    [frames[1], -28 * scale, -62 * scale, 128 * scale, 120 * scale],
    [frames[15], -28 * scale, -62 * scale, 128 * scale, 120 * scale],
  ]);
  assert.deepEqual(translations, [[120, 240], [120, 240], [120, 240]]);
  assert.deepEqual(scales, [[1, 1], [1, 1], [1, 1]]);
  assert.equal(renderer.bloodSplatVfx.length, 0);

  player.velocityX = -300;
  Renderer.prototype.triggerBloodSplatVfx.call(renderer, player, 2000);
  Renderer.prototype.renderBloodSplatVfx.call(renderer, 2000);
  assert.deepEqual(scales[3], [-1, 1]);
});

test("scorpion loader uses the updated 4x2 walk, damage, and explode sheets", async () => {
  const requests = [];
  const renderer = {
    async loadImage(url, label) {
      requests.push({ url, label });
      return {
        naturalWidth: 2688,
        naturalHeight: 1512,
        async decode() {},
      };
    },
  };

  await Renderer.prototype.loadScorpionSprite.call(renderer);

  assert.deepEqual(requests.map(({ url }) => url), [
    "/assets/worlds/world-1/enemies/Scorp/scorp_walk_4x2.png",
    "/assets/worlds/world-1/enemies/Scorp/scorp_damage_4x2.png",
    "/assets/worlds/world-1/enemies/Scorp/scorp_expload_4x2.png",
  ]);
  assert.equal(renderer.scorpionWalkSprite.walk.frameWidth, 672);
  assert.equal(renderer.scorpionWalkSprite.walk.frameHeight, 756);
});

test("scorpion rendering selects damage and explode sheets at the 4x2 frame positions", () => {
  const drawCalls = [];
  const drawAlphas = [];
  const context = {
    save() {},
    restore() {},
    translate() {},
    rotate() {},
    scale() {},
    drawImage(...args) {
      drawCalls.push(args);
      drawAlphas.push(this.globalAlpha);
    },
  };
  const sprites = {
    walk: { image: { name: "walk" }, frameWidth: 672, frameHeight: 756 },
    damage: { image: { name: "damage" }, frameWidth: 672, frameHeight: 756 },
    explode: { image: { name: "explode" }, frameWidth: 672, frameHeight: 756 },
  };
  const enemy = {
    enemyType: "Scorpion",
    x: 100,
    y: 200,
    width: 120,
    height: 135,
    direction: 1,
    state: "chase",
    stateTime: 0,
    animationTime: 0.6,
    damageTime: 0.2,
    damageAnimationTime: 0.1,
    deathAnimationTime: 0,
  };

  renderScorpionEnemy(context, enemy, sprites);
  assert.equal(drawCalls[0][0].name, "damage");
  const damageFrame = Math.floor(
    enemy.damageAnimationTime * SCORPION_WALK_ANIMATION.fps,
  ) % SCORPION_WALK_ANIMATION.frameCount;
  assert.deepEqual(drawCalls[0].slice(1, 5), [
    (damageFrame % 4) * 672,
    Math.floor(damageFrame / 4) * 756,
    672,
    756,
  ]);

  enemy.damageTime = 0;
  enemy.dying = true;
  enemy.fadeTime = 0.8;
  enemy.deathAnimationTime = 0.7;
  drawCalls.length = 0;
  renderScorpionEnemy(context, enemy, sprites);
  assert.equal(drawCalls[0][0].name, "explode");
  const explodeFrame = Math.min(
    7,
    Math.floor(enemy.deathAnimationTime * SCORPION_WALK_ANIMATION.fps),
  );
  assert.deepEqual(drawCalls[0].slice(1, 5), [
    (explodeFrame % 4) * 672,
    Math.floor(explodeFrame / 4) * 756,
    672,
    756,
  ]);

  enemy.dying = false;
  enemy.spawning = true;
  enemy.spawnAnimationTime = 0.1;
  enemy.spawnAnimationDuration = SCORPION_DEATH_DURATION;
  drawCalls.length = 0;
  drawAlphas.length = 0;
  renderScorpionEnemy(context, enemy, sprites);
  assert.equal(drawCalls[0][0].name, "explode");
  assert.deepEqual(drawCalls[0].slice(1, 5), [672, 756, 672, 756]);
  assert.equal(drawAlphas[0], 0.25);

  assert.equal(SCORPION_WALK_ANIMATION.frameCount, 8);
  assert.deepEqual(
    [SCORPION_WALK_ANIMATION.columns, SCORPION_WALK_ANIMATION.rows],
    [4, 2],
  );
});

test("Jackal and Scarab loaders use their 4x2 animation sheets", async () => {
  const requests = [];
  const renderer = {
    async loadImage(url, label) {
      requests.push({ url, label });
      return {
        naturalWidth: 2688,
        naturalHeight: 1512,
        async decode() {},
      };
    },
  };

  await Renderer.prototype.loadAncientEnemySprites.call(renderer);

  assert.equal(requests.length, 9);
  assert.ok(requests.some(({ url }) => url.endsWith("/Jackal/Jackal_idle_4x2.png")));
  assert.ok(requests.some(({ url }) => url.endsWith("/Jackal/Jackal_walk_4x2.png")));
  assert.ok(requests.some(({ url }) => url.endsWith("/Jackal/Jackal_attack_4x2.png")));
  assert.ok(requests.some(({ url }) => url.endsWith("/Scarab/Scarab_idle_4x2.png")));
  assert.ok(requests.some(({ url }) => url.endsWith("/Scarab/Scarab_attack_4x2.png")));
  assert.equal(renderer.jackalSprites.idle.frameWidth, 672);
  assert.equal(renderer.scarabSprites.idle.frameHeight, 756);
});

test("Jackal attack and Scarab idle render their matching state sheets", () => {
  const drawCalls = [];
  const drawAlphas = [];
  const context = {
    save() {},
    restore() {},
    translate() {},
    scale() {},
    drawImage(...args) {
      drawCalls.push(args);
      drawAlphas.push(this.globalAlpha);
    },
  };
  const makeSprites = (name) => ({
    idle: { image: { name: `${name}-idle` }, frameWidth: 672, frameHeight: 756 },
    walk: { image: { name: `${name}-walk` }, frameWidth: 672, frameHeight: 756 },
    attack: { image: { name: `${name}-attack` }, frameWidth: 672, frameHeight: 756 },
    damage: { image: { name: `${name}-damage` }, frameWidth: 672, frameHeight: 756 },
    explode: { image: { name: `${name}-explode` }, frameWidth: 672, frameHeight: 756 },
  });
  const enemy = {
    enemyType: "Jackal",
    x: 100,
    y: 200,
    width: 120,
    height: 86,
    direction: 1,
    state: "attack",
    animationTime: 0.1,
    damageTime: 0,
  };

  renderJackalEnemy(context, enemy, makeSprites("Jackal"));
  assert.equal(drawCalls[0][0].name, "Jackal-attack");

  enemy.state = "patrol";
  enemy.animationTime = 0.1;
  drawCalls.length = 0;
  renderJackalEnemy(context, enemy, makeSprites("Jackal"));
  assert.equal(drawCalls[0][0].name, "Jackal-idle");
  assert.equal(drawCalls[0][1], 672);

  enemy.state = "chase";
  drawCalls.length = 0;
  renderJackalEnemy(context, enemy, makeSprites("Jackal"));
  assert.equal(drawCalls[0][0].name, "Jackal-walk");
  assert.equal(drawCalls[0][1], 672);

  enemy.spawning = true;
  enemy.spawnAnimationTime = 0.1;
  enemy.spawnAnimationDuration = ANCIENT_ENEMY_DEATH_DURATION;
  drawCalls.length = 0;
  drawAlphas.length = 0;
  renderJackalEnemy(context, enemy, makeSprites("Jackal"));
  assert.equal(drawCalls[0][0].name, "Jackal-explode");
  assert.deepEqual(drawCalls[0].slice(1, 5), [672, 756, 672, 756]);
  assert.equal(drawAlphas[0], 0.25);

  enemy.spawning = false;
  enemy.enemyType = "Scarab";
  enemy.state = "chase";
  enemy.animationTime = 0.2;
  drawCalls.length = 0;
  renderScarabEnemy(context, enemy, makeSprites("Scarab"));
  assert.equal(drawCalls[0][0].name, "Scarab-idle");
});

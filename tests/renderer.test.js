import assert from "node:assert/strict";
import test from "node:test";
import { isTileVisible, Renderer } from "../src/engine/Renderer.js";
import {
  createRoom3BossEncounter,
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

test("boss wake background blends frames and completes at double speed", () => {
  const baseBackground = {};
  const frames = Array.from({ length: 8 }, () => ({}));
  const drawCalls = [];
  const alphaStack = [];
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {
        alphaStack.push(this.globalAlpha);
      },
      restore() {
        this.globalAlpha = alphaStack.pop();
      },
    },
    room1BackgroundImage: baseBackground,
    matahaBossWakeBackgrounds: frames,
    matahaBossWakeBackgroundStartTime: null,
    getMatahaBossWakeBackgroundTransition(time) {
      return Renderer.prototype.getMatahaBossWakeBackgroundTransition.call(
        this,
        time,
      );
    },
    renderFixedBackground(image) {
      drawCalls.push([image, this.context.globalAlpha]);
    },
  };

  assert.equal(
    Renderer.prototype.getMatahaBossWakeBackground.call(renderer, 1000),
    baseBackground,
  );
  Renderer.prototype.startMatahaBossWakeBackground.call(renderer, 1000);

  assert.equal(
    Renderer.prototype.getMatahaBossWakeBackground.call(renderer, 1000),
    frames[0],
  );
  assert.equal(
    Renderer.prototype.getMatahaBossWakeBackground.call(renderer, 1125),
    frames[1],
  );
  const transition =
    Renderer.prototype.getMatahaBossWakeBackgroundTransition.call(
      renderer,
      1035,
    );
  assert.equal(transition.current, frames[0]);
  assert.equal(transition.next, frames[1]);
  assert.ok(Math.abs(transition.blend - 0.49) < 1e-8);
  Renderer.prototype.renderMatahaBossWakeBackground.call(renderer, 1035);
  assert.deepEqual(drawCalls, [
    [frames[0], 1],
    [frames[1], transition.blend],
  ]);
  assert.equal(renderer.context.globalAlpha, 1);
  assert.equal(
    Renderer.prototype.getMatahaBossWakeBackground.call(renderer, 1500),
    frames[7],
  );
  assert.equal(
    Renderer.prototype.getMatahaBossWakeBackground.call(renderer, 5000),
    frames[7],
  );
});

test("Mataha Room 2 uses the shared background without ambient overlays", () => {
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
    renderMatahaBossWakeBackground() {
      this.renderFixedBackground(background);
    },
    renderMatahaBackdrops() {},
    renderMap: Renderer.prototype.renderMap,
    renderJumpLaunchVfx() {},
    renderMatahaWorld() {},
    renderLadder() {},
    renderMatahaEncounters() {},
    renderGuardNpc() {},
    renderPlayer() {},
    renderAttackVfx() {},
    renderHitSparkVfx() {},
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

test("Menny stays anchored through awakening and keeps the final-hit flash", () => {
  const boss = createRoom3BossEncounter({
    x: 1000,
    y: 500,
    width: 130,
    height: 330,
    properties: { activationDistance: 600 },
  });
  const player = { x: 700, y: 500, width: 60, height: 100 };
  const initialPosition = { x: boss.x, y: boss.y, direction: boss.direction };

  assert.equal(
    updateRoom3BossEncounter(boss, player, 0.01).activationStarted,
    true,
  );
  updateRoom3BossEncounter(boss, player, 0.4);
  updateRoom3BossEncounter(boss, player, 0.7);

  assert.equal(boss.state, ROOM3_BOSS_STATE.FIGHTING);
  assert.deepEqual(
    { x: boss.x, y: boss.y, direction: boss.direction },
    initialPosition,
  );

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
  const deathAnimation = {
    image,
    columns: 5,
    frameCount: 15,
    frameWidth: 64,
    frameHeight: 64,
    fps: 24,
    loop: false,
    bottomPadding: Array(15).fill(0),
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
  assert.deepEqual(drawCalls[0].args.slice(-4), [-225, -450, 450, 450]);
  assert.equal(drawCalls[1].alpha, 0.9);
  assert.equal(drawCalls[1].filter, "brightness(0) invert(1)");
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

test("air-dash burst plays once and continues briefly after the dash", () => {
  const drawCalls = [];
  const translations = [];
  const scales = [];
  const image = {};
  const renderer = {
    context: {
      globalAlpha: 1,
      save() {},
      restore() {},
      translate: (...args) => translations.push(args),
      scale: (...args) => scales.push(args),
      drawImage: (...args) => drawCalls.push(args),
    },
    airDashVfxImage: image,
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
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1269);
  Renderer.prototype.renderAirDashVfx.call(renderer, player, 1270);

  assert.deepEqual(
    drawCalls.map((call) => call.slice(1, 5)),
    [
      [0, 0, 76, 56],
      [76, 0, 76, 56],
      [0, 56, 76, 56],
    ],
  );
  assert.deepEqual(translations[0], [120, 240]);
  assert.deepEqual(scales[0], [-1, 1]);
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

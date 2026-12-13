export const PLAYER_RENDER_SCALE = 1.1;

const SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-idle-6x4.png",
  imageWidth: 1680,
  imageHeight: 872,
  columns: 6,
  rows: 4,
  frameWidth: 280,
  frameHeight: 218,
  frameLayout: "grid",
};

const IDLE_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-idle-6x4.png",
  imageWidth: 1680,
  imageHeight: 872,
  columns: 6,
  rows: 4,
  frameWidth: 280,
  frameHeight: 218,
  frameLayout: "grid",
};

const WALK_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-walk-6x2.png",
  imageWidth: 1890,
  imageHeight: 826,
  columns: 6,
  rows: 2,
  frameWidth: 315,
  frameHeight: 413,
  frameLayout: "grid",
};

const RUN_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-run-6x2.png",
  imageWidth: 1944,
  imageHeight: 730,
  columns: 6,
  rows: 2,
  frameWidth: 324,
  frameHeight: 365,
  frameLayout: "grid",
};

const JUMP_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-jump-4x4.png",
  imageWidth: 1536,
  imageHeight: 1760,
  columns: 4,
  rows: 4,
  frameWidth: 384,
  frameHeight: 440,
  frameLayout: "grid",
};

const JUMP_ASCENT_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-jump-ascent-5x2.png",
  imageWidth: 1365,
  imageHeight: 768,
  columns: 5,
  rows: 2,
  frameWidth: 273,
  frameHeight: 384,
  frameLayout: "grid",
};

const FALL_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-fall-5x2.png",
  imageWidth: 1390,
  imageHeight: 820,
  columns: 5,
  rows: 2,
  frameWidth: 278,
  frameHeight: 410,
  frameLayout: "grid",
};

const MIDAIR_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-midair-5x2.png",
  imageWidth: 1390,
  imageHeight: 820,
  columns: 5,
  rows: 2,
  frameWidth: 278,
  frameHeight: 410,
  frameLayout: "grid",
};

const LAND_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-land-4x2.png",
  imageWidth: 1544,
  imageHeight: 840,
  columns: 4,
  rows: 2,
  frameWidth: 386,
  frameHeight: 420,
  frameLayout: "grid",
};

const DAMAGE_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-damage-4x2.png",
  imageWidth: 1600,
  imageHeight: 872,
  columns: 4,
  rows: 2,
  frameWidth: 400,
  frameHeight: 436,
  frameLayout: "grid",
};

const DEATH_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-death-4x4.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 4,
  rows: 4,
  frameWidth: 680,
  frameHeight: 382,
  frameLayout: "grid",
};

const ATTACK_SPRITE_SHEET = {
  // Vertical forward slash: 6x4 sheet, 24 frames, row-major.
  assetUrl: "/assets/sprites/niro-vertical-slash-6x4.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 6,
  rows: 4,
  frameWidth: 453,
  frameHeight: 382,
  frameLayout: "grid",
};

const HEAL_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-healing-6x5.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 6,
  rows: 5,
  frameWidth: 453,
  frameHeight: 306,
  frameLayout: "grid",
};

const DOWN_ATTACK_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-downattack-6x4.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 6,
  rows: 4,
  frameWidth: 453,
  frameHeight: 382,
  frameLayout: "grid",
};

const UP_ATTACK_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-upattack-6x4.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 6,
  rows: 4,
  frameWidth: 453,
  frameHeight: 382,
  frameLayout: "grid",
};

const LOOK_UP_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/Niro_looking_upward_4x2.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 4,
  rows: 2,
  frameWidth: 680,
  frameHeight: 765,
  frameLayout: "grid",
};

const LOOK_DOWN_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/Niro_looking_downward_4x2.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 4,
  rows: 2,
  frameWidth: 680,
  frameHeight: 765,
  frameLayout: "grid",
};

const DASH_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-dash-6x2.png",
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 6,
  rows: 4,
  frameWidth: 453,
  frameHeight: 382,
  frameLayout: "grid",
};

const AIR_DASH_SPRITE_SHEET = {
  assetUrl: "/assets/sprites/niro-airdash-6x2.png",
  imageWidth: 2544,
  imageHeight: 838,
  columns: 6,
  rows: 2,
  frameWidth: 424,
  frameHeight: 419,
  frameLayout: "grid",
};

function rowFrames(row, count = SPRITE_SHEET.columns) {
  return Array.from({ length: count }, (_, column) => [
    column * SPRITE_SHEET.frameWidth,
    row * SPRITE_SHEET.frameHeight,
    SPRITE_SHEET.frameWidth,
    SPRITE_SHEET.frameHeight,
  ]);
}

function gridFrames(sheet) {
  return Array.from({ length: sheet.columns * sheet.rows }, (_, index) => [
    (index % sheet.columns) * sheet.frameWidth,
    Math.floor(index / sheet.columns) * sheet.frameHeight,
    sheet.frameWidth,
    sheet.frameHeight,
  ]);
}

function animation(frames, fps, loop, sheet = SPRITE_SHEET) {
  return { ...sheet, fps, loop, frames };
}

function kimiAnimation(
  fileName,
  columns,
  rows,
  fps,
  loop,
  totalFrames = columns * rows,
) {
  const sheet = {
    assetUrl: `/assets/sprites/kimi/${fileName}`,
    imageWidth: 2720,
    imageHeight: 1530,
    columns,
    rows,
    frameWidth: Math.floor(2720 / columns),
    frameHeight: Math.floor(1530 / rows),
    frameLayout: "grid",
  };
  return animation(gridFrames(sheet).slice(0, totalFrames), fps, loop, sheet);
}

const idle = gridFrames(IDLE_SPRITE_SHEET);
const walk = gridFrames(WALK_SPRITE_SHEET);
const attack = gridFrames(ATTACK_SPRITE_SHEET); // 6x4, 24 frames, row-major
const heal = gridFrames(HEAL_SPRITE_SHEET);
const downattack = gridFrames(DOWN_ATTACK_SPRITE_SHEET);
const upattack = gridFrames(UP_ATTACK_SPRITE_SHEET);
const dash = gridFrames(DASH_SPRITE_SHEET);
const airdash = gridFrames(AIR_DASH_SPRITE_SHEET);
const neutral = rowFrames(0);
const run = gridFrames(RUN_SPRITE_SHEET);
const jump = gridFrames(JUMP_SPRITE_SHEET);
const jumpAscent = gridFrames(JUMP_ASCENT_SPRITE_SHEET);
const fall = gridFrames(FALL_SPRITE_SHEET);
const midair = gridFrames(MIDAIR_SPRITE_SHEET);
const land = gridFrames(LAND_SPRITE_SHEET);
const damage = gridFrames(DAMAGE_SPRITE_SHEET);
// 4x4 sheet contains 15 death frames (last cell is empty).
const death = gridFrames(DEATH_SPRITE_SHEET).slice(0, 15);
const lookUp = gridFrames(LOOK_UP_SPRITE_SHEET);
const lookDown = gridFrames(LOOK_DOWN_SPRITE_SHEET);

// 24-frame dash sheet plays over the 320 ms gameplay dash.
const DASH_ANIMATION_FPS = 75;
const HEAL_ANIMATION_FPS = 12;

const kimiIdle = kimiAnimation("kimi-idle-6x4.png", 6, 4, 8, true);
const kimiWalk = kimiAnimation("kimi-walk-6x2.png", 6, 2, 12, true);
const kimiRun = kimiAnimation("kimi-run-6x2.png", 6, 2, 15, true);
// The dash sheet contains 24 frames in four rows despite the "6x2" filename.
const kimiDash = kimiAnimation("kimi-dash-6x2.png", 6, 4, DASH_ANIMATION_FPS, false);
const kimiAirdash = kimiAnimation("kimi-airdash-6x2.png", 6, 2, 75, false);
const kimiJump = kimiAnimation("kimi-jump-4x4.png", 4, 4, 20, false);
const kimiJumpAscent = kimiAnimation("kimi-jump-ascent-5x2.png", 5, 2, 12, true);
const kimiMidair = kimiAnimation("kimi-midair-5x2.png", 5, 2, 12, true);
const kimiFall = kimiAnimation("kimi-fall-5x2.png", 5, 2, 12, true);
const kimiLand = kimiAnimation("kimi-land-4x2.png", 4, 2, 20, false);
const kimiAttack = kimiAnimation("kimi-vertical-slash-6x4.png", 6, 4, 75, false);
const kimiHeal = kimiAnimation("kim-healing-6x5.png", 6, 5, HEAL_ANIMATION_FPS, false);
const kimiDownAttack = kimiAnimation("kimi-downattack-5x2.png", 5, 2, 20, false);
const kimiDamage = kimiAnimation("kimi-damage-4x2.png", 4, 2, 13, false);
const kimiDeath = kimiAnimation("kimi-death-4x4.png", 4, 4, 25, false);
const kimiLookUp = kimiAnimation("kimi_looking_upward_4x2.png", 4, 2, 8, true);
const kimiLookDown = kimiAnimation("kimi_looking_downward_4x2.png", 4, 2, 8, true);

export const PLAYER_ANIMATIONS = {
  "character-one": {
    idle: animation(idle, 8, true, IDLE_SPRITE_SHEET),
    walk: animation(walk, 12, true, WALK_SPRITE_SHEET),
    run: animation(run, 15, true, RUN_SPRITE_SHEET),
    dash: animation(dash, DASH_ANIMATION_FPS, false, DASH_SPRITE_SHEET),
    airdash: animation(airdash, 75, false, AIR_DASH_SPRITE_SHEET),
    jump: animation(jump, 20, false, JUMP_SPRITE_SHEET),
    jumpAscent: animation(jumpAscent, 12, true, JUMP_ASCENT_SPRITE_SHEET),
    midair: animation(midair, 12, true, MIDAIR_SPRITE_SHEET),
    fall: animation(fall, 12, true, FALL_SPRITE_SHEET),
    land: animation(land, 20, false, LAND_SPRITE_SHEET),
    // Vertical forward slash (6x4, 24 frames) - fast attack.
    attack: animation(attack, 75, false, ATTACK_SPRITE_SHEET),
    niro_vertical_slash: animation(attack, 75, false, ATTACK_SPRITE_SHEET),
    heal: animation(heal, HEAL_ANIMATION_FPS, false, HEAL_SPRITE_SHEET),
    downAttack: animation(downattack, 40, false, DOWN_ATTACK_SPRITE_SHEET),
    upAttack: animation(upattack, 80, false, UP_ATTACK_SPRITE_SHEET),
    climb: animation(neutral, 8, true),
    damage: animation(damage, 13, false, DAMAGE_SPRITE_SHEET),
    death: animation(death, 25, false, DEATH_SPRITE_SHEET),
    lookUp: animation(lookUp, 8, true, LOOK_UP_SPRITE_SHEET),
    lookDown: animation(lookDown, 8, true, LOOK_DOWN_SPRITE_SHEET),
  },
  "character-two": {
    idle: kimiIdle,
    walk: kimiWalk,
    run: kimiRun,
    dash: kimiDash,
    airdash: kimiAirdash,
    jump: kimiJump,
    jumpAscent: kimiJumpAscent,
    midair: kimiMidair,
    fall: kimiFall,
    land: kimiLand,
    attack: kimiAttack,
    niro_vertical_slash: kimiAttack,
    heal: kimiHeal,
    downAttack: kimiDownAttack,
    upAttack: kimiAttack,
    climb: animation(kimiIdle.frames.slice(0, 6), 8, true, kimiIdle),
    damage: kimiDamage,
    death: kimiDeath,
    lookUp: kimiLookUp,
    lookDown: kimiLookDown,
  },
};

export function getPlayerAnimationName(name, health) {
  if (name === "hurt") return health === 0 ? "death" : "damage";
  if (name === "climbDown") return "climb";
  return name;
}

export function getPlayerAnimation(name, health, characterId) {
  name = getPlayerAnimationName(name, health);
  return PLAYER_ANIMATIONS[characterId]?.[name] || PLAYER_ANIMATIONS["character-one"].idle;
}

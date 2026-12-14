export const PLAYER_RENDER_SCALE = 1.1;

function createNiroSheet(fileName, imageWidth = 2720, imageHeight = 1530) {
  const columns = 4;
  const rows = 2;
  return {
    assetUrl: `/assets/sprites/${fileName}`,
    imageWidth,
    imageHeight,
    columns,
    rows,
    frameWidth: imageWidth / columns,
    frameHeight: imageHeight / rows,
    frameLayout: "grid",
  };
}

const SPRITE_SHEET = createNiroSheet("niro-idle-4x2.png");
const IDLE_SPRITE_SHEET = SPRITE_SHEET;
const WALK_SPRITE_SHEET = createNiroSheet("niro-walk-4x2.png");
const RUN_SPRITE_SHEET = createNiroSheet("niro-run-4x2.png");
const JUMP_SPRITE_SHEET = createNiroSheet("niro-jump-4x2.png");
const JUMP_ASCENT_SPRITE_SHEET = createNiroSheet(
  "niro-ascent-jump-4x2.png",
  2688,
  1512,
);
const FALL_SPRITE_SHEET = createNiroSheet("niro-fall-4x2.png");
const MIDAIR_SPRITE_SHEET = createNiroSheet(
  "niro-midair-4x2.png",
  2688,
  1512,
);
const LAND_SPRITE_SHEET = createNiroSheet("niro-land-4x2.png");
const DAMAGE_SPRITE_SHEET = createNiroSheet("niro-damage-4x2.png");
const DEATH_SPRITE_SHEET = createNiroSheet("niro-death-4x2.png");
const ATTACK_SPRITE_SHEET = createNiroSheet("niro-vertical-slash-4x2.png");
const HEAL_SPRITE_SHEET = createNiroSheet(
  "niro-healing-4x2.png",
  2688,
  1512,
);
const DOWN_ATTACK_SPRITE_SHEET = createNiroSheet("niro-downattack-4x2.png");
const UP_ATTACK_SPRITE_SHEET = createNiroSheet("niro-upattack-4x2.png");
const LOOK_UP_SPRITE_SHEET = createNiroSheet(
  "niro_looking_upward_4x2.png",
  2688,
  1512,
);
const LOOK_DOWN_SPRITE_SHEET = createNiroSheet(
  "Niro_looking_downward_4x2.png",
  2688,
  1512,
);
const DASH_SPRITE_SHEET = createNiroSheet("niro-dash-4x2.png");
const AIR_DASH_SPRITE_SHEET = createNiroSheet("niro-airdash-4x2.png");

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

function durationPreservingAnimation(frames, previousFrameCount, previousFps, sheet) {
  return animation(
    frames,
    (frames.length * previousFps) / previousFrameCount,
    false,
    sheet,
  );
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
const attack = gridFrames(ATTACK_SPRITE_SHEET);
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
const death = gridFrames(DEATH_SPRITE_SHEET);
const lookUp = gridFrames(LOOK_UP_SPRITE_SHEET);
const lookDown = gridFrames(LOOK_DOWN_SPRITE_SHEET);

// The original 24-frame Niro dash played over the 320 ms gameplay dash.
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
    dash: durationPreservingAnimation(dash, 24, DASH_ANIMATION_FPS, DASH_SPRITE_SHEET),
    airdash: durationPreservingAnimation(airdash, 12, 75, AIR_DASH_SPRITE_SHEET),
    jump: durationPreservingAnimation(jump, 16, 20, JUMP_SPRITE_SHEET),
    jumpAscent: animation(jumpAscent, 12, true, JUMP_ASCENT_SPRITE_SHEET),
    midair: animation(midair, 12, true, MIDAIR_SPRITE_SHEET),
    fall: animation(fall, 12, true, FALL_SPRITE_SHEET),
    land: durationPreservingAnimation(land, 8, 20, LAND_SPRITE_SHEET),
    attack: durationPreservingAnimation(attack, 24, 75, ATTACK_SPRITE_SHEET),
    niro_vertical_slash: durationPreservingAnimation(
      attack,
      24,
      75,
      ATTACK_SPRITE_SHEET,
    ),
    heal: durationPreservingAnimation(heal, 30, HEAL_ANIMATION_FPS, HEAL_SPRITE_SHEET),
    downAttack: durationPreservingAnimation(
      downattack,
      24,
      40,
      DOWN_ATTACK_SPRITE_SHEET,
    ),
    upAttack: durationPreservingAnimation(
      upattack,
      24,
      40,
      UP_ATTACK_SPRITE_SHEET,
    ),
    climb: animation(neutral, 8, true),
    damage: animation(damage, 13, false, DAMAGE_SPRITE_SHEET),
    death: durationPreservingAnimation(death, 15, 25, DEATH_SPRITE_SHEET),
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

import { getAnimationMotion } from "../AnimationMotion.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

const PATROL_SPEED = 80;
const SCORPION_FRAME_WIDTH = 2720 / 8;
const SCORPION_FRAME_HEIGHT = (1530 - 2) / 8;
const SCORPION_ASPECT = SCORPION_FRAME_WIDTH / SCORPION_FRAME_HEIGHT;
const ENEMY_FADE_DURATION = 0.5 / ANIMATION_SPEED_MULTIPLIER;

export const SCORPION_WALK_ANIMATION = Object.freeze({
  columns: 8,
  rows: 8,
  frameCount: 64,
  fps: 10 * ANIMATION_SPEED_MULTIPLIER,
  trailingPadding: 2,
});

export function createScorpionEnemy(enemy) {
  // Keep collision/render size aligned to the visible scorpion sprite.
  const baseWidth = enemy.width > 0 ? enemy.width : 120;
  const width = Math.round(baseWidth * 1.2);
  const height = Math.max(1, Math.round(width / SCORPION_ASPECT));
  const baseLeft = Number.isFinite(enemy.patrolLeft) ? enemy.patrolLeft : enemy.x;
  const baseRight = Number.isFinite(enemy.patrolRight)
    ? enemy.patrolRight
    : enemy.x + (enemy.width || width);
  // If Tiled/platform bounds didn't provide a real patrol range, give the
  // scorpion room to walk so it doesn't stay frozen in place.
  let patrolLeft = baseLeft;
  let patrolRight = Math.max(baseRight, baseLeft + width);
  if (patrolRight - patrolLeft <= width + 2) {
    patrolLeft = baseLeft - 80;
    patrolRight = baseLeft + width + 220;
  }

  return {
    ...enemy,
    width,
    height,
    // Keep feet anchored to the original spawn bottom when normalizing size.
    y: enemy.y + (enemy.height || height) - height,
    patrolLeft,
    patrolRight,
    state: "patrol",
    stateTime: 0,
    animationTime: 0,
    patrolSpeed: PATROL_SPEED,
    health: 2,
    maxHealth: 2,
    damageTime: 0,
  };
}

export function updateScorpionEnemy(enemy, _player, deltaSeconds) {
  enemy.animationTime += deltaSeconds;

  const patrolLeft = enemy.patrolLeft;
  const patrolRight = Math.max(patrolLeft, enemy.patrolRight - enemy.width);
  if (patrolRight <= patrolLeft) {
    enemy.x = patrolLeft;
    return;
  }

  const nextX = enemy.x + enemy.direction * enemy.patrolSpeed * deltaSeconds;
  if (nextX <= patrolLeft) {
    enemy.x = patrolLeft;
    enemy.direction = 1;
  } else if (nextX >= patrolRight) {
    enemy.x = patrolRight;
    enemy.direction = -1;
  } else {
    enemy.x = nextX;
  }
}

export function renderScorpionEnemy(context, enemy, spriteSheet) {
  if (!spriteSheet) {
    throw new Error("Scorpion walk sprite sheet is not loaded.");
  }
  const frameIndex =
    Math.floor(enemy.animationTime * SCORPION_WALK_ANIMATION.fps) %
    SCORPION_WALK_ANIMATION.frameCount;
  const sourceX =
    (frameIndex % SCORPION_WALK_ANIMATION.columns) * spriteSheet.frameWidth;
  const sourceY =
    Math.floor(frameIndex / SCORPION_WALK_ANIMATION.columns) *
    spriteSheet.frameHeight;
  const drawWidth = enemy.width;
  const drawHeight = enemy.height;
  const motion = getAnimationMotion({
    state: "walk",
    time: enemy.animationTime,
    frameCount: SCORPION_WALK_ANIMATION.frameCount,
    fps: SCORPION_WALK_ANIMATION.fps,
  });

  context.save();
  context.translate(
    enemy.x + enemy.width / 2 + motion.offsetX,
    enemy.y + enemy.height + motion.offsetY,
  );
  context.rotate(motion.rotation);
  context.scale(motion.scaleX, motion.scaleY);
  context.scale(enemy.direction || 1, 1);
  if (enemy.dying && enemy.fadeTime > 0) {
    context.globalAlpha = enemy.fadeTime / ENEMY_FADE_DURATION;
  }
  if (enemy.damageTime > 0) {
    context.filter = "brightness(0) invert(1)";
    context.shadowColor = "#fff";
    context.shadowBlur = 28;
  }
  context.drawImage(
    spriteSheet.image,
    sourceX,
    sourceY,
    spriteSheet.frameWidth,
    spriteSheet.frameHeight,
    -drawWidth / 2,
    -drawHeight,
    drawWidth,
    drawHeight,
  );
  context.restore();
}

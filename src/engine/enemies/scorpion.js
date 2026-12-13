import { getAnimationMotion } from "../AnimationMotion.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

const PATROL_SPEED = 80;
const CHASE_SPEED = 150;
const VIEW_RANGE = 480;
const LEASH_RANGE = 620;
const ATTACK_REACH = 44;
const ATTACK_WINDUP = 0.16;
const ATTACK_HIT_TIME = 0.32;
const ATTACK_LUNGE_END = 0.36;
const ATTACK_DURATION = 0.5;
const ATTACK_COOLDOWN = 0.35;
const ATTACK_LUNGE_SPEED = 180;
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
    chaseSpeed: CHASE_SPEED,
    attackCooldown: 0,
    attackHitPending: false,
    attackHitQueued: false,
    health: 2,
    maxHealth: 2,
    damageTime: 0,
  };
}

function setScorpionState(enemy, state) {
  if (enemy.state === state) return;
  enemy.state = state;
  enemy.stateTime = 0;
  if (state === "attack") {
    enemy.attackHitPending = false;
    enemy.attackHitQueued = false;
  }
}

function playerDistance(enemy, player) {
  const deltaX =
    player.x + player.width / 2 - (enemy.x + enemy.width / 2);
  const deltaY =
    player.y + player.height / 2 - (enemy.y + enemy.height / 2);
  return { deltaX, deltaY, squared: deltaX * deltaX + deltaY * deltaY };
}

function playerInAttackRange(enemy, player, deltaX, deltaY) {
  return (
    Math.abs(deltaX) <=
      (enemy.width + player.width) / 2 + ATTACK_REACH &&
    Math.abs(deltaY) <= (enemy.height + player.height) / 2 + 20
  );
}

function moveScorpion(enemy, distance) {
  const patrolRight = Math.max(enemy.patrolLeft, enemy.patrolRight - enemy.width);
  enemy.x = Math.max(
    enemy.patrolLeft,
    Math.min(patrolRight, enemy.x + distance),
  );
}

export function getScorpionAttackCollisionShape(enemy) {
  const width = Math.max(36, enemy.width * 0.68);
  const reach = Math.min(20, enemy.width * 0.14);
  return {
    x:
      enemy.direction > 0
        ? enemy.x + enemy.width - width + reach
        : enemy.x - reach,
    y: enemy.y + enemy.height * 0.12,
    width,
    height: enemy.height * 0.76,
  };
}

export function updateScorpionEnemy(enemy, player, deltaSeconds) {
  const delta = Math.max(0, Number.isFinite(deltaSeconds) ? deltaSeconds : 0);
  enemy.animationTime += delta;
  enemy.stateTime += delta;
  enemy.attackCooldown = Math.max(0, enemy.attackCooldown - delta);

  const patrolLeft = enemy.patrolLeft;
  const patrolRight = Math.max(patrolLeft, enemy.patrolRight - enemy.width);
  const { deltaX, deltaY, squared: distanceSquared } =
    playerDistance(enemy, player);

  if (enemy.state === "patrol") {
    if (distanceSquared <= VIEW_RANGE * VIEW_RANGE) {
      setScorpionState(enemy, "chase");
    }
  } else if (distanceSquared > LEASH_RANGE * LEASH_RANGE) {
    setScorpionState(enemy, "patrol");
    enemy.attackHitPending = false;
    enemy.attackHitQueued = false;
    return;
  }

  if (enemy.state === "attack") {
    const previousStateTime = Math.max(0, enemy.stateTime - delta);
    if (!enemy.attackHitQueued && enemy.stateTime >= ATTACK_HIT_TIME) {
      enemy.attackHitPending = true;
      enemy.attackHitQueued = true;
    }
    const lungeTime = Math.max(
      0,
      Math.min(enemy.stateTime, ATTACK_LUNGE_END) -
        Math.max(previousStateTime, ATTACK_WINDUP),
    );
    if (lungeTime > 0) {
      moveScorpion(
        enemy,
        enemy.direction * ATTACK_LUNGE_SPEED * lungeTime,
      );
    }
    if (enemy.stateTime >= ATTACK_DURATION) {
      enemy.attackCooldown = ATTACK_COOLDOWN;
      setScorpionState(enemy, "chase");
    }
    return;
  }

  if (enemy.state === "chase") {
    if (deltaX !== 0) enemy.direction = Math.sign(deltaX);
    if (
      enemy.attackCooldown === 0 &&
      playerInAttackRange(enemy, player, deltaX, deltaY)
    ) {
      setScorpionState(enemy, "attack");
      return;
    }

    const stopDistance = (enemy.width + player.width) / 2;
    const travel = Math.min(
      Math.max(0, Math.abs(deltaX) - stopDistance),
      enemy.chaseSpeed * delta,
    );
    moveScorpion(enemy, Math.sign(deltaX) * travel);
    return;
  }

  if (patrolRight <= patrolLeft) {
    enemy.x = patrolLeft;
    return;
  }

  const nextX = enemy.x + enemy.direction * enemy.patrolSpeed * delta;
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
    state: enemy.state === "attack" ? "attack" : enemy.state,
    time: enemy.state === "attack" ? enemy.stateTime : enemy.animationTime,
    frameCount:
      enemy.state === "attack"
        ? ATTACK_DURATION * SCORPION_WALK_ANIMATION.fps
        : SCORPION_WALK_ANIMATION.frameCount,
    fps: SCORPION_WALK_ANIMATION.fps,
    loop: enemy.state !== "attack",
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

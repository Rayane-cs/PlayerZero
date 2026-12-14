import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";
import { hitboxesOverlap } from "../CombatHitboxes.js";

export const ANCIENT_ENEMY_ANIMATION = Object.freeze({
  columns: 4,
  rows: 2,
  frameCount: 8,
  fps: 10 * ANIMATION_SPEED_MULTIPLIER,
});
export const ANCIENT_ENEMY_DEATH_DURATION =
  8 / ANCIENT_ENEMY_ANIMATION.fps;

const ANCIENT_ENEMY_FRAME_HEIGHT = 1512 / ANCIENT_ENEMY_ANIMATION.rows;
const JACKAL_GROUND_CONTACT_RATIO = 744 / ANCIENT_ENEMY_FRAME_HEIGHT;
const SCARAB_GROUND_CONTACT_RATIO = 661 / ANCIENT_ENEMY_FRAME_HEIGHT;
const JACKAL_SIZE_MULTIPLIER = 5.5;
const SCARAB_SIZE_MULTIPLIER = 2.5;
const ATTACK_DURATION = 0.5;
const ATTACK_COOLDOWN = 0.35;
const ATTACK_HIT_TIME = 0.32;
const ATTACK_LUNGE_SPEED = 180;

export function createAncientEnemy(enemy, enemyType) {
  const baseWidth = enemy.width > 0 ? enemy.width : 120;
  const width = Math.round(
    baseWidth *
      (enemyType === "Scarab"
        ? SCARAB_SIZE_MULTIPLIER
        : JACKAL_SIZE_MULTIPLIER),
  );
  const height = Math.round(width * 0.72);
  const baseLeft = Number.isFinite(enemy.patrolLeft) ? enemy.patrolLeft : enemy.x;
  const baseRight = Number.isFinite(enemy.patrolRight)
    ? enemy.patrolRight
    : enemy.x + (enemy.width || width);
  let patrolLeft = baseLeft;
  let patrolRight = Math.max(baseRight, baseLeft + width);
  if (patrolRight - patrolLeft <= width + 2) {
    patrolLeft = baseLeft - 80;
    patrolRight = baseLeft + width + 220;
  }

  return {
    ...enemy,
    enemyType,
    width,
    height,
    groundContactRatio:
      enemyType === "Jackal"
        ? JACKAL_GROUND_CONTACT_RATIO
        : SCARAB_GROUND_CONTACT_RATIO,
    y: enemy.y + (enemy.height || height) - height,
    patrolLeft,
    patrolRight,
    state: enemyType === "Scarab" && enemy.scarabField ? "idle" : "patrol",
    stateTime: 0,
    animationTime: 0,
    patrolSpeed: enemyType === "Jackal" ? 90 : 60,
    chaseSpeed: enemyType === "Jackal" ? 170 : 120,
    attackCooldown: 0,
    attackHitPending: false,
    attackHitQueued: false,
    damageTime: 0,
    damageAnimationTime: 0,
    deathAnimationTime: 0,
  };
}

function setState(enemy, state) {
  if (enemy.state === state) return;
  enemy.state = state;
  enemy.stateTime = 0;
  enemy.attackHitPending = false;
  enemy.attackHitQueued = false;
}

function distanceToPlayer(enemy, player) {
  const deltaX =
    player.x + player.width / 2 - (enemy.x + enemy.width / 2);
  const deltaY =
    player.y + player.height / 2 - (enemy.y + enemy.height / 2);
  return { deltaX, deltaY, squared: deltaX * deltaX + deltaY * deltaY };
}

function moveEnemy(enemy, distance) {
  const patrolRight = Math.max(enemy.patrolLeft, enemy.patrolRight - enemy.width);
  enemy.x = Math.max(
    enemy.patrolLeft,
    Math.min(patrolRight, enemy.x + distance),
  );
}

export function getAncientEnemyAttackCollisionShape(enemy) {
  const width = Math.max(36, enemy.width * 0.68);
  const reach = Math.min(24, enemy.width * 0.16);
  return {
    x: enemy.direction > 0
      ? enemy.x + enemy.width - width + reach
      : enemy.x - reach,
    y: enemy.y + enemy.height * 0.14,
    width,
    height: enemy.height * 0.72,
  };
}

export function updateAncientEnemy(enemy, player, deltaSeconds) {
  const delta = Math.max(0, Number.isFinite(deltaSeconds) ? deltaSeconds : 0);
  enemy.animationTime += delta;
  enemy.stateTime += delta;
  enemy.attackCooldown = Math.max(0, enemy.attackCooldown - delta);
  if (enemy.damageTime > 0) enemy.damageAnimationTime += delta;

  const fieldControlledScarab =
    enemy.enemyType === "Scarab" && enemy.scarabField;
  const playerInScarabField =
    fieldControlledScarab &&
    hitboxesOverlap(player, enemy.scarabField);
  if (fieldControlledScarab && enemy.state === "idle") {
    if (!playerInScarabField) return;
    setState(enemy, "chase");
  }

  const { deltaX, deltaY, squared } = distanceToPlayer(enemy, player);
  if (enemy.state === "patrol" && squared <= 480 * 480) {
    setState(enemy, "chase");
  } else if (
    enemy.state !== "patrol" &&
    enemy.state !== "idle" &&
    squared > 620 * 620 &&
    !playerInScarabField
  ) {
    setState(enemy, fieldControlledScarab ? "idle" : "patrol");
    enemy.attackHitPending = false;
    enemy.attackHitQueued = false;
  }

  if (enemy.state === "idle") return;

  if (enemy.state === "attack") {
    if (!enemy.attackHitQueued && enemy.stateTime >= ATTACK_HIT_TIME) {
      enemy.attackHitPending = true;
      enemy.attackHitQueued = true;
    }
    if (enemy.stateTime < ATTACK_HIT_TIME) {
      moveEnemy(enemy, enemy.direction * ATTACK_LUNGE_SPEED * delta);
    }
    if (enemy.stateTime >= ATTACK_DURATION) {
      enemy.attackCooldown = ATTACK_COOLDOWN;
      setState(enemy, "chase");
    }
    return;
  }

  if (enemy.state === "chase") {
    if (deltaX !== 0) enemy.direction = Math.sign(deltaX);
    const inRange =
      Math.abs(deltaX) <= (enemy.width + player.width) / 2 + 44 &&
      Math.abs(deltaY) <= (enemy.height + player.height) / 2 + 20;
    if (enemy.attackCooldown === 0 && inRange) {
      setState(enemy, "attack");
      return;
    }
    const stopDistance = (enemy.width + player.width) / 2;
    const travel = Math.min(
      Math.max(0, Math.abs(deltaX) - stopDistance),
      enemy.chaseSpeed * delta,
    );
    moveEnemy(enemy, Math.sign(deltaX) * travel);
    return;
  }

  const patrolRight = Math.max(enemy.patrolLeft, enemy.patrolRight - enemy.width);
  if (patrolRight <= enemy.patrolLeft) {
    enemy.x = enemy.patrolLeft;
    return;
  }
  const nextX = enemy.x + enemy.direction * enemy.patrolSpeed * delta;
  if (nextX <= enemy.patrolLeft) {
    enemy.x = enemy.patrolLeft;
    enemy.direction = 1;
  } else if (nextX >= patrolRight) {
    enemy.x = patrolRight;
    enemy.direction = -1;
  } else {
    enemy.x = nextX;
  }
}

export function renderAncientEnemy(context, enemy, sprites) {
  if (!sprites) throw new Error(`${enemy.enemyType} sprite sheets are not loaded.`);
  const selected = enemy.dying
    ? sprites.explode
    : enemy.damageTime > 0
      ? sprites.damage
      : enemy.state === "attack"
        ? sprites.attack
        : enemy.state === "chase" &&
          enemy.enemyType === "Jackal" &&
          sprites.walk
          ? sprites.walk
          : sprites.idle;
  const animationTime = enemy.dying
    ? enemy.deathAnimationTime
    : enemy.damageTime > 0
      ? enemy.damageAnimationTime
      : enemy.animationTime;
  const rawFrame = Math.floor(animationTime * ANCIENT_ENEMY_ANIMATION.fps);
  const frameIndex = enemy.dying
    ? Math.min(ANCIENT_ENEMY_ANIMATION.frameCount - 1, rawFrame)
    : rawFrame % ANCIENT_ENEMY_ANIMATION.frameCount;
  const sourceX =
    (frameIndex % ANCIENT_ENEMY_ANIMATION.columns) * selected.frameWidth;
  const sourceY =
    Math.floor(frameIndex / ANCIENT_ENEMY_ANIMATION.columns) *
    selected.frameHeight;

  context.save();
  context.translate(
    enemy.x + enemy.width / 2,
    enemy.y + enemy.height,
  );
  context.scale(enemy.direction || 1, 1);
  if (enemy.dying) context.globalAlpha = 1;
  if (enemy.damageTime > 0) {
    context.filter = "brightness(0) invert(1)";
  }
  context.drawImage(
    selected.image,
    sourceX,
    sourceY,
    selected.frameWidth,
    selected.frameHeight,
    -enemy.width / 2,
    -enemy.height,
    enemy.width,
    enemy.height,
  );
  context.restore();
}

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

const JACKAL_LOCOMOTION_ANIMATION_FPS = 6 * ANIMATION_SPEED_MULTIPLIER;
const ANCIENT_ENEMY_FRAME_HEIGHT = 1512 / ANCIENT_ENEMY_ANIMATION.rows;
const JACKAL_GROUND_CONTACT_RATIO = 744 / ANCIENT_ENEMY_FRAME_HEIGHT;
const SCARAB_GROUND_CONTACT_RATIO = 661 / ANCIENT_ENEMY_FRAME_HEIGHT;
const JACKAL_SIZE_MULTIPLIER = 5.5;
const SCARAB_SIZE_MULTIPLIER = 2.5;
const ATTACK_DURATION = 0.5;
const ATTACK_COOLDOWN = 0.35;
const ATTACK_HIT_TIME = 0.32;
const ATTACK_LUNGE_SPEED = 180;
const SCARAB_FLIGHT_SPEED = 180;
const SCARAB_AIR_POSITION_ATTEMPTS = 128;
const SCARAB_WAYPOINT_RADIUS = 12;

function isAirPositionClear(position, collisionRects) {
  return !collisionRects.some(
    (rect) =>
      position.x < rect.x + rect.width &&
      position.x + position.width > rect.x &&
      position.y < rect.y + rect.height &&
      position.y + position.height > rect.y,
  );
}

function getRandomAirPosition(enemy, worldBounds, collisionRects) {
  const left = worldBounds.left;
  const top = worldBounds.top;
  const right = worldBounds.right - enemy.width;
  const bottom = worldBounds.bottom - enemy.height;
  if (
    ![left, top, right, bottom].every(Number.isFinite) ||
    right < left ||
    bottom < top
  ) {
    throw new Error("Scarab flight requires valid room bounds larger than the enemy.");
  }

  for (let attempt = 0; attempt < SCARAB_AIR_POSITION_ATTEMPTS; attempt += 1) {
    const position = {
      x: left + Math.random() * (right - left),
      y: top + Math.random() * (bottom - top),
      width: enemy.width,
      height: enemy.height,
    };
    if (isAirPositionClear(position, collisionRects)) {
      return position;
    }
  }
  throw new Error("Could not find a clear in-bounds position for a flying Scarab.");
}

function updateScarabFlight(enemy, delta, worldBounds, collisionRects) {
  if (!worldBounds) {
    throw new Error("Scarab flight update requires room bounds.");
  }
  if (!enemy.wanderTarget) {
    enemy.wanderTarget = getRandomAirPosition(enemy, worldBounds, collisionRects);
  }

  const deltaX = enemy.wanderTarget.x - enemy.x;
  const deltaY = enemy.wanderTarget.y - enemy.y;
  const distance = Math.hypot(deltaX, deltaY);
  if (distance <= SCARAB_WAYPOINT_RADIUS) {
    enemy.wanderTarget = getRandomAirPosition(enemy, worldBounds, collisionRects);
    return;
  }

  const travel = Math.min(distance, SCARAB_FLIGHT_SPEED * delta);
  const stepCount = Math.max(1, Math.ceil(travel / 16));
  for (let step = 1; step <= stepCount; step += 1) {
    const progress = (travel * step) / stepCount / distance;
    const position = {
      x: enemy.x + deltaX * progress,
      y: enemy.y + deltaY * progress,
      width: enemy.width,
      height: enemy.height,
    };
    if (!isAirPositionClear(position, collisionRects)) {
      enemy.wanderTarget = getRandomAirPosition(enemy, worldBounds, collisionRects);
      return;
    }
  }
  enemy.x += (deltaX / distance) * travel;
  enemy.y += (deltaY / distance) * travel;
  if (deltaX !== 0) enemy.direction = Math.sign(deltaX);
  if (distance - travel <= SCARAB_WAYPOINT_RADIUS) {
    enemy.wanderTarget = getRandomAirPosition(enemy, worldBounds, collisionRects);
  }
}

export function createAncientEnemy(enemy, enemyType, flightContext = {}) {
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

  const created = {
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
    state: enemyType === "Scarab" ? "wander" : "patrol",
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
    spawning: true,
    spawnAnimationTime: 0,
    spawnAnimationDuration: ANCIENT_ENEMY_DEATH_DURATION,
  };

  if (enemyType === "Scarab") {
    created.grounded = false;
    created.fallVelocityY = 0;
    const { worldBounds, collisionRects = [] } = flightContext ?? {};
    if (!worldBounds) {
      throw new Error("Scarab creation requires room bounds.");
    }
    const start = getRandomAirPosition(created, worldBounds, collisionRects);
    created.x = start.x;
    created.y = start.y;
    created.wanderTarget = getRandomAirPosition(
      created,
      worldBounds,
      collisionRects,
    );
  }

  return created;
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

function moveEnemy(enemy, distance, worldBounds) {
  const left = Number.isFinite(worldBounds?.left)
    ? worldBounds.left
    : enemy.patrolLeft;
  const right = Number.isFinite(worldBounds?.right)
    ? worldBounds.right
    : enemy.patrolRight;
  const patrolRight = Math.max(left, right - enemy.width);
  enemy.x = Math.max(
    left,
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

export function updateAncientEnemy(
  enemy,
  player,
  deltaSeconds,
  worldBounds,
  collisionRects = [],
) {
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
  const { deltaX, deltaY, squared } = distanceToPlayer(enemy, player);
  if (enemy.enemyType === "Scarab" && enemy.state === "wander") {
    const foundPlayer = fieldControlledScarab
      ? playerInScarabField
      : squared <= 480 * 480;
    if (foundPlayer) {
      setState(enemy, "chase");
    } else {
      updateScarabFlight(enemy, delta, worldBounds, collisionRects);
      return;
    }
  }

  if (enemy.state === "patrol" && squared <= 480 * 480) {
    setState(enemy, "chase");
  }

  if (enemy.state === "idle") return;

  if (enemy.state === "attack") {
    if (!enemy.attackHitQueued && enemy.stateTime >= ATTACK_HIT_TIME) {
      enemy.attackHitPending = true;
      enemy.attackHitQueued = true;
    }
    if (enemy.stateTime < ATTACK_HIT_TIME) {
      moveEnemy(enemy, enemy.direction * ATTACK_LUNGE_SPEED * delta, worldBounds);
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
    moveEnemy(enemy, Math.sign(deltaX) * travel, worldBounds);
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
  const selected = enemy.dying || enemy.spawning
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
    : enemy.spawning
      ? enemy.spawnAnimationTime
    : enemy.damageTime > 0
      ? enemy.damageAnimationTime
      : enemy.animationTime;
  const animationFps =
    enemy.enemyType === "Jackal" &&
    (selected === sprites.idle || selected === sprites.walk)
      ? JACKAL_LOCOMOTION_ANIMATION_FPS
      : ANCIENT_ENEMY_ANIMATION.fps;
  const rawFrame = Math.floor(animationTime * animationFps);
  const frameIndex = enemy.dying
    ? Math.min(ANCIENT_ENEMY_ANIMATION.frameCount - 1, rawFrame)
    : enemy.spawning
      ? Math.max(0, ANCIENT_ENEMY_ANIMATION.frameCount - 1 - rawFrame)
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
  if (enemy.spawning) {
    context.globalAlpha = Math.min(
      1,
      enemy.spawnAnimationTime / enemy.spawnAnimationDuration,
    );
  } else if (enemy.dying) {
    context.globalAlpha = 1;
  }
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

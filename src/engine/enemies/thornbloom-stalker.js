import { hitboxesOverlap } from "../CombatHitboxes.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

const SPRITE_SHEET = Object.freeze({
  imageWidth: 2720,
  imageHeight: 1530,
  columns: 6,
  rows: 4,
  frameWidth: 453,
  frameHeight: 382,
  frameCount: 24,
  trailingPadding: 2,
});
const SPRITE_BASE_URL =
  "/assets/worlds/world-2/enemies/Thornbloom%20Stalker/";
const PATROL_SPEED = 72;
const CHASE_SPEED = 130;
const PATROL_REST_SECONDS = 0.65;
const ATTACK_HIT_FRAME = 10;
const ATTACK_RECOVERY_SECONDS = 0.45;

function animation(fileName, fps, loop = true) {
  return Object.freeze({
    ...SPRITE_SHEET,
    assetUrl: `${SPRITE_BASE_URL}${fileName}`,
    fps: fps * ANIMATION_SPEED_MULTIPLIER,
    loop,
  });
}

export const THORNBLOOM_ANIMATIONS = Object.freeze({
  idle: animation("thornbloom_stalker_idle_6x4.png", 8),
  walk: animation("thornbloom_stalker_walk_6x4.png", 12),
  run: animation("thornbloom_stalker_run_6x4.png", 16),
  attack: animation("thornbloom_stalker_attack_6x4.png", 18, false),
  damage: animation("thornbloom_stalker_damage_6x4.png", 24, false),
  death: animation("thornbloom_stalker_death_6x4.png", 24, false),
});

function copyShape(shape) {
  return {
    ...shape,
    points: shape.points?.map((point) => ({ ...point })),
  };
}

function translateShape(shape, moveX, moveY) {
  if (Number.isFinite(shape.x)) shape.x += moveX;
  if (Number.isFinite(shape.y)) shape.y += moveY;
  if (shape.points) {
    for (const point of shape.points) {
      point.x += moveX;
      point.y += moveY;
    }
  }
}

function moveStalker(enemy, moveX) {
  if (moveX === 0) return;
  enemy.x += moveX;
  for (const shape of [
    ...enemy.collisionShapes,
    ...enemy.fieldShapes,
    ...enemy.attackFieldShapes,
  ]) {
    translateShape(shape, moveX, 0);
  }
}

function setState(enemy, state) {
  if (enemy.state === state) return;
  enemy.state = state;
  enemy.stateTime = 0;
  enemy.animationTime = 0;
  if (state === "attack") {
    enemy.attackHitPending = false;
    enemy.attackHitQueued = false;
  }
}

function passiveState(enemy) {
  return enemy.moving ? "patrol" : "idle";
}

function playerInField(enemy, player) {
  return enemy.fieldShapes.some((shape) => hitboxesOverlap(player, shape));
}

function playerInAttackField(enemy, player) {
  return enemy.attackFieldShapes.some((shape) => hitboxesOverlap(player, shape));
}

function animationDuration(name) {
  const { fps, frameCount } = THORNBLOOM_ANIMATIONS[name];
  return frameCount / fps;
}

export function createThornbloomStalker(enemy) {
  const properties = enemy.properties;
  const patrolLeft = Math.min(properties.a, properties.b);
  const patrolRight = Math.max(properties.a, properties.b);
  const moving = properties.moving === 1;
  const x = moving
    ? Math.max(patrolLeft, Math.min(patrolRight, enemy.x))
    : enemy.x;
  const target =
    Math.abs(x - properties.a) <= Math.abs(x - properties.b)
      ? properties.b
      : properties.a;
  const stalker = {
    ...enemy,
    moving,
    patrolLeft,
    patrolRight,
    direction:
      Math.sign(target - x) || Math.sign(properties.b - properties.a) || 1,
    collisionShapes: (enemy.collisionShapes || []).map(copyShape),
    fieldShapes: (enemy.fieldShapes || []).map(copyShape),
    attackFieldShapes: (enemy.attackFieldShapes || []).map(copyShape),
    state: moving ? "patrol" : "idle",
    stateTime: 0,
    animationTime: 0,
    attackCooldown: 0,
    attackHitPending: false,
    attackHitQueued: false,
    alerted: false,
  };
  moveStalker(stalker, x - enemy.x);
  return stalker;
}

export function startThornbloomStalkerDamage(enemy) {
  if (enemy.dying) return;
  enemy.damageTime = 0.15 / ANIMATION_SPEED_MULTIPLIER;
  enemy.attackHitPending = false;
  setState(enemy, "damage");
}

export function startThornbloomStalkerDeath(enemy) {
  enemy.dying = true;
  enemy.damageTime = 0;
  enemy.attackHitPending = false;
  setState(enemy, "death");
}

export function updateThornbloomStalker(enemy, player, deltaSeconds) {
  if (!enemy.active) return;

  enemy.stateTime += deltaSeconds;
  enemy.animationTime += deltaSeconds;
  enemy.attackCooldown = Math.max(0, enemy.attackCooldown - deltaSeconds);
  enemy.damageTime = Math.max(0, enemy.damageTime - deltaSeconds);

  if (enemy.dying) {
    if (enemy.stateTime >= animationDuration("death")) enemy.active = false;
    return;
  }

  const inAttackField = playerInAttackField(enemy, player);
  enemy.alerted = playerInField(enemy, player) || inAttackField;
  if (enemy.state === "damage") {
    if (enemy.stateTime >= animationDuration("damage")) {
      setState(enemy, enemy.alerted ? "chase" : passiveState(enemy));
    }
    return;
  }

  if (enemy.state === "attack") {
    if (
      !enemy.attackHitQueued &&
      enemy.stateTime >= ATTACK_HIT_FRAME / THORNBLOOM_ANIMATIONS.attack.fps
    ) {
      enemy.attackHitPending = true;
      enemy.attackHitQueued = true;
    }
    if (enemy.stateTime >= animationDuration("attack")) {
      enemy.attackCooldown = ATTACK_RECOVERY_SECONDS;
      setState(enemy, enemy.alerted ? "chase" : passiveState(enemy));
    }
    return;
  }

  if (enemy.alerted) {
    const enemyCenterX = enemy.x + enemy.width / 2;
    const playerCenterX = player.x + player.width / 2;
    const distanceX = playerCenterX - enemyCenterX;
    enemy.direction = Math.sign(distanceX) || enemy.direction;
    if (inAttackField) {
      setState(enemy, enemy.attackCooldown === 0 ? "attack" : "idle");
      return;
    }

    setState(enemy, "chase");
    const stopDistance = (enemy.width + player.width) / 2;
    const travel = Math.min(
      Math.max(0, Math.abs(distanceX) - stopDistance),
      CHASE_SPEED * deltaSeconds,
    );
    moveStalker(enemy, Math.sign(distanceX) * travel);
    return;
  }

  if (enemy.state === "chase") setState(enemy, passiveState(enemy));
  if (!enemy.moving) {
    setState(enemy, "idle");
    return;
  }
  if (enemy.state === "idle") {
    if (enemy.stateTime >= PATROL_REST_SECONDS) setState(enemy, "patrol");
    return;
  }

  const targetX = enemy.direction > 0 ? enemy.patrolRight : enemy.patrolLeft;
  const nextX = enemy.x + enemy.direction * PATROL_SPEED * deltaSeconds;
  if (
    (enemy.direction > 0 && nextX >= targetX) ||
    (enemy.direction < 0 && nextX <= targetX)
  ) {
    moveStalker(enemy, targetX - enemy.x);
    enemy.direction *= -1;
    setState(enemy, "idle");
    return;
  }
  moveStalker(enemy, nextX - enemy.x);
}

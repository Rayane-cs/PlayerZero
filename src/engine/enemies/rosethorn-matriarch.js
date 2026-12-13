import { hitboxesOverlap } from "../CombatHitboxes.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../../animation-speed.js";

const SPRITE_SHEET = Object.freeze({
  imageWidth: 2688,
  imageHeight: 1512,
  columns: 6,
  rows: 4,
  frameWidth: 448,
  frameHeight: 378,
  frameCount: 24,
  trailingPadding: 0,
});
const SPRITE_BASE_URL =
  "/assets/worlds/world-2/enemies/Rosethorn%20Matriarch/";
const PATROL_SPEED = 58;
const CHASE_SPEED = 118;
const PATROL_REST_SECONDS = 0.7;
const ATTACK_HIT_FRAME = 10;

function animation(fileName, fps, loop = true) {
  return Object.freeze({
    ...SPRITE_SHEET,
    assetUrl: `${SPRITE_BASE_URL}${fileName}`,
    fps: fps * ANIMATION_SPEED_MULTIPLIER,
    loop,
  });
}

export const ROSETHORN_ANIMATIONS = Object.freeze({
  idle: animation("rosethorn_matriarch_idle_6x4.png", 8),
  patrol: animation("rosethorn_matriarch_idle_6x4.png", 8),
  chase: animation("rosethorn_matriarch_idle_6x4.png", 10),
  vineSlash: animation("rosethorn_matriarch_vine_slash_6x4.png", 18, false),
  throwAttack: animation("rosethorn_matriarch_throw_attack_6x4.png", 18, false),
  damage: animation("rosethorn_matriarch_damage_6x4.png", 24, false),
  death: animation("rosethorn_matriarch_death_6x4.png", 24, false),
});

function copyShape(shape) {
  return { ...shape, points: shape.points?.map((point) => ({ ...point })) };
}

function translateShape(shape, moveX) {
  if (Number.isFinite(shape.x)) shape.x += moveX;
  if (shape.points) {
    for (const point of shape.points) point.x += moveX;
  }
}

function moveMatriarch(enemy, moveX) {
  if (moveX === 0) return;
  enemy.x += moveX;
  for (const shape of [...enemy.collisionShapes, ...enemy.fieldShapes, ...enemy.attackFieldShapes]) {
    translateShape(shape, moveX);
  }
}

function setState(enemy, state) {
  if (enemy.state === state) return;
  enemy.state = state;
  enemy.stateTime = 0;
  enemy.animationTime = 0;
  if (state === "vineSlash" || state === "throwAttack") {
    enemy.attackHitPending = false;
    enemy.attackHitQueued = false;
  }
}

function playerInField(enemy, player) {
  return enemy.fieldShapes.some((shape) => hitboxesOverlap(player, shape));
}

function playerInAttackField(enemy, player) {
  return enemy.attackFieldShapes.some((shape) => hitboxesOverlap(player, shape));
}

function animationDuration(name) {
  const animation = ROSETHORN_ANIMATIONS[name];
  return animation.frameCount / animation.fps;
}

export function createRosethornMatriarch(enemy) {
  const properties = enemy.properties;
  const patrolLeft = Math.min(properties.a, properties.b);
  const patrolRight = Math.max(properties.a, properties.b);
  const moving = properties.moving === 1;
  const x = moving ? Math.max(patrolLeft, Math.min(patrolRight, enemy.x)) : enemy.x;
  const target = Math.abs(x - properties.a) <= Math.abs(x - properties.b) ? properties.b : properties.a;
  const matriarch = {
    ...enemy,
    moving,
    patrolLeft,
    patrolRight,
    direction: Math.sign(target - x) || Math.sign(properties.b - properties.a) || 1,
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
  moveMatriarch(matriarch, x - enemy.x);
  return matriarch;
}

export function startRosethornMatriarchDamage(enemy) {
  if (enemy.dying) return;
  enemy.damageTime = 0.15 / ANIMATION_SPEED_MULTIPLIER;
  enemy.attackHitPending = false;
  setState(enemy, "damage");
}

export function startRosethornMatriarchDeath(enemy) {
  enemy.dying = true;
  enemy.damageTime = 0;
  enemy.attackHitPending = false;
  setState(enemy, "death");
}

export function updateRosethornMatriarch(enemy, player, deltaSeconds) {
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
  const inField = playerInField(enemy, player);
  enemy.alerted = inField || inAttackField;

  if (enemy.state === "damage") {
    if (enemy.stateTime >= animationDuration("damage")) {
      setState(enemy, enemy.alerted ? "chase" : enemy.moving ? "patrol" : "idle");
    }
    return;
  }

  if (enemy.state === "vineSlash" || enemy.state === "throwAttack") {
    if (
      !enemy.attackHitQueued &&
      enemy.stateTime >= ATTACK_HIT_FRAME / ROSETHORN_ANIMATIONS[enemy.state].fps
    ) {
      enemy.attackHitPending = true;
      enemy.attackHitQueued = true;
    }
    if (enemy.stateTime >= animationDuration(enemy.state)) {
      enemy.attackCooldown = enemy.state === "vineSlash" ? 0.75 : 1.5;
      setState(enemy, enemy.alerted ? "chase" : enemy.moving ? "patrol" : "idle");
    }
    return;
  }

  if (enemy.alerted) {
    const enemyCenterX = enemy.x + enemy.width / 2;
    const playerCenterX = player.x + player.width / 2;
    const distanceX = playerCenterX - enemyCenterX;
    enemy.direction = Math.sign(distanceX) || enemy.direction;
    if (enemy.attackCooldown === 0 && inAttackField) {
      setState(enemy, "vineSlash");
      return;
    }
    if (enemy.attackCooldown === 0 && inField) {
      setState(enemy, "throwAttack");
      return;
    }
    setState(enemy, "chase");
    const stopDistance = (enemy.width + player.width) / 2;
    const travel = Math.min(
      Math.max(0, Math.abs(distanceX) - stopDistance),
      CHASE_SPEED * deltaSeconds,
    );
    moveMatriarch(enemy, Math.sign(distanceX) * travel);
    return;
  }

  if (enemy.state === "chase") setState(enemy, enemy.moving ? "patrol" : "idle");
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
    moveMatriarch(enemy, targetX - enemy.x);
    enemy.direction *= -1;
    setState(enemy, "idle");
  } else {
    moveMatriarch(enemy, enemy.direction * PATROL_SPEED * deltaSeconds);
  }
}

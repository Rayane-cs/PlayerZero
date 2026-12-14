import {
  getCollisionShapeCenter,
  getPlayerSwordCollisionShape,
  hitboxesOverlap,
} from "./CombatHitboxes.js";
import {
  createScorpionEnemy,
  getScorpionAttackCollisionShape,
  updateScorpionEnemy,
} from "./enemies/scorpion.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";

function numberProperty(object, name, fallback) {
  const value = Number(object.properties[name]);
  return Number.isFinite(value) ? value : fallback;
}

export function createMatahaEncounters(spawns, defeatedEncounterIds = new Set()) {
  return spawns
    .filter((spawn) => {
      const encounterId = spawn.properties.encounterId;
      return !encounterId || !defeatedEncounterIds.has(encounterId);
    })
    .map((spawn) => {
      const enemy = {
        ...spawn,
        enemyType: spawn.properties.enemyType,
        damage: numberProperty(spawn, "damage", 1),
        health: Math.max(1, numberProperty(spawn, "health", 1)),
        maxHealth: Math.max(1, numberProperty(spawn, "health", 1)),
        direction: 1,
        patrolLeft: numberProperty(spawn, "patrolLeft", spawn.x),
        patrolRight: numberProperty(spawn, "patrolRight", spawn.x + spawn.width),
        arenaLeft: numberProperty(spawn, "arenaLeft", spawn.x - 320),
        arenaRight: numberProperty(spawn, "arenaRight", spawn.x + spawn.width + 320),
        state: "telegraph",
        stateTime: 0,
        nextDamageTime: 0,
        lastHitAttackId: -1,
        active: true,
      };
      if (enemy.enemyType === "Scorpion") return createScorpionEnemy(enemy);
      return enemy;
    });
}

export function updateMatahaEncounters(enemies, player, deltaSeconds) {
  for (const enemy of enemies) {
    if (!enemy.active) continue;

    if (enemy.dying) {
      enemy.fadeTime = Math.max(0, enemy.fadeTime - deltaSeconds);
      if (enemy.fadeTime === 0) {
        enemy.active = false;
      }
      continue;
    }

    if (enemy.damageTime > 0) {
      enemy.damageTime = Math.max(0, enemy.damageTime - deltaSeconds);
    }

    if (enemy.knockbackTime > 0) {
      const step = Math.min(deltaSeconds, enemy.knockbackTime);
      const minimumX =
        enemy.enemyType === "Scorpion" ? enemy.patrolLeft : enemy.arenaLeft;
      const maximumX =
        (enemy.enemyType === "Scorpion"
          ? enemy.patrolRight
          : enemy.arenaRight) - enemy.width;
      enemy.x = Math.max(
        minimumX,
        Math.min(
          maximumX,
          enemy.x + enemy.knockbackDirection * ENEMY_HIT_KNOCKBACK_SPEED * step,
        ),
      );
      enemy.knockbackTime = Math.max(0, enemy.knockbackTime - step);
      continue;
    }

    if (enemy.enemyType === "Scorpion") {
      updateScorpionEnemy(enemy, player, deltaSeconds);
      continue;
    }

    enemy.stateTime += deltaSeconds;
    if (enemy.state === "telegraph" && enemy.stateTime >= 0.9) {
      enemy.direction = player.x + player.width / 2 < enemy.x + enemy.width / 2 ? -1 : 1;
      enemy.state = "charge";
      enemy.stateTime = 0;
    } else if (enemy.state === "charge") {
      enemy.x += enemy.direction * 420 * deltaSeconds;
      enemy.x = Math.max(enemy.arenaLeft, Math.min(enemy.arenaRight - enemy.width, enemy.x));
      if (enemy.stateTime >= 0.6) {
        enemy.state = "recover";
        enemy.stateTime = 0;
      }
    } else if (enemy.state === "recover" && enemy.stateTime >= 1.1) {
      enemy.state = "telegraph";
      enemy.stateTime = 0;
    }
  }
}

export function resolveMatahaBreakableAttacks(
  player,
  layers,
  time,
  onHit,
) {
  if (player.attackTime <= 0) return 0;
  const attack = getPlayerSwordCollisionShape(player);
  if (!attack) return 0;

  let hits = 0;
  for (const layer of layers) {
    for (const tile of layer.tileObjects || []) {
      if (
        !tile.breakable ||
        tile.health <= 0 ||
        tile.lastHitAttackId === player.attackId ||
        !hitboxesOverlap(attack, tile)
      ) {
        continue;
      }

      tile.lastHitAttackId = player.attackId;
      tile.health -= 1;
      tile.animationStartedAt = time;
      tile.animationFrameCount = tile.health === 0 ? 36 : 6;
      onHit?.(getCollisionShapeCenter(tile), tile);
      hits += 1;
    }
  }
  return hits;
}

const ENEMY_FADE_DURATION = 0.5 / ANIMATION_SPEED_MULTIPLIER;
const ENEMY_HIT_KNOCKBACK_SPEED = 180;
const ENEMY_HIT_KNOCKBACK_DURATION = 0.12;

function applyEnemyHitKnockback(enemy, player) {
  const playerCenter = player.x + player.width / 2;
  const enemyCenter = enemy.x + enemy.width / 2;
  enemy.knockbackDirection =
    Math.sign(enemyCenter - playerCenter) || player.facing || 1;
  enemy.knockbackTime = ENEMY_HIT_KNOCKBACK_DURATION;
}

export function resolveMatahaAttacks(player, enemies, onDefeat, onHit) {
  if (player.attackTime <= 0) return 0;
  const attack = getPlayerSwordCollisionShape(player);
  if (!attack) return 0;
  let hits = 0;

  for (const enemy of enemies) {
    if (
      !enemy.active ||
      enemy.dying ||
      enemy.lastHitAttackId === player.attackId ||
      (enemy.enemyType === "Guardian" && enemy.state !== "recover")
    ) {
      continue;
    }

    const collisionShape = hitboxesOverlap(attack, enemy) ? enemy : null;
    if (!collisionShape) continue;

    enemy.lastHitAttackId = player.attackId;
    onHit?.(getCollisionShapeCenter(collisionShape), enemy);
    enemy.health = Math.max(0, enemy.health - 1);
    player.applyAttackRecoil?.();
    enemy.damageTime = 0.15 / ANIMATION_SPEED_MULTIPLIER;
    if (enemy.health > 0) applyEnemyHitKnockback(enemy, player);
    hits += 1;
    if (player.animation === "downAttack") {
      player.bounceFromDownAttackHit();
    }
    if (enemy.health === 0) {
      enemy.dying = true;
      enemy.fadeTime = ENEMY_FADE_DURATION;
    }
  }

  return hits;
}

export function applyEncounterContactDamage(player, enemies, time) {
  for (const enemy of enemies) {
    if (!enemy.active || enemy.dying) continue;

    if (enemy.enemyType === "Scorpion") {
      if (!enemy.attackHitPending) continue;
      enemy.attackHitPending = false;
      if (
        player.damageTime > 0 ||
        player.invulnerabilityTime > 0 ||
        time < enemy.nextDamageTime ||
        !hitboxesOverlap(player, getScorpionAttackCollisionShape(enemy))
      ) {
        continue;
      }
      enemy.nextDamageTime = time + 900;
      const knockbackX =
        player.x + player.width / 2 < enemy.x + enemy.width / 2 ? -300 : 300;
      return player.takeDamage(enemy.damage, knockbackX, -200);
    }

    if (player.damageTime > 0 || player.invulnerabilityTime > 0) continue;
    if (
      (enemy.enemyType === "Guardian" && enemy.state !== "charge") ||
      time < enemy.nextDamageTime ||
      !player.overlaps(enemy)
    ) {
      continue;
    }
    enemy.nextDamageTime = time + 900;
    const knockbackX = player.x + player.width / 2 < enemy.x + enemy.width / 2 ? -300 : 300;
    return player.takeDamage(enemy.damage, knockbackX, -200);
  }
  return 0;
}

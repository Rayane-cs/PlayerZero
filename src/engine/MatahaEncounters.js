import {
  getCollisionShapeCenter,
  getPlayerSwordCollisionShape,
  hitboxesOverlap,
} from "./CombatHitboxes.js";
import {
  createScorpionEnemy,
  getScorpionAttackCollisionShape,
  getScorpionCollisionShape,
  SCORPION_DEATH_DURATION,
  updateScorpionEnemy,
} from "./enemies/scorpion.js";
import { ANCIENT_ENEMY_DEATH_DURATION } from "./enemies/ancient-enemy.js";
import {
  createJackalEnemy,
  getJackalAttackCollisionShape,
  updateJackalEnemy,
} from "./enemies/jackal.js";
import {
  createScarabEnemy,
  getScarabAttackCollisionShape,
  updateScarabEnemy,
} from "./enemies/scarab.js";
import { updateEnemyGrounding } from "./enemies/enemy-grounding.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";

const DEFAULT_ENEMY_HEALTH = Object.freeze({
  Scorpion: 2,
  Scarab: 3,
  Jackal: 5,
});

function numberProperty(object, name, fallback) {
  const value = Number(object.properties[name]);
  return Number.isFinite(value) ? value : fallback;
}

export function createMatahaEncounters(
  spawns,
  defeatedEncounterIds = new Set(),
  mapContext = {},
) {
  return spawns
    .filter((spawn) => {
      const encounterId = spawn.properties.encounterId;
      return !encounterId || !defeatedEncounterIds.has(encounterId);
    })
    .map((spawn) => {
      const health = Math.max(
        1,
        numberProperty(
          spawn,
          "health",
          DEFAULT_ENEMY_HEALTH[spawn.properties.enemyType] || 1,
        ),
      );
      const enemy = {
        ...spawn,
        enemyType: spawn.properties.enemyType,
        damage: numberProperty(spawn, "damage", 1),
        health,
        maxHealth: health,
        direction: 1,
        patrolLeft: numberProperty(spawn, "patrolLeft", spawn.x),
        patrolRight: numberProperty(spawn, "patrolRight", spawn.x + spawn.width),
        arenaLeft: numberProperty(spawn, "arenaLeft", spawn.x - 320),
        arenaRight: numberProperty(spawn, "arenaRight", spawn.x + spawn.width + 320),
        state: "telegraph",
        stateTime: 0,
        nextDamageTime: 0,
        lastHitAttackId: -1,
        fallVelocityY: 0,
        grounded: false,
        active: true,
      };
      if (enemy.enemyType === "Scorpion") return createScorpionEnemy(enemy);
      if (enemy.enemyType === "Jackal") return createJackalEnemy(enemy);
      if (enemy.enemyType === "Scarab") {
        return createScarabEnemy(enemy, mapContext);
      }
      return enemy;
    });
}

export function spawnMatahaEncounter(
  spawnPoints,
  spawnIndex,
  enemies,
  maxActive,
  mapContext = {},
) {
  if (
    !spawnPoints.length ||
    enemies.filter((enemy) => enemy.active && !enemy.dying).length >= maxActive
  ) {
    return null;
  }

  const spawn = spawnPoints[spawnIndex % spawnPoints.length];
  enemies.push(...createMatahaEncounters([spawn], new Set(), mapContext));
  return spawnIndex + 1;
}

export function updateMatahaEncounters(
  enemies,
  player,
  deltaSeconds,
  collisionRects = [],
  worldBounds,
) {
  for (const enemy of enemies) {
    if (!enemy.active) continue;

    if (enemy.dying) {
      enemy.fadeTime = Math.max(0, enemy.fadeTime - deltaSeconds);
      if (enemy.enemyType === "Scorpion") {
        enemy.deathAnimationTime =
          (enemy.deathAnimationTime || 0) + deltaSeconds;
      } else if (enemy.enemyType === "Jackal" || enemy.enemyType === "Scarab") {
        enemy.deathAnimationTime =
          (enemy.deathAnimationTime || 0) + deltaSeconds;
      }
      if (enemy.fadeTime === 0) {
        enemy.active = false;
      }
      continue;
    }

    if (enemy.spawning) {
      enemy.spawnAnimationTime = Math.min(
        enemy.spawnAnimationDuration,
        enemy.spawnAnimationTime + deltaSeconds,
      );
      if (enemy.spawnAnimationTime >= enemy.spawnAnimationDuration) {
        enemy.spawning = false;
      }
    }

    if (enemy.damageTime > 0) {
      enemy.damageTime = Math.max(0, enemy.damageTime - deltaSeconds);
    }

    if (enemy.enemyType === "Scarab") {
      enemy.grounded = false;
      enemy.fallVelocityY = 0;
    } else {
      updateEnemyGrounding(enemy, collisionRects, deltaSeconds);
    }

    if (enemy.knockbackTime > 0) {
      const step = Math.min(deltaSeconds, enemy.knockbackTime);
      const scarabHasRoomBounds =
        enemy.enemyType === "Scarab" &&
        Number.isFinite(worldBounds?.left) &&
        Number.isFinite(worldBounds?.right);
      const minimumX = scarabHasRoomBounds
        ? worldBounds.left
        : ["Scorpion", "Jackal", "Scarab"].includes(enemy.enemyType)
          ? enemy.patrolLeft
          : enemy.arenaLeft;
      const maximumX = scarabHasRoomBounds
        ? Math.max(minimumX, worldBounds.right - enemy.width)
        : (["Scorpion", "Jackal", "Scarab"].includes(enemy.enemyType)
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
      updateScorpionEnemy(enemy, player, deltaSeconds, worldBounds);
      continue;
    }
    if (enemy.enemyType === "Jackal") {
      updateJackalEnemy(enemy, player, deltaSeconds, worldBounds);
      continue;
    }
    if (enemy.enemyType === "Scarab") {
      updateScarabEnemy(
        enemy,
        player,
        deltaSeconds,
        worldBounds,
        collisionRects,
      );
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

    const enemyCollisionShape =
      enemy.enemyType === "Scorpion"
        ? getScorpionCollisionShape(enemy)
        : enemy;
    const collisionShape = hitboxesOverlap(attack, enemyCollisionShape)
      ? enemyCollisionShape
      : null;
    if (!collisionShape) continue;

    enemy.lastHitAttackId = player.attackId;
    onHit?.(getCollisionShapeCenter(collisionShape), enemy);
    enemy.health = Math.max(0, enemy.health - 1);
    player.applyAttackRecoil?.();
    enemy.damageTime = 0.15 / ANIMATION_SPEED_MULTIPLIER;
    if (enemy.enemyType === "Scorpion") {
      enemy.damageTime = 0.4;
      enemy.damageAnimationTime = 0;
    } else if (enemy.enemyType === "Jackal" || enemy.enemyType === "Scarab") {
      enemy.damageTime = 0.4;
      enemy.damageAnimationTime = 0;
    }
    if (enemy.health > 0) applyEnemyHitKnockback(enemy, player);
    hits += 1;
    if (player.animation === "downAttack") {
      player.bounceFromDownAttackHit();
    }
    if (enemy.health === 0) {
      enemy.dying = true;
      enemy.fadeTime =
        enemy.enemyType === "Scorpion"
          ? SCORPION_DEATH_DURATION
          : enemy.enemyType === "Jackal" || enemy.enemyType === "Scarab"
            ? ANCIENT_ENEMY_DEATH_DURATION
            : ENEMY_FADE_DURATION;
      if (
        enemy.enemyType === "Scorpion" ||
        enemy.enemyType === "Jackal" ||
        enemy.enemyType === "Scarab"
      ) {
        enemy.deathAnimationTime = 0;
      }
      onDefeat?.(enemy);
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
    if (enemy.enemyType === "Jackal" || enemy.enemyType === "Scarab") {
      const attackShape = enemy.enemyType === "Jackal"
        ? getJackalAttackCollisionShape(enemy)
        : getScarabAttackCollisionShape(enemy);
      if (!enemy.attackHitPending) continue;
      enemy.attackHitPending = false;
      if (
        player.damageTime > 0 ||
        player.invulnerabilityTime > 0 ||
        time < enemy.nextDamageTime ||
        !hitboxesOverlap(player, attackShape)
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

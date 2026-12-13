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
import {
  createThornbloomStalker,
  startThornbloomStalkerDamage,
  startThornbloomStalkerDeath,
  updateThornbloomStalker,
} from "./enemies/thornbloom-stalker.js";
import {
  createRosethornMatriarch,
  startRosethornMatriarchDamage,
  startRosethornMatriarchDeath,
  updateRosethornMatriarch,
} from "./enemies/rosethorn-matriarch.js";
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
      if (enemy.enemyType === "ThornbloomStalker") {
        return createThornbloomStalker(enemy);
      }
      if (enemy.enemyType === "RosethornMatriarch") {
        return createRosethornMatriarch(enemy);
      }
      return enemy;
    });
}

export function updateMatahaEncounters(enemies, player, deltaSeconds) {
  for (const enemy of enemies) {
    if (!enemy.active) continue;

    if (enemy.enemyType === "ThornbloomStalker") {
      updateThornbloomStalker(enemy, player, deltaSeconds);
      continue;
    }
    if (enemy.enemyType === "RosethornMatriarch") {
      updateRosethornMatriarch(enemy, player, deltaSeconds);
      continue;
    }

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

    if (enemy.enemyType === "Scorpion") {
      updateScorpionEnemy(enemy, player, deltaSeconds);
      continue;
    }

    if (enemy.enemyType === "Mummy") {
      enemy.x += enemy.direction * 72 * deltaSeconds;
      if (enemy.x <= enemy.patrolLeft) {
        enemy.x = enemy.patrolLeft;
        enemy.direction = 1;
      } else if (enemy.x + enemy.width >= enemy.patrolRight) {
        enemy.x = enemy.patrolRight - enemy.width;
        enemy.direction = -1;
      }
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

const ENEMY_FADE_DURATION = 0.5 / ANIMATION_SPEED_MULTIPLIER;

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

    const collisionShape =
      enemy.enemyType === "ThornbloomStalker" ||
      enemy.enemyType === "RosethornMatriarch"
        ? enemy.collisionShapes.find((shape) => hitboxesOverlap(attack, shape))
        : hitboxesOverlap(attack, enemy)
          ? enemy
          : null;
    if (!collisionShape) continue;

    enemy.lastHitAttackId = player.attackId;
    onHit?.(getCollisionShapeCenter(collisionShape), enemy);
    enemy.health = Math.max(0, enemy.health - 1);
    if (enemy.enemyType === "ThornbloomStalker") {
      startThornbloomStalkerDamage(enemy);
    } else if (enemy.enemyType === "RosethornMatriarch") {
      startRosethornMatriarchDamage(enemy);
    } else {
      enemy.damageTime = 0.15 / ANIMATION_SPEED_MULTIPLIER;
    }
    hits += 1;
    if (player.animation === "downAttack") {
      player.bounceFromDownAttackHit();
    }
    if (enemy.health === 0) {
      if (enemy.enemyType === "ThornbloomStalker") {
        startThornbloomStalkerDeath(enemy);
      } else if (enemy.enemyType === "RosethornMatriarch") {
        startRosethornMatriarchDeath(enemy);
      } else {
        enemy.dying = true;
        enemy.fadeTime = ENEMY_FADE_DURATION;
      }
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

    if (
      enemy.enemyType === "ThornbloomStalker" ||
      enemy.enemyType === "RosethornMatriarch"
    ) {
      if (!enemy.attackHitPending) continue;
      enemy.attackHitPending = false;
      if (
        player.damageTime > 0 ||
        time < enemy.nextDamageTime ||
        !(enemy.enemyType === "RosethornMatriarch" && enemy.state === "throwAttack"
          ? enemy.fieldShapes.some((shape) => hitboxesOverlap(player, shape))
          : enemy.attackFieldShapes.some((shape) => hitboxesOverlap(player, shape)))
      ) {
        continue;
      }
      enemy.nextDamageTime = time + 900;
      const knockbackX =
        player.x + player.width / 2 < enemy.x + enemy.width / 2 ? -300 : 300;
      return player.takeDamage(enemy.damage, knockbackX, -200);
    }

    if (player.damageTime > 0) continue;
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

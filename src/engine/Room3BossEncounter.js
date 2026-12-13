import { getPlayerSwordCollisionShape, hitboxesOverlap } from "./CombatHitboxes.js";
import { PLAYER_ANIMATIONS } from "../player-animations.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";

export const ROOM3_BOSS_STATE = Object.freeze({
  DORMANT: "DORMANT",
  AWAKENING: "AWAKENING",
  ACTIVATING: "AWAKENING",
  FIGHTING: "FIGHTING",
  ATTACKING: "ATTACKING",
  DAMAGED: "DAMAGED",
  DEFEATED: "DEFEATED",
  VICTORY: "VICTORY",
});

export const ROOM3_BOSS_ATTACK_ORDER = Object.freeze([2, 1, 3, 4, 5, 6]);
export const ROOM3_BOSS_HEALTH = 6;
export const ROOM3_BOSS_FIGHT_DURATION = 70;
export const ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION =
  "mataha-guardian-bandage-projectile";
const BANDAGE_PROJECTILE_SPEED = 560;
const BANDAGE_PROJECTILE_LIFETIME = 2.4;
const BANDAGE_PROJECTILE_HITBOX = Object.freeze({ width: 64, height: 44 });
const BANDAGE_PROJECTILE_OFFSETS = Object.freeze([0]);
const ROOM3_BOSS_ATTACK_DELAY = 0.75;
const ROOM3_BOSS_BANDAGE_THROW_DELAY = 2.5;
const ROOM3_BOSS_ATTACK_RANGE = 190;
const ROOM3_BOSS_BANDAGE_THROW_RANGE = 420;
const ROOM3_BOSS_CHASE_SPEED = 240;
// Per-frame transparent bottom padding keeps the opaque feet on a shared ground pivot.
export const ROOM3_BOSS_SPRITE_ANIMATIONS = Object.freeze({
  "mataha-guardian-idle": Object.freeze({
    columns: 5,
    rows: 3,
    frameCount: 15,
    fps: 8 * ANIMATION_SPEED_MULTIPLIER,
    bottomPadding: Object.freeze([
      18, 18, 18, 18, 17,
      21, 21, 21, 21, 21,
      20, 20, 20, 20, 19,
    ]),
  }),
  "mataha-guardian-walk": Object.freeze({
    columns: 5,
    rows: 2,
    frameCount: 10,
    fps: 8 * ANIMATION_SPEED_MULTIPLIER,
    bottomPadding: Object.freeze([72, 70, 70, 75, 71, 69, 72, 73, 78, 70]),
  }),
  "mataha-guardian-awakening": Object.freeze({
    columns: 5,
    rows: 3,
    frameCount: 15,
    fps: 7.5 * ANIMATION_SPEED_MULTIPLIER,
    trailingPadding: 8,
    loop: false,
    bottomPadding: Object.freeze([
      88, 87, 77, 75, 84,
      77, 71, 55, 66, 72,
      31, 28, 25, 24, 23,
    ]),
  }),
  "mataha-guardian-melee": Object.freeze({
    columns: 4,
    rows: 4,
    frameCount: 16,
    fps: 12 * ANIMATION_SPEED_MULTIPLIER,
    loop: false,
    bottomPadding: Object.freeze([
      10, 11, 10, 11,
      12, 12, 11, 12,
      19, 19, 19, 20,
      22, 21, 21, 21,
    ]),
  }),
  "mataha-guardian-mana-field": Object.freeze({
    columns: 5,
    rows: 3,
    frameCount: 15,
    fps: 9 * ANIMATION_SPEED_MULTIPLIER,
    activeStartFrame: 10,
    activeFrameCount: 5,
    activeFps: 6 * ANIMATION_SPEED_MULTIPLIER,
    trailingPadding: 8,
    loop: false,
    bottomPadding: Object.freeze([
      19, 15, 26, 0, 26,
      2, 0, 0, 0, 0,
      0, 0, 0, 0, 0,
    ]),
  }),
  "mataha-guardian-ground-slam": Object.freeze({
    columns: 4,
    rows: 4,
    frameCount: 16,
    fps: 12 * ANIMATION_SPEED_MULTIPLIER,
    bottomPadding: Object.freeze([
      9, 9, 11, 11,
      7, 7, 6, 6,
      9, 11, 6, 5,
      0, 0, 0, 7,
    ]),
  }),
  "mataha-guardian-bandage-attack": Object.freeze({
    columns: 6,
    rows: 2,
    frameCount: 12,
    fps: 15 * ANIMATION_SPEED_MULTIPLIER,
    scaleFrameHeight: 504,
    bottomPadding: Object.freeze([
      99, 99, 103, 103, 105, 104,
      110, 163, 162, 164, 162, 161,
    ]),
  }),
  "mataha-guardian-damage": Object.freeze({
    columns: 4,
    rows: 3,
    frameCount: 12,
    fps: 12 * ANIMATION_SPEED_MULTIPLIER,
    bottomPadding: Object.freeze([
      39, 39, 39, 39,
      39, 40, 38, 37,
      38, 47, 50, 43,
    ]),
  }),
  "mataha-guardian-death": Object.freeze({
    columns: 5,
    rows: 3,
    frameCount: 15,
    fps: 12 * ANIMATION_SPEED_MULTIPLIER,
    trailingPadding: 8,
    loop: false,
    bottomPadding: Object.freeze(Array(15).fill(0)),
  }),
  [ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION]: Object.freeze({
    columns: 4,
    rows: 4,
    frameCount: 16,
    fps: 18 * ANIMATION_SPEED_MULTIPLIER,
    bottomPadding: Object.freeze(Array(16).fill(0)),
  }),
});
const NIRO_ANIMATIONS = PLAYER_ANIMATIONS["character-one"];
const ROOM3_BOSS_ANIMATION_NAMES = Object.freeze({
  idle: "idle",
  activation: "jump",
  attack1Preparation: "jump",
  attack1: "attack",
  attack2Preparation: "run",
  attack2: "attack",
  attack3Preparation: "jump",
  attack3: "airdash",
  groundSlam: "attack",
  bandageWhip: "attack",
  bandageThrow: "attack",
  recovery: "idle",
  damage: "damage",
  defeat: "death",
});
const ACTIVATION_DURATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-awakening"].frameCount /
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-awakening"].fps;
const DAMAGE_DURATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-damage"].frameCount /
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-damage"].fps;
export const ROOM3_BOSS_DEFEAT_DURATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-death"].frameCount /
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-death"].fps;
const MELEE_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-melee"];
const MANA_FIELD_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-mana-field"];
const ATTACK_DURATIONS = {
  1: {
    preparation: 8 / MELEE_ANIMATION.fps,
    active: 4 / MELEE_ANIMATION.fps,
    recovery: 0.8 / ANIMATION_SPEED_MULTIPLIER,
  },
  2: {
    preparation: 0.7 / ANIMATION_SPEED_MULTIPLIER,
    active: 0.5 / ANIMATION_SPEED_MULTIPLIER,
    recovery: 0.85 / ANIMATION_SPEED_MULTIPLIER,
  },
  3: {
    preparation: MANA_FIELD_ANIMATION.activeStartFrame / MANA_FIELD_ANIMATION.fps,
    active: MANA_FIELD_ANIMATION.activeFrameCount / MANA_FIELD_ANIMATION.activeFps,
    recovery: 1 / ANIMATION_SPEED_MULTIPLIER,
  },
  4: {
    preparation: 11 / 12 / ANIMATION_SPEED_MULTIPLIER,
    active: 2 / 12 / ANIMATION_SPEED_MULTIPLIER,
    recovery: 3 / 12 / ANIMATION_SPEED_MULTIPLIER,
  },
  5: {
    preparation: 3 / 15 / ANIMATION_SPEED_MULTIPLIER,
    active: 5 / 15 / ANIMATION_SPEED_MULTIPLIER,
    recovery: 4 / 15 / ANIMATION_SPEED_MULTIPLIER,
  },
  6: {
    preparation: 3 / 15 / ANIMATION_SPEED_MULTIPLIER,
    active: 5 / 15 / ANIMATION_SPEED_MULTIPLIER,
    recovery: 4 / 15 / ANIMATION_SPEED_MULTIPLIER,
  },
};

function finiteProperty(properties, name, fallback) {
  const value = Number(properties[name]);
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function getAnimationKey(boss) {
  if (boss.state === ROOM3_BOSS_STATE.AWAKENING) return "activation";
  if (boss.state === ROOM3_BOSS_STATE.DAMAGED) return "damage";
  if (
    boss.state === ROOM3_BOSS_STATE.DEFEATED ||
    boss.state === ROOM3_BOSS_STATE.VICTORY
  ) {
    return "defeat";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 4) {
    return "groundSlam";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 5) {
    return "bandageWhip";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 6) {
    return "bandageThrow";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING) {
    if (boss.attackPhase === "preparation") {
      return `attack${boss.currentAttack}Preparation`;
    }
    if (boss.attackPhase === "recovery") return "recovery";
    return `attack${boss.currentAttack}`;
  }
  return "idle";
}

function syncAnimation(boss, deltaSeconds) {
  const animationKey = getAnimationKey(boss);
  if (animationKey !== boss.animationKey) {
    boss.animationKey = animationKey;
    boss.animationTime = 0;
  } else {
    boss.animationTime += deltaSeconds;
  }
}

function startAttack(boss, player, attackOverride = null) {
  const attack =
    attackOverride === null
      ? ROOM3_BOSS_ATTACK_ORDER[boss.nextAttackIndex]
      : attackOverride;
  if (attackOverride === null) {
    boss.nextAttackIndex = (boss.nextAttackIndex + 1) % ROOM3_BOSS_ATTACK_ORDER.length;
  }
  boss.state = ROOM3_BOSS_STATE.ATTACKING;
  boss.currentAttack = attack;
  boss.attackPhase = "preparation";
  boss.stateTime = 0;
  boss.attackStep = 0;
  boss.attackMoved = false;
  boss.attackHitPlayer = false;
  boss.projectileSpawned = false;
  faceBossTowardPlayer(boss, player);
  boss.attackField =
    attack === 3
      ? createManaFieldHitbox(boss)
      : attack === 4
        ? createGroundShockwaveHitbox(boss)
        : null;
}

function faceBossTowardPlayer(boss, player) {
  boss.direction =
    player.x + player.width / 2 < boss.x + boss.width / 2 ? -1 : 1;
}

function createBandageProjectile(boss, player, verticalOffset) {
  const direction = boss.direction < 0 ? -1 : 1;
  const x = boss.x + boss.width / 2 + direction * (boss.width / 2 + 12);
  const y = boss.y + boss.height - 215 + verticalOffset;
  const targetX = player.x + player.width / 2;
  const targetY = player.y + player.height / 2 + verticalOffset;
  const deltaX = targetX - x;
  const deltaY = targetY - y;
  const distance = Math.hypot(deltaX, deltaY);
  const speedScale = distance ? BANDAGE_PROJECTILE_SPEED / distance : 0;

  return {
    x,
    y,
    vx: distance ? deltaX * speedScale : direction * BANDAGE_PROJECTILE_SPEED,
    vy: deltaY * speedScale,
    age: 0,
    lifetime: BANDAGE_PROJECTILE_LIFETIME,
  };
}

function createBandageProjectileVolley(boss, player) {
  const members = BANDAGE_PROJECTILE_OFFSETS.map((offset) =>
    createBandageProjectile(boss, player, offset),
  );
  return { ...members[0], members };
}

function advanceBandageProjectile(projectile, delta) {
  projectile.age += delta;
  if (projectile.age >= projectile.lifetime) return false;
  projectile.x += projectile.vx * delta;
  projectile.y += projectile.vy * delta;
  return true;
}

function updateBandageProjectiles(boss, delta) {
  if (
    boss.state === ROOM3_BOSS_STATE.DEFEATED ||
    boss.state === ROOM3_BOSS_STATE.VICTORY
  ) {
    boss.projectiles.length = 0;
    return;
  }

  for (let index = boss.projectiles.length - 1; index >= 0; index -= 1) {
    const volley = boss.projectiles[index];
    if (volley.members) {
      for (let memberIndex = volley.members.length - 1; memberIndex >= 0; memberIndex -= 1) {
        if (!advanceBandageProjectile(volley.members[memberIndex], delta)) {
          volley.members.splice(memberIndex, 1);
        }
      }
      if (volley.members.length === 0) {
        boss.projectiles.splice(index, 1);
        continue;
      }
      Object.assign(volley, volley.members[0]);
    } else if (!advanceBandageProjectile(volley, delta)) {
      boss.projectiles.splice(index, 1);
    }
  }
}

function createManaFieldHitbox(boss) {
  const radius = Math.min(160, (boss.arenaRight - boss.arenaLeft) / 2);
  const centerX = clamp(
    boss.x + boss.width / 2,
    boss.arenaLeft + radius,
    boss.arenaRight - radius,
  );
  const centerY = boss.y + boss.height / 2;
  return {
    points: Array.from({ length: 32 }, (_, index) => {
      const angle = (index / 32) * Math.PI * 2;
      return {
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius,
      };
    }),
  };
}

function createGroundShockwaveHitbox(boss) {
  const width = Math.min(420, boss.arenaRight - boss.arenaLeft);
  const height = 88;
  return {
    x: clamp(
      boss.x + boss.width / 2 - width / 2,
      boss.arenaLeft,
      boss.arenaRight - width,
    ),
    y: boss.y + boss.height - height,
    width,
    height,
  };
}

function createBandageWhipHitbox(boss) {
  const animationName = "mataha-guardian-bandage-attack";
  const frame = getRoom3BossGuardianAnimationFrame(boss, animationName);
  if (frame < 3 || frame > 7) return null;

  const reach = 340;
  const centerX = boss.x + boss.width / 2;
  const direction = boss.direction < 0 ? -1 : 1;
  return {
    x: direction > 0 ? centerX + 28 : centerX - reach - 28,
    y: boss.y + boss.height - 236,
    width: reach,
    height: 172,
  };
}

function createMeleeAttackHitbox(boss) {
  const frame = getRoom3BossGuardianAnimationFrame(
    boss,
    "mataha-guardian-melee",
  );
  if (frame < 9 || frame > 10) return null;

  const reach = 150;
  const height = 130;
  const centerX = boss.x + boss.width / 2;
  const direction = boss.direction < 0 ? -1 : 1;
  return {
    x: direction > 0 ? centerX + 20 : centerX - reach - 20,
    y: boss.y + boss.height - 260,
    width: reach,
    height,
  };
}

function advanceBossTowardPlayer(boss, player) {
  const previousX = boss.x;
  faceBossTowardPlayer(boss, player);
  const direction = boss.direction;
  const distance = Math.abs(player.x + player.width / 2 - (boss.x + boss.width / 2));
  const nextX = boss.x + direction * Math.min(78, distance);
  boss.x = clamp(nextX, boss.arenaLeft, boss.arenaRight - boss.width);
  if (boss.x !== previousX) boss.attackMoved = true;
}

function spendFightTime(boss, deltaSeconds, events) {
  boss.timerRemaining = Math.max(0, boss.timerRemaining - deltaSeconds);
  boss.environmentTime += deltaSeconds;
  if (boss.timerRemaining === 0) events.timedOut = true;
}

export const ROOM3_BOSS_COLLISION_WIDTH = 130;
export const ROOM3_BOSS_COLLISION_HEIGHT = 330;

export function getRoom3BossCollisionShape(boss) {
  const width = boss.collisionShape?.width ?? ROOM3_BOSS_COLLISION_WIDTH;
  const height = boss.collisionShape?.height ?? ROOM3_BOSS_COLLISION_HEIGHT;
  return {
    x: boss.x + boss.width / 2 - width / 2,
    y: boss.y + boss.height - height,
    width,
    height,
  };
}

export function getRoom3BossSwordCollisionShape(boss) {
  if (
    boss.state !== ROOM3_BOSS_STATE.ATTACKING ||
    ![1, 2].includes(boss.currentAttack)
  ) {
    return null;
  }
  return getPlayerSwordCollisionShape(
    {
      x: boss.x,
      y: boss.y,
      width: boss.width,
      height: boss.height,
      facing: boss.direction,
      animation: getRoom3BossPlayerAnimationName(boss),
      animationTime: boss.animationTime,
      attackTime: 1,
      health: 1,
      characterId: "character-one",
    },
    { renderHeight: ROOM3_BOSS_COLLISION_HEIGHT },
  );
}

export function createRoom3BossEncounter(spawn) {
  const properties = spawn.properties || {};
  const arenaLeft = finiteProperty(properties, "arenaLeft", 0);
  const arenaRight = finiteProperty(properties, "arenaRight", 1920);

  return {
    ...spawn,
    enemyType: "Guardian",
    isRoom3Boss: true,
    active: true,
    health: ROOM3_BOSS_HEALTH,
    maxHealth: ROOM3_BOSS_HEALTH,
    state: ROOM3_BOSS_STATE.DORMANT,
    stateTime: 0,
    timerRemaining: ROOM3_BOSS_FIGHT_DURATION,
    activationDistance: finiteProperty(properties, "activationDistance", 520),
    arenaLeft,
    arenaRight,
    attackOrder: ROOM3_BOSS_ATTACK_ORDER,
    nextAttackIndex: 0,
    nextAttackDelay: 0,
    currentAttack: null,
    attackPhase: null,
    attackStep: 0,
    attackHitPlayer: false,
    lastHitAttackId: -1,
    attackField: null,
    projectileSpawned: false,
    projectiles: [],
    direction: 1,
    animationVelocityX: 0,
    attackMoved: false,
    environmentTime: 0,
    animationKey: "idle",
    animationTime: 0,
    collisionShape: {
      width: ROOM3_BOSS_COLLISION_WIDTH,
      height: ROOM3_BOSS_COLLISION_HEIGHT,
    },
  };
}

export function updateRoom3BossEncounter(boss, player, deltaSeconds) {
  const previousX = boss.x;
  const events = {
    activationStarted: false,
    fightStarted: false,
    attackStarted: 0,
    timedOut: false,
    victory: false,
  };
  const delta = Math.max(0, Number.isFinite(deltaSeconds) ? deltaSeconds : 0);
  updateBandageProjectiles(boss, delta);
  if (
    boss.state !== ROOM3_BOSS_STATE.DORMANT &&
    boss.state !== ROOM3_BOSS_STATE.AWAKENING &&
    boss.state !== ROOM3_BOSS_STATE.DEFEATED &&
    boss.state !== ROOM3_BOSS_STATE.VICTORY
  ) {
    faceBossTowardPlayer(boss, player);
  }

  if (boss.state === ROOM3_BOSS_STATE.DORMANT) {
    const dx = player.x + player.width / 2 - (boss.x + boss.width / 2);
    const dy = player.y + player.height / 2 - (boss.y + boss.height / 2);
    if (dx * dx + dy * dy <= boss.activationDistance * boss.activationDistance) {
      boss.state = ROOM3_BOSS_STATE.AWAKENING;
      boss.stateTime = 0;
      events.activationStarted = true;
    }
  } else if (boss.state === ROOM3_BOSS_STATE.AWAKENING) {
    boss.stateTime += delta;
    if (boss.stateTime >= ACTIVATION_DURATION) {
      boss.state = ROOM3_BOSS_STATE.FIGHTING;
      boss.stateTime = 0;
      boss.timerRemaining = ROOM3_BOSS_FIGHT_DURATION;
      boss.nextAttackDelay = ROOM3_BOSS_ATTACK_DELAY;
      boss.environmentTime = 0;
      events.fightStarted = true;
    }
  } else if (boss.state === ROOM3_BOSS_STATE.FIGHTING) {
    spendFightTime(boss, delta, events);
    boss.nextAttackDelay = Math.max(0, boss.nextAttackDelay - delta);
    if (!events.timedOut) {
      const playerCenterX = player.x + player.width / 2;
      const bossCenterX = boss.x + boss.width / 2;
      const distanceX = playerCenterX - bossCenterX;
      const distance = Math.abs(distanceX);
      if (
        distance > ROOM3_BOSS_BANDAGE_THROW_RANGE &&
        boss.nextAttackDelay === 0
      ) {
        startAttack(boss, player, 6);
        events.attackStarted = boss.currentAttack;
      } else if (distance > ROOM3_BOSS_ATTACK_RANGE) {
        const step = Math.min(
          ROOM3_BOSS_CHASE_SPEED * delta,
          distance - ROOM3_BOSS_ATTACK_RANGE,
        );
        boss.x = clamp(
          boss.x + Math.sign(distanceX) * step,
          boss.arenaLeft,
          boss.arenaRight - boss.width,
        );
      } else if (boss.nextAttackDelay === 0) {
        startAttack(boss, player);
        events.attackStarted = boss.currentAttack;
      }
    }
  } else if (boss.state === ROOM3_BOSS_STATE.ATTACKING) {
    spendFightTime(boss, delta, events);
    boss.stateTime += delta;

    if (!events.timedOut && boss.attackPhase === "preparation") {
      if (boss.stateTime >= ATTACK_DURATIONS[boss.currentAttack].preparation) {
        boss.attackPhase = "active";
        boss.stateTime = 0;
        boss.attackHitPlayer = false;
        if (boss.currentAttack === 6 && !boss.projectileSpawned) {
          faceBossTowardPlayer(boss, player);
          boss.projectiles.push(createBandageProjectileVolley(boss, player));
          boss.projectileSpawned = true;
        }
      }
    } else if (!events.timedOut && boss.attackPhase === "active") {
      if (boss.currentAttack === 2) {
        const stepThresholds = [0.16, 0.33];
        while (
          boss.attackStep < stepThresholds.length &&
          boss.stateTime >= stepThresholds[boss.attackStep]
        ) {
          advanceBossTowardPlayer(boss, player);
          boss.attackStep += 1;
        }
      }

      if (boss.stateTime >= ATTACK_DURATIONS[boss.currentAttack].active) {
        boss.attackPhase = "recovery";
        boss.stateTime = 0;
      }
    } else if (!events.timedOut && boss.attackPhase === "recovery") {
      if (boss.stateTime >= ATTACK_DURATIONS[boss.currentAttack].recovery) {
        boss.nextAttackDelay =
          boss.currentAttack === 6
            ? ROOM3_BOSS_BANDAGE_THROW_DELAY
            : ROOM3_BOSS_ATTACK_DELAY;
        boss.state = ROOM3_BOSS_STATE.FIGHTING;
        boss.stateTime = 0;
        boss.currentAttack = null;
        boss.attackPhase = null;
        boss.attackField = null;
      }
    }
  } else if (boss.state === ROOM3_BOSS_STATE.DAMAGED) {
    spendFightTime(boss, delta, events);
    boss.stateTime += delta;
    if (!events.timedOut && boss.stateTime >= DAMAGE_DURATION) {
      boss.state = ROOM3_BOSS_STATE.FIGHTING;
      boss.stateTime = 0;
      boss.currentAttack = null;
      boss.attackPhase = null;
      boss.attackField = null;
      boss.nextAttackDelay = ROOM3_BOSS_ATTACK_DELAY;
    }
  } else if (boss.state === ROOM3_BOSS_STATE.DEFEATED) {
    boss.stateTime += delta;
    boss.environmentTime += delta;
    if (boss.stateTime >= ROOM3_BOSS_DEFEAT_DURATION) {
      boss.state = ROOM3_BOSS_STATE.VICTORY;
      boss.stateTime = 0;
      events.victory = true;
    }
  }

  syncAnimation(boss, delta);
  boss.animationVelocityX = delta > 0 ? (boss.x - previousX) / delta : 0;
  return events;
}

export function resolveRoom3BossPlayerAttack(boss, player) {
  const attack = getPlayerSwordCollisionShape(player);
  const canTakeDamage =
    boss.state === ROOM3_BOSS_STATE.FIGHTING ||
    (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.attackPhase === "recovery");
  if (
    !attack ||
    !canTakeDamage ||
    boss.lastHitAttackId === player.attackId ||
    !hitboxesOverlap(attack, getRoom3BossCollisionShape(boss))
  ) {
    return { hit: false, defeated: false };
  }

  const wasDamaged = boss.state === ROOM3_BOSS_STATE.DAMAGED;
  boss.lastHitAttackId = player.attackId;
  if (player.animation === "downAttack") {
    player.bounceFromDownAttackHit();
  }
  boss.health = Math.max(0, boss.health - 1);
  if (boss.health === 0) {
    boss.state = ROOM3_BOSS_STATE.DEFEATED;
    boss.stateTime = 0;
    boss.currentAttack = null;
    boss.attackPhase = null;
    boss.attackField = null;
    boss.projectiles.length = 0;
    syncAnimation(boss, 0);
    return { hit: true, defeated: true };
  }

  if (!wasDamaged) {
    boss.state = ROOM3_BOSS_STATE.DAMAGED;
    boss.stateTime = 0;
    boss.currentAttack = null;
    boss.attackPhase = null;
    boss.attackField = null;
    syncAnimation(boss, 0);
  }
  return { hit: true, defeated: false };
}

export function getRoom3BossAttackHitbox(boss) {
  if (
    boss.state !== ROOM3_BOSS_STATE.ATTACKING ||
    boss.attackPhase !== "active"
  ) {
    return null;
  }
  if (boss.currentAttack === 3) return boss.attackField;
  if (boss.currentAttack === 1) return createMeleeAttackHitbox(boss);
  if (boss.currentAttack === 4) {
    const frame = getRoom3BossGuardianAnimationFrame(
      boss,
      "mataha-guardian-ground-slam",
    );
    return frame >= 11 && frame <= 12 ? boss.attackField : null;
  }
  if (boss.currentAttack === 5) return createBandageWhipHitbox(boss);
  return getRoom3BossSwordCollisionShape(boss);
}

export function getRoom3BossBandageProjectileHitbox(projectile) {
  return {
    x: projectile.x - BANDAGE_PROJECTILE_HITBOX.width / 2,
    y: projectile.y - BANDAGE_PROJECTILE_HITBOX.height / 2,
    ...BANDAGE_PROJECTILE_HITBOX,
  };
}

export function getRoom3BossProjectileAnimationFrame(projectile) {
  const animation =
    ROOM3_BOSS_SPRITE_ANIMATIONS[ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION];
  return Math.floor(projectile.age * animation.fps) % animation.frameCount;
}

export function getRoom3BossWarningField(boss) {
  return [3, 4].includes(boss.currentAttack) &&
    boss.attackPhase === "preparation"
    ? boss.attackField
    : null;
}

export function applyRoom3BossAttack(boss, player) {
  const hitbox = getRoom3BossAttackHitbox(boss);
  const playerShapes =
    typeof player.getCollisionBoxes === "function"
      ? player.getCollisionBoxes()
      : [player];
  let damage = 0;
  if (
    hitbox &&
    !boss.attackHitPlayer &&
    playerShapes.some((shape) => hitboxesOverlap(hitbox, shape))
  ) {
    boss.attackHitPlayer = true;
    if (!(player.damageTime > 0)) {
      const kbX = player.x + player.width / 2 < boss.x + boss.width / 2 ? -300 : 300;
      damage = player.takeDamage(boss.currentAttack === 3 ? 2 : 1, kbX, -200);
    }
  }

  for (let volleyIndex = boss.projectiles.length - 1; volleyIndex >= 0; volleyIndex -= 1) {
    const volley = boss.projectiles[volleyIndex];
    const members = volley.members || [volley];
    for (let memberIndex = members.length - 1; memberIndex >= 0; memberIndex -= 1) {
      const projectileHitbox = getRoom3BossBandageProjectileHitbox(members[memberIndex]);
      if (!playerShapes.some((shape) => hitboxesOverlap(projectileHitbox, shape))) {
        continue;
      }

      if (volley.members) {
        members.splice(memberIndex, 1);
        if (members.length === 0) {
          boss.projectiles.splice(volleyIndex, 1);
        } else {
          Object.assign(volley, members[0]);
        }
      } else {
        boss.projectiles.splice(volleyIndex, 1);
      }
      if (damage === 0 && !(player.damageTime > 0)) {
        const kbX = player.x + player.width / 2 < boss.x + boss.width / 2 ? -300 : 300;
        damage = player.takeDamage(1, kbX, -200);
      }
      return damage;
    }
  }
  return damage;
}

export function getRoom3BossAnimationFrame(boss) {
  const animation = NIRO_ANIMATIONS[getRoom3BossPlayerAnimationName(boss)];
  const frame = Math.floor(boss.animationTime * animation.fps);
  const frameOffset = boss.animationKey === "attack2" ? 2 : 0;
  return animation.loop
    ? (frame + frameOffset) % animation.frames.length
    : Math.min(animation.frames.length - 1, frame + frameOffset);
}

export function getRoom3BossGuardianAnimationName(boss) {
  const idleAnimation = "mataha-guardian-idle";
  const walkAnimation = "mataha-guardian-walk";
  const awakeningAnimation = "mataha-guardian-awakening";
  const meleeAnimation = "mataha-guardian-melee";
  const manaFieldAnimation = "mataha-guardian-mana-field";
  const isMoving = Math.abs(boss.animationVelocityX || 0) > 0;

  if (
    boss.state === ROOM3_BOSS_STATE.DEFEATED ||
    boss.state === ROOM3_BOSS_STATE.VICTORY
  ) {
    return "mataha-guardian-death";
  }
  if (boss.state === ROOM3_BOSS_STATE.DAMAGED) {
    return "mataha-guardian-damage";
  }
  if (boss.state === ROOM3_BOSS_STATE.AWAKENING) {
    return awakeningAnimation;
  }
  if (
    boss.state === ROOM3_BOSS_STATE.ATTACKING &&
    [1, 2].includes(boss.currentAttack)
  ) {
    if (
      boss.currentAttack === 2 &&
      boss.attackPhase === "active" &&
      boss.attackMoved
    ) {
      return walkAnimation;
    }
    return meleeAnimation;
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 3) {
    return boss.attackPhase === "recovery" ? idleAnimation : manaFieldAnimation;
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 4) {
    return "mataha-guardian-ground-slam";
  }
  if (
    boss.state === ROOM3_BOSS_STATE.ATTACKING &&
    [5, 6].includes(boss.currentAttack)
  ) {
    return "mataha-guardian-bandage-attack";
  }

  if (
    boss.state === ROOM3_BOSS_STATE.DORMANT ||
    boss.state === ROOM3_BOSS_STATE.FIGHTING
  ) {
    return isMoving ? walkAnimation : idleAnimation;
  }
  if (
    boss.state === ROOM3_BOSS_STATE.ATTACKING &&
    boss.currentAttack === 2 &&
    boss.attackPhase === "active" &&
    boss.attackMoved
  ) {
    return walkAnimation;
  }
  return null;
}

export function getRoom3BossGuardianAnimationFrame(boss, animationName) {
  const animation = ROOM3_BOSS_SPRITE_ANIMATIONS[animationName];
  if (!animation) {
    throw new Error(`Unknown Mataha Guardian animation: ${animationName}`);
  }

  const stateTime = Math.max(0, Number.isFinite(boss.stateTime) ? boss.stateTime : 0);
  if (animationName === "mataha-guardian-awakening") {
    if (boss.state === ROOM3_BOSS_STATE.DORMANT) return 0;
    return Math.min(animation.frameCount - 1, Math.floor(boss.animationTime * animation.fps));
  }
  if (
    animationName === "mataha-guardian-melee" &&
    boss.state === ROOM3_BOSS_STATE.ATTACKING &&
    [1, 2].includes(boss.currentAttack)
  ) {
    const phaseFrame = Math.floor(stateTime * animation.fps);
    if (boss.attackPhase === "preparation") return Math.min(7, phaseFrame);
    if (boss.attackPhase === "active") return 8 + Math.min(3, phaseFrame);
    if (boss.attackPhase === "recovery") return 12 + Math.min(3, phaseFrame);
    return 0;
  }
  if (
    animationName === "mataha-guardian-mana-field" &&
    boss.state === ROOM3_BOSS_STATE.ATTACKING &&
    boss.currentAttack === 3
  ) {
    if (boss.attackPhase === "preparation") {
      return Math.min(9, Math.floor(stateTime * animation.fps));
    }
    if (boss.attackPhase === "active") {
      return (
        animation.activeStartFrame +
        Math.floor(stateTime * animation.activeFps) % animation.activeFrameCount
      );
    }
    return animation.frameCount - 1;
  }

  const frame = Math.floor(boss.animationTime * animation.fps);
  return animation.loop === false
    ? Math.min(animation.frameCount - 1, frame)
    : frame % animation.frameCount;
}

export function getRoom3BossPlayerAnimationName(boss) {
  const animationName = ROOM3_BOSS_ANIMATION_NAMES[boss.animationKey];
  if (!animationName) {
    throw new Error(`Unknown Niro boss animation state: ${boss.animationKey}`);
  }
  return animationName;
}

export function getRoom3BossBackgroundFrame(boss) {
  return 0;
}

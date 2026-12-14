import { getPlayerSwordCollisionShape, hitboxesOverlap } from "./CombatHitboxes.js";
import { PLAYER_ANIMATIONS } from "../player-animations.js";
import { ANIMATION_SPEED_MULTIPLIER } from "../animation-speed.js";
import { MovePredictor } from "./MovePredictor.js";
import { PredictiveAiming } from "./PredictiveAiming.js";
import { createBossAIConfig } from "./BossAIConfig.js";
import { updateEnemyGrounding } from "./enemies/enemy-grounding.js";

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

export const ROOM3_BOSS_ATTACK_ORDER = Object.freeze([1, 2, 3, 4]);
export const ROOM3_BOSS_HEALTH = 20;
export const ROOM3_BOSS_FIGHT_DURATION = 70;
export const ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION =
  "mataha-guardian-bandage-projectile";
const BANDAGE_PROJECTILE_SPEED = 560;
const BANDAGE_PROJECTILE_LIFETIME = 2.4;
const BANDAGE_PROJECTILE_HITBOX = Object.freeze({ width: 64, height: 44 });
const BANDAGE_PROJECTILE_OFFSETS = Object.freeze([0]);
const ROOM3_BOSS_ATTACK_DELAY = 1.35;
const ROOM3_BOSS_ATTACK_DELAY_VARIANCE = 0.45;
const ROOM3_BOSS_BANDAGE_THROW_DELAY = 3;
const ROOM3_BOSS_ATTACK_RANGE = 190;
const ROOM3_BOSS_BANDAGE_THROW_RANGE = 420;
const ROOM3_BOSS_CHASE_SPEED = 240;
const ROOM3_BOSS_CHASE_ACCELERATION = 900;
const ROOM3_BOSS_DOUBLE_PUNCH_LUNGE_DISTANCE = 38;
const ROOM3_BOSS_DOUBLE_PUNCH_STEP_TIMES = Object.freeze([0.16, 0.33]);
const ROOM3_BOSS_HIT_KNOCKBACK_SPEED = 180;
const ROOM3_BOSS_HIT_KNOCKBACK_DURATION = 0.12;
const ROOM3_BOSS_GROUND_SLAM_FIELD_WIDTH = 540;
const ROOM3_BOSS_MISS_RETREAT_DISTANCE = 140;
const ROOM3_BOSS_MISS_RETREAT_DURATION = 0.35;
const ROOM3_BOSS_MISS_RETREAT_SPEED =
  ROOM3_BOSS_MISS_RETREAT_DISTANCE / ROOM3_BOSS_MISS_RETREAT_DURATION;
const ROOM3_BOSS_ATTACK_COOLDOWNS = Object.freeze({
  2: 1.65,
  3: 1.85,
  4: 2.1,
  6: ROOM3_BOSS_BANDAGE_THROW_DELAY,
});
const ROOM3_BOSS_JUMP_SPEED = 620;
const ROOM3_BOSS_JUMP_GRAVITY = 1800;
const ROOM3_BOSS_JUMP_FORWARD_SPEED = 300;
const ROOM3_BOSS_SHEET_LAYOUT = Object.freeze({
  columns: 4,
  rows: 2,
  frameWidth: 672,
  frameHeight: 756,
  trailingRight: 0,
  trailingBottom: 0,
  frameOffsetXPerColumn: 0,
});
const ROOM3_BOSS_GROUND_CONTACT_RATIO =
  709 / ROOM3_BOSS_SHEET_LAYOUT.frameHeight;
const ROOM3_BOSS_BANDAGE_LAYOUT = Object.freeze({
  columns: 4,
  rows: 2,
  frameWidth: 672,
  frameHeight: 756,
  trailingRight: 0,
  trailingBottom: 0,
});
const ROOM3_BOSS_ANIMATION_SPEED_MULTIPLIER =
  (ANIMATION_SPEED_MULTIPLIER / 2) * 1.25;

function createBossAnimation(
  fps,
  loop = true,
  layout = ROOM3_BOSS_SHEET_LAYOUT,
  previousFrameCount = 24,
) {
  const frameCount = layout.columns * layout.rows;
  return Object.freeze({
    ...layout,
    frameCount,
    frameOffsetsX: Object.freeze(
      Array.from(
        { length: frameCount },
        (_, index) =>
          ((index % layout.columns) - (layout.columns - 1) / 2) *
          (layout.frameOffsetXPerColumn || 0),
      ),
    ),
    fps:
      fps *
      ROOM3_BOSS_ANIMATION_SPEED_MULTIPLIER *
      (frameCount / previousFrameCount),
    loop,
    bottomPadding: Object.freeze(Array(frameCount).fill(0)),
  });
}

export const ROOM3_BOSS_SPRITE_ANIMATIONS = Object.freeze({
  "mataha-guardian-sleeping": createBossAnimation(6),
  "mataha-guardian-idle": createBossAnimation(8),
  "mataha-guardian-walk": createBossAnimation(10),
  "mataha-guardian-run": createBossAnimation(14),
  "mataha-guardian-step-back": createBossAnimation(12, false),
  "mataha-guardian-awakening": createBossAnimation(12, false),
  "mataha-guardian-melee": createBossAnimation(15, false),
  "mataha-guardian-double-punch": createBossAnimation(15, false),
  "mataha-guardian-jump-in-place": createBossAnimation(15, false),
  "mataha-guardian-jump-forward": createBossAnimation(15, false),
  "mataha-guardian-ground-slam": createBossAnimation(15, false),
  "mataha-guardian-bandage-attack": createBossAnimation(15, false),
  "mataha-guardian-damage": createBossAnimation(18, false),
  "mataha-guardian-death": createBossAnimation(12, false),
  [ROOM3_BOSS_BANDAGE_PROJECTILE_ANIMATION]: createBossAnimation(
    18,
    true,
    ROOM3_BOSS_BANDAGE_LAYOUT,
    16,
  ),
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
const ONE_PUNCH_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-melee"];
const DOUBLE_PUNCH_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-double-punch"];
const JUMP_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-jump-forward"];
const GROUND_SLAM_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-ground-slam"];
const BANDAGE_THROW_ANIMATION =
  ROOM3_BOSS_SPRITE_ANIMATIONS["mataha-guardian-bandage-attack"];
const ATTACK_FRAME_LAYOUT = Object.freeze({
  // Scaled from 24-frame sheets to 8-frame sheets (divide by 3, round)
  1: Object.freeze({ preparation: 3, active: 1, recovery: 4 }),
  2: Object.freeze({ preparation: 2, active: 3, recovery: 3 }),
  3: Object.freeze({ preparation: 1, active: 5, recovery: 2 }),
  4: Object.freeze({ preparation: 3, active: 2, recovery: 3 }),
  6: Object.freeze({ preparation: 3, active: 1, recovery: 4 }),
});
const ROOM3_BOSS_JUMP_ANIMATIONS = Object.freeze([
  "mataha-guardian-jump-in-place",
  "mataha-guardian-jump-forward",
]);

function createAttackDurations(frameLayout, animation) {
  return Object.freeze({
    preparation: frameLayout.preparation / animation.fps,
    active: frameLayout.active / animation.fps,
    recovery: frameLayout.recovery / animation.fps,
  });
}

const ATTACK_DURATIONS = Object.freeze({
  1: createAttackDurations(ATTACK_FRAME_LAYOUT[1], ONE_PUNCH_ANIMATION),
  2: createAttackDurations(ATTACK_FRAME_LAYOUT[2], DOUBLE_PUNCH_ANIMATION),
  3: createAttackDurations(ATTACK_FRAME_LAYOUT[3], JUMP_ANIMATION),
  4: createAttackDurations(ATTACK_FRAME_LAYOUT[4], GROUND_SLAM_ANIMATION),
  6: createAttackDurations(ATTACK_FRAME_LAYOUT[6], BANDAGE_THROW_ANIMATION),
});

function finiteProperty(properties, name, fallback) {
  const value = Number(properties[name]);
  return Number.isFinite(value) ? value : fallback;
}

function clamp(value, minimum, maximum) {
  return Math.max(minimum, Math.min(maximum, value));
}

function getBossAttackCooldown(attack) {
  const baseCooldown =
    ROOM3_BOSS_ATTACK_COOLDOWNS[attack] ?? ROOM3_BOSS_ATTACK_DELAY;
  return baseCooldown + Math.random() * ROOM3_BOSS_ATTACK_DELAY_VARIANCE;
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
  boss.attackHitWindows = [];
  boss.projectileSpawned = false;
  faceBossTowardPlayer(boss, player);
  const forwardJumpDistance =
    boss.ai?.attackSelection?.forwardJumpDistance ??
    ROOM3_BOSS_ATTACK_RANGE * 0.6;
  boss.attackJumpAnimation =
    attack === 3 &&
    Math.abs(player.x + player.width / 2 - (boss.x + boss.width / 2)) >=
      forwardJumpDistance
      ? "mataha-guardian-jump-forward"
      : "mataha-guardian-jump-in-place";
  boss.verticalVelocity = 0;
  boss.jumpVelocityX = 0;
  boss.jumpActive = false;
  boss.attackField =
    attack === 4 ? createGroundShockwaveHitbox(boss) : null;
  boss.chaseVelocityX = 0;
}

function faceBossTowardPlayer(boss, player) {
  boss.direction =
    player.x + player.width / 2 < boss.x + boss.width / 2 ? -1 : 1;
}

function getBossMovementSpeedMultiplier(boss) {
  return boss.ai?.movement?.speedMultiplier ?? 1;
}

function moveBossTowardTarget(boss, targetX, distance, delta, maxSpeed) {
  const bossCenterX = boss.x + boss.width / 2;
  const direction = Math.sign(targetX - bossCenterX);
  const desiredSpeed = Math.min(
    maxSpeed,
    Math.sqrt(2 * ROOM3_BOSS_CHASE_ACCELERATION * distance),
  );
  const desiredVelocity = direction * desiredSpeed;
  const currentVelocity = boss.chaseVelocityX || 0;
  let velocity =
    currentVelocity +
    clamp(
      desiredVelocity - currentVelocity,
      -ROOM3_BOSS_CHASE_ACCELERATION * delta,
      ROOM3_BOSS_CHASE_ACCELERATION * delta,
    );
  let movement = velocity * delta;

  if (distance > 0 && direction * movement > distance) {
    movement = direction * distance;
    velocity = 0;
  }

  const nextX = clamp(
    boss.x + movement,
    boss.arenaLeft,
    boss.arenaRight - boss.width,
  );
  if (
    (nextX === boss.arenaLeft && velocity < 0) ||
    (nextX === boss.arenaRight - boss.width && velocity > 0)
  ) {
    velocity = 0;
  }
  boss.x = nextX;
  boss.chaseVelocityX = velocity;
}

function chooseBossAttack(boss, distance) {
  const selection = boss.ai?.attackSelection;
  if (distance <= ROOM3_BOSS_ATTACK_RANGE) {
    const expectedAttack = boss.nextCloseAttack === 2 ? 2 : 1;
    const variationChance = selection?.closeAttackVariationChance ?? 0;
    const varySequence =
      variationChance > 0 && Math.random() < variationChance;
    const attack = varySequence
      ? expectedAttack === 1
        ? 2
        : 1
      : expectedAttack;
    boss.nextCloseAttack = attack === 1 ? 2 : 1;
    return attack;
  }

  if (
    distance >= selection?.groundSlamMinDistance &&
    distance <= selection?.groundSlamMaxDistance &&
    boss.groundSlamCooldown === 0
  ) {
    if (Math.random() < selection.groundSlamChance) {
      boss.groundSlamCooldown = selection.groundSlamCooldownSeconds;
      return 4;
    }
    boss.groundSlamCooldown = selection.groundSlamRetrySeconds;
  }

  if (
    distance >= selection?.forwardJumpDistance &&
    Math.random() < selection.forwardJumpChance
  ) {
    return 3;
  }
  return distance > ROOM3_BOSS_BANDAGE_THROW_RANGE ? 6 : null;
}

function getPredictedChaseTargetX(boss, player) {
  if (
    !boss.ai?.enabled ||
    boss.ai.movement?.predictiveChase === false ||
    !boss.predictiveAiming
  ) {
    return player.x + player.width / 2;
  }

  const predicted = boss.predictiveAiming.predictPosition(player);
  return predicted.x + player.width / 2;
}

function createBandageProjectile(boss, player, verticalOffset) {
  const direction = boss.direction < 0 ? -1 : 1;
  const x = boss.x + boss.width / 2 + direction * (boss.width / 2 + 12);
  const y = boss.y + boss.height - 215 + verticalOffset;
  const targetX = player.x + (player.width || 0) / 2;
  const targetY = player.y + (player.height || 0) / 2 + verticalOffset;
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

function createGroundShockwaveHitbox(boss) {
  const width = Math.min(
    ROOM3_BOSS_GROUND_SLAM_FIELD_WIDTH,
    boss.arenaRight - boss.arenaLeft,
  );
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

function createMeleeAttackHitbox(boss, animationName, firstFrame, lastFrame) {
  const frame = getRoom3BossGuardianAnimationFrame(boss, animationName);
  if (frame < firstFrame || frame > lastFrame) return null;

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

function getDoublePunchHitWindow(boss) {
  const frame = getRoom3BossGuardianAnimationFrame(
    boss,
    "mataha-guardian-double-punch",
  );
  // New 8-frame layout: preparation=2, active=3 (frames 2,3,4)
  // First punch at frame 2, second punch at frame 4
  if (frame === 2) return 0;
  if (frame === 4) return 1;
  return -1;
}

function advanceBossTowardPlayer(boss, player, movementDistance) {
  const previousX = boss.x;
  faceBossTowardPlayer(boss, player);
  const direction = boss.direction;
  const distanceToPlayer = Math.abs(
    player.x + player.width / 2 - (boss.x + boss.width / 2),
  );
  const nextX =
    boss.x + direction * Math.min(movementDistance, distanceToPlayer);
  boss.x = clamp(nextX, boss.arenaLeft, boss.arenaRight - boss.width);
  if (boss.x !== previousX) boss.attackMoved = true;
}

function retreatAfterMiss(boss, player) {
  const playerCenterX = player.x + player.width / 2;
  const bossCenterX = boss.x + boss.width / 2;
  boss.retreatDirection = bossCenterX < playerCenterX ? -1 : 1;
  boss.retreatRemaining = ROOM3_BOSS_MISS_RETREAT_DISTANCE;
  boss.missRetreatTime = ROOM3_BOSS_MISS_RETREAT_DURATION;
  boss.chaseVelocityX = 0;
}

function beginBossJump(boss) {
  boss.verticalVelocity = -ROOM3_BOSS_JUMP_SPEED;
  boss.jumpActive = true;
  boss.jumpVelocityX =
    boss.attackJumpAnimation === "mataha-guardian-jump-forward"
      ? boss.direction *
        ROOM3_BOSS_JUMP_FORWARD_SPEED *
        getBossMovementSpeedMultiplier(boss)
      : 0;
}

function updateBossJump(boss, delta) {
  if (!boss.jumpActive) return;

  boss.verticalVelocity += ROOM3_BOSS_JUMP_GRAVITY * delta;
  boss.y += boss.verticalVelocity * delta;
  boss.x = clamp(
    boss.x + boss.jumpVelocityX * delta,
    boss.arenaLeft,
    boss.arenaRight - boss.width,
  );
  if (boss.y + boss.height >= boss.groundY && boss.verticalVelocity > 0) {
    boss.y = boss.groundY - boss.height;
    boss.verticalVelocity = 0;
    boss.jumpVelocityX = 0;
    boss.jumpActive = false;
  }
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
    groundY: spawn.y + spawn.height,
    groundContactRatio: ROOM3_BOSS_GROUND_CONTACT_RATIO,
    fallVelocityY: 0,
    grounded: false,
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
    nextCloseAttack: 1,
    nextAttackDelay: 0,
    chaseVelocityX: 0,
    groundSlamCooldown: 0,
    currentAttack: null,
    attackPhase: null,
    attackStep: 0,
    attackHitPlayer: false,
    attackHitWindows: [],
    attackJumpAnimation: "mataha-guardian-jump-in-place",
    lastHitAttackId: -1,
    attackField: null,
    projectileSpawned: false,
    projectiles: [],
    direction: 1,
    verticalVelocity: 0,
    jumpVelocityX: 0,
    jumpActive: false,
    animationVelocityX: 0,
    attackMoved: false,
    environmentTime: 0,
    animationKey: "idle",
    animationTime: 0,
    collisionShape: {
      width: ROOM3_BOSS_COLLISION_WIDTH,
      height: ROOM3_BOSS_COLLISION_HEIGHT,
    },
    ai: createBossAIConfig(),
    movePredictor: new MovePredictor(),
    predictiveAiming: new PredictiveAiming(),
    pendingCounter: null,
    counterCooldowns: {},
    aiDecisionTimer: 0,
    missRetreatTime: 0,
    retreatDirection: 0,
    retreatRemaining: 0,
  };
}

export function updateRoom3BossEncounter(
  boss,
  player,
  deltaSeconds,
  collisionRects = [],
) {
  const previousX = boss.x;
  boss.aiDebugPlayer = {
    x: player.x,
    y: player.y,
    width: player.width,
    height: player.height,
  };
  const events = {
    activationStarted: false,
    fightStarted: false,
    attackStarted: 0,
    timedOut: false,
    victory: false,
  };
  const delta = Math.max(0, Number.isFinite(deltaSeconds) ? deltaSeconds : 0);
  boss.groundSlamCooldown = Math.max(0, (boss.groundSlamCooldown || 0) - delta);
  updateBandageProjectiles(boss, delta);
  updateBossJump(boss, delta);
  if (!boss.jumpActive) {
    updateEnemyGrounding(boss, collisionRects, delta);
    if (boss.grounded) boss.groundY = boss.y + boss.height;
  }

  if (boss.ai?.enabled && boss.movePredictor && boss.predictiveAiming) {
    boss.movePredictor.update(delta);
    boss.predictiveAiming.update(player, delta, { left: boss.arenaLeft, right: boss.arenaRight, top: 0, bottom: 2000 });
  }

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
    const retreating = boss.missRetreatTime > 0;
    if (retreating) {
      const step = Math.min(
        boss.retreatRemaining,
        ROOM3_BOSS_MISS_RETREAT_SPEED *
          getBossMovementSpeedMultiplier(boss) *
          delta,
      );
      const previousRetreatX = boss.x;
      boss.x = clamp(
        boss.x + boss.retreatDirection * step,
        boss.arenaLeft,
        boss.arenaRight - boss.width,
      );
      boss.retreatRemaining = Math.max(
        0,
        boss.retreatRemaining - Math.abs(boss.x - previousRetreatX),
      );
      boss.missRetreatTime = Math.max(0, boss.missRetreatTime - delta);
      if (boss.missRetreatTime === 0) boss.retreatRemaining = 0;
    }
    boss.aiDecisionTimer = Math.max(
      0,
      boss.aiDecisionTimer - delta,
    );

    let attackDecisionReady = !boss.ai?.enabled || !boss.movePredictor;
    if (boss.ai?.enabled && boss.movePredictor && !events.timedOut) {
      if (boss.aiDecisionTimer === 0) {
        boss.aiDecisionTimer =
          boss.ai.predictor.decisionIntervalSeconds;
        attackDecisionReady = true;
      }
    }

    if (!events.timedOut && !retreating) {
      const playerCenterX = player.x + player.width / 2;
      const bossCenterX = boss.x + boss.width / 2;
      const distanceX = playerCenterX - bossCenterX;
      const distance = Math.abs(distanceX);
      const attack =
        attackDecisionReady && boss.nextAttackDelay === 0
          ? chooseBossAttack(boss, distance)
          : null;
      if (attack !== null) {
        startAttack(boss, player, attack);
        events.attackStarted = boss.currentAttack;
      } else if (
        distance > ROOM3_BOSS_ATTACK_RANGE ||
        Math.abs(boss.chaseVelocityX) > 0
      ) {
        const chaseDistanceX =
          getPredictedChaseTargetX(boss, player) - bossCenterX;
        const chaseDistance = Math.max(
          0,
          Math.abs(chaseDistanceX) - ROOM3_BOSS_ATTACK_RANGE,
        );
        const walkRange = boss.ai?.movement?.walkRange ?? 0;
        const walkMultiplier =
          distance <= walkRange
            ? boss.ai?.movement?.walkSpeedMultiplier ?? 1
            : 1;
        const maxSpeed =
          ROOM3_BOSS_CHASE_SPEED *
          getBossMovementSpeedMultiplier(boss) *
          walkMultiplier;
        moveBossTowardTarget(
          boss,
          chaseDistanceX + bossCenterX,
          chaseDistance,
          delta,
          maxSpeed,
        );
      }
    }
  } else if (boss.state === ROOM3_BOSS_STATE.ATTACKING) {
    spendFightTime(boss, delta, events);
    const previousStateTime = boss.stateTime;
    boss.stateTime += delta;

    if (!events.timedOut && boss.attackPhase === "preparation") {
      if (boss.stateTime >= ATTACK_DURATIONS[boss.currentAttack].preparation) {
        boss.attackPhase = "active";
        boss.stateTime = 0;
        boss.attackHitPlayer = false;
        if (boss.currentAttack === 3) beginBossJump(boss);
        if (boss.currentAttack === 6 && !boss.projectileSpawned) {
          faceBossTowardPlayer(boss, player);
          const predicted = boss.predictiveAiming?.predictPosition(player) || {
            x: player.x,
            y: player.y,
          };
          boss.projectiles.push(createBandageProjectileVolley(boss, {
            x: predicted.x,
            y: predicted.y,
            width: player.width,
            height: player.height,
          }));
          boss.projectileSpawned = true;
        }
      }
    } else if (!events.timedOut && boss.attackPhase === "active") {
      if (boss.currentAttack === 2) {
        for (
          let index = 0;
          index < ROOM3_BOSS_DOUBLE_PUNCH_STEP_TIMES.length;
          index += 1
        ) {
          const intervalStart =
            index === 0
              ? 0
              : ROOM3_BOSS_DOUBLE_PUNCH_STEP_TIMES[index - 1];
          const intervalEnd = ROOM3_BOSS_DOUBLE_PUNCH_STEP_TIMES[index];
          const movementTime = Math.max(
            0,
            Math.min(boss.stateTime, intervalEnd) -
              Math.max(previousStateTime, intervalStart),
          );
          if (movementTime > 0) {
            const movementSpeed =
              (ROOM3_BOSS_DOUBLE_PUNCH_LUNGE_DISTANCE *
                getBossMovementSpeedMultiplier(boss)) /
              (intervalEnd - intervalStart);
            advanceBossTowardPlayer(
              boss,
              player,
              movementSpeed * movementTime,
            );
          }
          if (boss.stateTime >= intervalEnd) boss.attackStep = index + 1;
        }
      }

      if (boss.stateTime >= ATTACK_DURATIONS[boss.currentAttack].active) {
        boss.attackPhase = "recovery";
        boss.stateTime = 0;
      }
    } else if (!events.timedOut && boss.attackPhase === "recovery") {
      if (boss.stateTime >= ATTACK_DURATIONS[boss.currentAttack].recovery) {
        if (!boss.attackHitPlayer) retreatAfterMiss(boss, player);
        boss.nextAttackDelay = getBossAttackCooldown(boss.currentAttack);
        boss.state = ROOM3_BOSS_STATE.FIGHTING;
        boss.stateTime = 0;
        boss.currentAttack = null;
        boss.attackPhase = null;
        boss.attackField = null;
      }
    }
  } else if (boss.state === ROOM3_BOSS_STATE.DAMAGED) {
    spendFightTime(boss, delta, events);
    if (boss.hitKnockbackTime > 0) {
      const step = Math.min(delta, boss.hitKnockbackTime);
      boss.x = clamp(
        boss.x + boss.hitKnockbackDirection * ROOM3_BOSS_HIT_KNOCKBACK_SPEED * step,
        boss.arenaLeft,
        boss.arenaRight - boss.width,
      );
      boss.hitKnockbackTime = Math.max(0, boss.hitKnockbackTime - step);
    }
    boss.stateTime += delta;
    if (!events.timedOut && boss.stateTime >= DAMAGE_DURATION) {
      boss.state = ROOM3_BOSS_STATE.FIGHTING;
      boss.stateTime = 0;
      boss.currentAttack = null;
      boss.attackPhase = null;
      boss.attackField = null;
      boss.nextAttackDelay = getBossAttackCooldown(null);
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
  boss.lastHitAttackIds ||= new Map();
  if (
    !attack ||
    !canTakeDamage ||
    boss.lastHitAttackIds.get(player) === player.attackId ||
    !hitboxesOverlap(attack, getRoom3BossCollisionShape(boss))
  ) {
    return { hit: false, defeated: false };
  }

  const wasDamaged = boss.state === ROOM3_BOSS_STATE.DAMAGED;
  boss.lastHitAttackIds.set(player, player.attackId);
  player.applyAttackRecoil?.();
  if (player.animation === "downAttack") {
    player.bounceFromDownAttackHit();
  }
  boss.health = Math.max(0, boss.health - 1);
  if (boss.health === 0) {
    boss.state = ROOM3_BOSS_STATE.DEFEATED;
    boss.stateTime = 0;
    boss.chaseVelocityX = 0;
    boss.currentAttack = null;
    boss.attackPhase = null;
    boss.attackField = null;
    boss.projectiles.length = 0;
    syncAnimation(boss, 0);
    return { hit: true, defeated: true };
  }

  const playerCenter = player.x + player.width / 2;
  const bossCenter = boss.x + boss.width / 2;
  boss.hitKnockbackDirection =
    Math.sign(bossCenter - playerCenter) || player.facing || 1;
  boss.hitKnockbackTime = ROOM3_BOSS_HIT_KNOCKBACK_DURATION;

  if (!wasDamaged) {
    boss.state = ROOM3_BOSS_STATE.DAMAGED;
    boss.stateTime = 0;
    boss.chaseVelocityX = 0;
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
  if (boss.currentAttack === 1) {
    // New 8-frame layout: preparation=3, active=1 (frame 3)
    return createMeleeAttackHitbox(
      boss,
      "mataha-guardian-melee",
      3,
      3,
    );
  }
  if (boss.currentAttack === 2) {
    // New 8-frame layout: preparation=2, active=3 (frames 2,3,4)
    return getDoublePunchHitWindow(boss) < 0
      ? null
      : createMeleeAttackHitbox(
          boss,
          "mataha-guardian-double-punch",
          2,
          4,
        );
  }
  if (boss.currentAttack === 3) return getRoom3BossCollisionShape(boss);
  if (boss.currentAttack === 4) {
    const frame = getRoom3BossGuardianAnimationFrame(
      boss,
      "mataha-guardian-ground-slam",
    );
    return frame >= 10 && frame <= 15 ? boss.attackField : null;
  }
  return null;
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
  return boss.currentAttack === 4 &&
    boss.attackPhase === "preparation"
    ? boss.attackField
    : null;
}

export function resetRoom3BossAI(boss) {
  if (boss.movePredictor) boss.movePredictor.reset();
  if (boss.predictiveAiming) boss.predictiveAiming.reset();
  boss.pendingCounter = null;
  boss.counterCooldowns = {};
  boss.aiDecisionTimer = 0;
}

export function setRoom3BossAIDebug(boss, enabled) {
  boss.ai.debugEnabled = enabled;
  if (boss.movePredictor) boss.movePredictor.setDebug(enabled);
  if (boss.predictiveAiming) boss.predictiveAiming.setDebug(enabled);
}

export function getRoom3BossAIDebugInfo(boss, player) {
  if (!boss.ai?.debugEnabled) return null;
  return {
    predictor: boss.movePredictor?.getDebugInfo(),
    aiming: boss.predictiveAiming?.getDebugInfo(player),
    pendingCounter: boss.pendingCounter,
    counterCooldowns: { ...boss.counterCooldowns },
    aiConfig: boss.ai,
  };
}

export function applyRoom3BossAttack(boss, player) {
  const hitbox = getRoom3BossAttackHitbox(boss);
  const playerShapes =
    typeof player.getCollisionBoxes === "function"
      ? player.getCollisionBoxes()
      : [player];
  let damage = 0;
  if (!Array.isArray(boss.attackHitWindows)) boss.attackHitWindows = [];
  const attackHitWindow =
    boss.currentAttack === 2 ? getDoublePunchHitWindow(boss) : 0;
  if (
    hitbox &&
    attackHitWindow >= 0 &&
    !boss.attackHitWindows.includes(attackHitWindow) &&
    playerShapes.some((shape) => hitboxesOverlap(hitbox, shape))
  ) {
    boss.attackHitPlayer = true;
    boss.attackHitWindows.push(attackHitWindow);
    if (!(player.damageTime > 0 || player.invulnerabilityTime > 0)) {
      const kbX = player.x + player.width / 2 < boss.x + boss.width / 2 ? -300 : 300;
      damage = player.takeDamage(boss.currentAttack === 4 ? 2 : 1, kbX, -200);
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

      boss.attackHitPlayer = true;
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
      if (
        damage === 0 &&
        !(player.damageTime > 0 || player.invulnerabilityTime > 0)
      ) {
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
  const isMoving = Math.abs(boss.animationVelocityX || 0) > 1;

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
    return "mataha-guardian-awakening";
  }
  if (boss.state === ROOM3_BOSS_STATE.DORMANT) {
    return "mataha-guardian-sleeping";
  }
  if (boss.state === ROOM3_BOSS_STATE.FIGHTING && boss.missRetreatTime > 0) {
    return "mataha-guardian-step-back";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 1) {
    return "mataha-guardian-melee";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 2) {
    return "mataha-guardian-double-punch";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 3) {
    return boss.attackJumpAnimation;
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 4) {
    return "mataha-guardian-ground-slam";
  }
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && boss.currentAttack === 6) {
    return "mataha-guardian-bandage-attack";
  }

  if (boss.state === ROOM3_BOSS_STATE.FIGHTING) {
    if (!isMoving) return idleAnimation;
    return Math.abs(boss.animationVelocityX) >
      ROOM3_BOSS_CHASE_SPEED *
        getBossMovementSpeedMultiplier(boss) *
        0.75
      ? "mataha-guardian-run"
      : walkAnimation;
  }
  return null;
}

export function getRoom3BossGuardianAnimationFrame(boss, animationName) {
  const animation = ROOM3_BOSS_SPRITE_ANIMATIONS[animationName];
  if (!animation) {
    throw new Error(`Unknown Mataha Guardian animation: ${animationName}`);
  }

  const attackAnimationMatches =
    (boss.currentAttack === 1 && animationName === "mataha-guardian-melee") ||
    (boss.currentAttack === 2 &&
      animationName === "mataha-guardian-double-punch") ||
    (boss.currentAttack === 3 &&
      ROOM3_BOSS_JUMP_ANIMATIONS.includes(animationName)) ||
    (boss.currentAttack === 4 &&
      animationName === "mataha-guardian-ground-slam") ||
    (boss.currentAttack === 6 &&
      animationName === "mataha-guardian-bandage-attack");
  if (boss.state === ROOM3_BOSS_STATE.ATTACKING && attackAnimationMatches) {
    const layout = ATTACK_FRAME_LAYOUT[boss.currentAttack];
    const phase = boss.attackPhase;
    const startFrame =
      phase === "active"
        ? layout.preparation
        : phase === "recovery"
          ? layout.preparation + layout.active
          : 0;
    const frameCount = layout[phase] || layout.preparation;
    const phaseTime = Math.max(
      0,
      Number.isFinite(boss.stateTime) ? boss.stateTime : 0,
    );
    return startFrame + Math.min(
      frameCount - 1,
      Math.floor(phaseTime * animation.fps),
    );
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

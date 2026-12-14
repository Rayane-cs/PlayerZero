import { PLAYER_ANIMATION_SHEETS } from "./player-animation-sheets.js";
import { HEALTH_STAMINA_CONFIG } from "./health-stamina HUD/HealthStaminaConfig.js";
import { PLAYER_MOVEMENT_CONFIG } from "./PlayerMovementConfig.js";
import {
  DEFAULT_KEYBOARD_BINDINGS,
  normalizeKeyboardBindings,
} from "./game-settings.js";

const PHYSICS_STEP = 1 / PLAYER_MOVEMENT_CONFIG.tickRate;
const COYOTE_TICKS = Math.round(
  PLAYER_MOVEMENT_CONFIG.coyoteSeconds * PLAYER_MOVEMENT_CONFIG.tickRate,
);
const JUMP_BUFFER_TICKS = Math.round(
  PLAYER_MOVEMENT_CONFIG.jumpBufferSeconds * PLAYER_MOVEMENT_CONFIG.tickRate,
);
const ATTACK_ANIMATION =
  PLAYER_ANIMATION_SHEETS.characters["character-one"].animations.attack;
const ATTACK_DURATION = ATTACK_ANIMATION.totalFrames / ATTACK_ANIMATION.fps;
const DAMAGE_ANIMATION =
  PLAYER_ANIMATION_SHEETS.characters["character-one"].animations.damage;
const DAMAGE_ANIMATION_DURATION =
  DAMAGE_ANIMATION.totalFrames / DAMAGE_ANIMATION.fps;
const COLLISION_EPSILON = 1e-6;
const HEAL_COOLDOWN = HEALTH_STAMINA_CONFIG.healing.cooldownSeconds;
const HEAL_AMOUNT = HEALTH_STAMINA_CONFIG.healing.healthAmount;
const HEAL_STAMINA_COST = HEALTH_STAMINA_CONFIG.healing.staminaCost;
const HEAL_ANIMATION =
  PLAYER_ANIMATION_SHEETS.characters["character-one"].animations.heal;
const HEAL_DURATION = HEAL_ANIMATION.totalFrames / HEAL_ANIMATION.fps;
const PLAYER_WIDTH = 100;
const PLAYER_HEIGHT = 200;
const PLAYER_COLLISION_BOXES = [
  { x: 0.25, y: 0.05, width: 0.5, height: 0.9, foot: true },
];

export const PLAYER_CONTROL_BINDINGS = DEFAULT_KEYBOARD_BINDINGS;

function hasPressedKey(keys, pressedKeys) {
  for (const key of keys) {
    if (pressedKeys.has(key)) return true;
  }
  return false;
}

function approach(value, target, amount) {
  if (value < target) return Math.min(value + amount, target);
  return Math.max(value - amount, target);
}

function getPolygonSpans(points, coordinate, vertical) {
  const crossings = [];
  for (let index = 0; index < points.length; index += 1) {
    const start = points[index];
    const end = points[(index + 1) % points.length];
    const startAxis = vertical ? start.x : start.y;
    const endAxis = vertical ? end.x : end.y;
    if ((startAxis <= coordinate && endAxis > coordinate) ||
        (endAxis <= coordinate && startAxis > coordinate)) {
      const startOther = vertical ? start.y : start.x;
      const endOther = vertical ? end.y : end.x;
      crossings.push(
        startOther + ((coordinate - startAxis) / (endAxis - startAxis)) * (endOther - startOther),
      );
    }
  }
  crossings.sort((left, right) => left - right);
  const spans = [];
  for (let index = 0; index + 1 < crossings.length; index += 2) {
    spans.push([crossings[index], crossings[index + 1]]);
  }
  return spans;
}

function getPolygonSamples(points, min, max, vertical) {
  const samples = [min + 1e-6, max - 1e-6];
  for (const point of points) {
    const coordinate = vertical ? point.x : point.y;
    if (coordinate > min && coordinate < max) samples.push(coordinate);
  }
  samples.sort((left, right) => left - right);
  const uniqueSamples = samples.filter(
    (sample, index) => index === 0 || sample - samples[index - 1] > 1e-6,
  );
  return uniqueSamples.flatMap((sample, index) =>
    index === uniqueSamples.length - 1
      ? [sample]
      : [sample, (sample + uniqueSamples[index + 1]) / 2],
  );
}

function resolvePolygonHorizontal(player, shape, velocityX) {
  let resolvedX = velocityX > 0 ? Infinity : -Infinity;
  for (const box of PLAYER_COLLISION_BOXES) {
    const boxX = player.x + box.x * player.width;
    const boxY = player.y + box.y * player.height;
    const boxWidth = box.width * player.width;
    const boxHeight = box.height * player.height;
    const samples = getPolygonSamples(shape.points, boxY, boxY + boxHeight, false);
    for (const sample of samples) {
      for (const [left, right] of getPolygonSpans(shape.points, sample, false)) {
        if (boxX >= right || boxX + boxWidth <= left) continue;
        const targetX =
          velocityX > 0
            ? left - box.x * player.width - boxWidth
            : right - box.x * player.width;
        resolvedX =
          velocityX > 0
            ? Math.min(resolvedX, targetX)
            : Math.max(resolvedX, targetX);
      }
    }
  }
  if (!Number.isFinite(resolvedX)) return false;
  player.x = resolvedX;
  return true;
}

function resolvePolygonVertical(player, shape, previousY, wasGrounded) {
  for (const box of PLAYER_COLLISION_BOXES) {
    if (!box.foot || player.velocityY < 0) continue;
    const boxX = player.x + box.x * player.width;
    const boxWidth = box.width * player.width;
    const samples = getPolygonSamples(shape.points, boxX, boxX + boxWidth, true);
    let landingY = Infinity;
    for (const sample of samples) {
      if (sample < boxX || sample > boxX + boxWidth) continue;
      for (const [top] of getPolygonSpans(shape.points, sample, true)) {
        if (
          previousY + player.height <= top + COLLISION_EPSILON &&
          player.y + player.height >= top
        ) {
          landingY = Math.min(landingY, top);
        } else if (
          wasGrounded &&
          shape.type === "ground" &&
          previousY + player.height > top &&
          previousY + player.height -
            top <= PLAYER_MOVEMENT_CONFIG.maxCollisionStep
        ) {
          landingY = Math.min(landingY, top);
        }
      }
    }
    if (Number.isFinite(landingY)) {
      player.y = landingY - player.height;
      player.velocityY = 0;
      player.grounded = true;
      return true;
    }
  }

  if (player.velocityY >= 0) return false;
  const box = PLAYER_COLLISION_BOXES[0];
  const boxX = player.x + box.x * player.width;
  const boxWidth = box.width * player.width;
  const boxTop = player.y + box.y * player.height;
  const samples = getPolygonSamples(shape.points, boxX, boxX + boxWidth, true);
  let ceilingY = -Infinity;
  for (const sample of samples) {
    if (sample < boxX || sample > boxX + boxWidth) continue;
    for (const [, bottom] of getPolygonSpans(shape.points, sample, true)) {
      if (
        previousY + box.y * player.height >= bottom &&
        boxTop <= bottom
      ) {
        ceilingY = Math.max(ceilingY, bottom);
      }
    }
  }
  if (!Number.isFinite(ceilingY)) return false;
  player.y = ceilingY - box.y * player.height;
  player.velocityY = 0;
  return true;
}

function getWallContactDirection(player, collisionRects) {
  const maxGap =
    PLAYER_MOVEMENT_CONFIG.maxCollisionStep + COLLISION_EPSILON;
  for (const direction of [-1, 1]) {
    for (const box of PLAYER_COLLISION_BOXES) {
      const boxX = player.x + box.x * player.width;
      const boxY = player.y + box.y * player.height;
      const boxRight = boxX + box.width * player.width;
      const boxBottom = boxY + box.height * player.height;
      for (const rect of collisionRects) {
        if (rect.type === "Door") continue;
        if (!rect.points) {
          if (boxY >= rect.y + rect.height || boxBottom <= rect.y) continue;
          const gap = direction > 0 ? rect.x - boxRight : boxX - rect.x - rect.width;
          if (gap >= -COLLISION_EPSILON && gap <= maxGap) return direction;
          continue;
        }

        const sample = boxY + (boxBottom - boxY) / 2;
        for (const [left, right] of getPolygonSpans(rect.points, sample, false)) {
          const gap = direction > 0 ? left - boxRight : boxX - right;
          if (gap >= -COLLISION_EPSILON && gap <= maxGap) return direction;
        }
      }
    }
  }
  return 0;
}

export class Player {
  constructor(x, y, width = PLAYER_WIDTH, height = PLAYER_HEIGHT) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.maxHealth = HEALTH_STAMINA_CONFIG.health.max;
    this.health = this.maxHealth;
    this.maxStamina = HEALTH_STAMINA_CONFIG.stamina.max;
    this.stamina = this.maxStamina;
    this.damageTime = 0;
    this.velocityX = 0;
    this.velocityY = 0;
    this.facing = 1;
    this.grounded = false;
    this.climbing = false;
    this.climbDirection = 0;
    this.keys = new Set();
    this.setControlBindings(DEFAULT_KEYBOARD_BINDINGS);
    this.jumpHeld = false;
    this.jumpQueued = false;
    this.jumpHoldTime = 0;
    this.jumpBufferTicks = 0;
    this.coyoteTicks = 0;
    this.doubleJumpAvailable = true;
    this.airDashAvailable = true;
    this.wallSliding = false;
    this.wallContactDirection = 0;
    this.wallJumpDirection = 0;
    this.wallJumpLockTime = 0;
    this.movementState = "idle";
    this.onAction = null;
    this.hitStopTime = 0;
    this.invulnerabilityTime = 0;
    this.physicsAccumulator = 0;
    this.previousX = x;
    this.previousY = y;
    this.renderX = x;
    this.renderY = y;
    this.dashQueued = false;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.dashVelocity = 0;
    this.attackQueued = false;
    this.attackAnimation = "attack";
    this.attackTime = 0;
    this.attackCooldown = 0;
    this.attackId = 0;
    this.lastDownAttackBounceId = -1;
    this.healQueued = false;
    this.healTime = 0;
    this.healCooldown = 0;
    this.animation = "idle";
    this.animationTime = 0;
    this.landingTime = 0;
    this.onKeyDown = this.onKeyDown.bind(this);
    this.onKeyUp = this.onKeyUp.bind(this);
    this.onBlur = this.onBlur.bind(this);
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);
  }

  setControlBindings(bindings) {
    this.controlBindings = normalizeKeyboardBindings(bindings);
    this.moveLeftKeys = new Set(this.controlBindings.moveLeft);
    this.moveRightKeys = new Set(this.controlBindings.moveRight);
    this.jumpKeys = new Set(this.controlBindings.jump);
    this.climbUpKeys = new Set(this.controlBindings.climbUp);
    this.climbDownKeys = new Set(this.controlBindings.climbDown);
    this.runKeys = new Set(this.controlBindings.run);
    this.dashKeys = new Set(this.controlBindings.dash);
    this.attackKeys = new Set(this.controlBindings.attack);
    this.healKeys = new Set(this.controlBindings.heal);
    this.boundKeys = new Set(Object.values(this.controlBindings).flat());
  }

  takeDamage(
    amount,
    knockbackX = -this.facing * PLAYER_MOVEMENT_CONFIG.damageKnockbackX,
    knockbackY = -PLAYER_MOVEMENT_CONFIG.damageKnockbackY,
  ) {
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    if (this.invulnerabilityTime > 0) return 0;
    this.clearJumpState();
    const previousHealth = this.health;
    this.health = Math.max(0, this.health - amount);
    this.damageTime = DAMAGE_ANIMATION_DURATION;
    this.invulnerabilityTime = PLAYER_MOVEMENT_CONFIG.invulnerabilitySeconds;
    this.hitStopTime = PLAYER_MOVEMENT_CONFIG.hitStopSeconds;
    this.velocityX = knockbackX;
    this.velocityY = knockbackY;
    this.animation = "hurt";
    this.movementState = "hurt";
    this.dashTime = 0;
    this.dashVelocity = 0;
    this.attackTime = 0;
    this.healTime = 0;
    this.emitAction("hurt");
    this.animationTime = 0;
    return previousHealth - this.health;
  }

  emitAction(action) {
    if (typeof this.onAction === "function") this.onAction(action);
  }

  resetMovementResources() {
    this.airDashAvailable = true;
    this.doubleJumpAvailable = true;
    this.dashCooldown = 0;
    this.wallSliding = false;
    this.wallContactDirection = 0;
    this.wallJumpDirection = 0;
    this.wallJumpLockTime = 0;
  }

  applyAttackRecoil() {
    this.velocityX = -this.facing * PLAYER_MOVEMENT_CONFIG.attackRecoilSpeed;
  }

  bounceFromDownAttackHit() {
    if (
      this.animation !== "downAttack" ||
      this.attackTime <= 0 ||
      this.lastDownAttackBounceId === this.attackId
    ) {
      return false;
    }

    this.lastDownAttackBounceId = this.attackId;
    this.velocityY = -PLAYER_MOVEMENT_CONFIG.pogoBounceSpeed;
    this.grounded = false;
    this.jumpHeld = false;
    this.jumpQueued = false;
    this.jumpHoldTime = 0;
    this.jumpBufferTicks = 0;
    this.coyoteTicks = 0;
    this.dashTime = 0;
    this.dashVelocity = 0;
    this.dashCooldown = 0;
    this.resetMovementResources();
    this.invulnerabilityTime = Math.max(
      this.invulnerabilityTime,
      PLAYER_MOVEMENT_CONFIG.pogoInvulnerabilitySeconds,
    );
    this.movementState = "jump";
    this.emitAction("pogo");
    return true;
  }

  restoreStamina(amount = 1) {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new RangeError("Stamina gain must be a positive integer.");
    }

    const previousStamina = this.stamina;
    this.stamina = Math.min(this.maxStamina, this.stamina + amount);
    return this.stamina - previousStamina;
  }

  onKeyDown(event) {
    if (event.target.closest?.("input, textarea, select, button")) return;
    const key = event.key.toLowerCase();
    if (this.boundKeys.has(key)) event.preventDefault();
    if (this.attackKeys.has(key)) {
      event.preventDefault();
      if (!event.repeat) this.attackQueued = true;
    }
    if (this.healKeys.has(key) && !event.repeat) {
      this.healQueued = true;
    }
    if (this.jumpKeys.has(key)) {
      this.jumpHeld = true;
      if (!event.repeat) this.jumpQueued = true;
    }
    if (this.dashKeys.has(key) && !event.repeat) this.dashQueued = true;
    this.keys.add(key);
  }

  onKeyUp(event) {
    const key = event.key.toLowerCase();
    this.keys.delete(key);
    if (this.jumpKeys.has(key) && !hasPressedKey(this.jumpKeys, this.keys)) {
      this.jumpHeld = false;
      if (this.damageTime <= 0 && this.velocityY < 0) {
        this.velocityY = Math.max(
          this.velocityY,
          this.velocityY * PLAYER_MOVEMENT_CONFIG.jumpCutMultiplier,
        );
      }
    }
  }

  onBlur() {
    this.keys.clear();
    this.clearJumpState();
    this.dashQueued = false;
    this.attackQueued = false;
    this.climbing = false;
    this.climbDirection = 0;
  }

  clearJumpState() {
    this.jumpHeld = false;
    this.jumpQueued = false;
    this.jumpHoldTime = 0;
    this.jumpBufferTicks = 0;
    this.coyoteTicks = 0;
    this.physicsAccumulator = 0;
    this.previousX = this.renderX = this.x;
    this.previousY = this.renderY = this.y;
  }

  updateDamageMotion(deltaTime, collisionRects, screenWidth, worldBounds) {
    this.invulnerabilityTime = Math.max(
      0,
      this.invulnerabilityTime - deltaTime,
    );
    this.physicsAccumulator += deltaTime;
    while (this.physicsAccumulator + 1e-10 >= PHYSICS_STEP) {
      this.previousX = this.x;
      this.previousY = this.y;
      const steps = Math.max(
        1,
        Math.ceil(
          (Math.max(Math.abs(this.velocityX), Math.abs(this.velocityY)) *
            PHYSICS_STEP) /
            PLAYER_MOVEMENT_CONFIG.maxCollisionStep,
        ),
      );
      const stepTime = PHYSICS_STEP / steps;
      for (let step = 0; step < steps; step += 1) {
        const previousX = this.x;
        const minX = worldBounds ? worldBounds.left : 0;
        const maxX = worldBounds
          ? worldBounds.right - this.width
          : screenWidth - this.width;
        this.x = Math.max(
          minX,
          Math.min(maxX, this.x + this.velocityX * stepTime),
        );
        for (const rect of collisionRects) {
          if (rect.type === "Door") continue;
          if (rect.points) {
            if (
              this.velocityX &&
              resolvePolygonHorizontal(this, rect, this.velocityX)
            ) {
              this.velocityX = 0;
            }
          } else if (this.velocityX && this.overlaps(rect)) {
            this.x = previousX;
            this.velocityX = 0;
          }
        }

        const previousY = this.y;
        const gravity =
          this.velocityY >= 0
            ? PLAYER_MOVEMENT_CONFIG.gravityFall
            : PLAYER_MOVEMENT_CONFIG.gravityRise;
        this.velocityY = Math.min(
          this.velocityY +
            gravity *
              PLAYER_MOVEMENT_CONFIG.damageGravityMultiplier *
              stepTime,
          PLAYER_MOVEMENT_CONFIG.maxFallSpeed,
        );
        this.y += this.velocityY * stepTime;
        const landingVelocityY = this.velocityY;
        const wasGrounded = this.grounded;
        this.grounded = false;
        for (const rect of collisionRects) {
          if (rect.type === "Door") continue;
          if (rect.points) {
            resolvePolygonVertical(this, rect, previousY, wasGrounded);
          } else if (
            this.velocityY >= 0 &&
            this.overlapsFeet(rect) &&
            previousY + this.height <= rect.y + COLLISION_EPSILON &&
            this.y + this.height >= rect.y
          ) {
            this.y = rect.y - this.height;
            this.velocityY = 0;
            this.grounded = true;
          } else if (
            this.velocityY < 0 &&
            previousY +
              PLAYER_COLLISION_BOXES[0].y * this.height >=
              rect.y + rect.height &&
            this.y +
              PLAYER_COLLISION_BOXES[0].y * this.height <=
              rect.y + rect.height &&
            this.x +
              PLAYER_COLLISION_BOXES[0].x * this.width <
              rect.x + rect.width &&
            this.x +
              (PLAYER_COLLISION_BOXES[0].x +
                PLAYER_COLLISION_BOXES[0].width) *
                this.width >
              rect.x
          ) {
            this.y =
              rect.y +
              rect.height -
              PLAYER_COLLISION_BOXES[0].y * this.height;
            this.velocityY = 0;
          }
        }
        if (!wasGrounded && this.grounded) {
          this.airDashAvailable = true;
          this.doubleJumpAvailable = true;
          this.landingTime =
            PLAYER_ANIMATION_SHEETS.characters[this.characterId || "character-one"]
              .animations.land.totalFrames /
            PLAYER_ANIMATION_SHEETS.characters[this.characterId || "character-one"]
              .animations.land.fps;
          this.velocityX = 0;
        }
        this.velocityX = approach(
          this.velocityX,
          0,
          PLAYER_MOVEMENT_CONFIG.damageDeceleration * stepTime,
        );
      }
      this.animationTime += PHYSICS_STEP;
      this.physicsAccumulator = Math.max(
        0,
        this.physicsAccumulator - PHYSICS_STEP,
      );
    }

    const alpha = this.physicsAccumulator / PHYSICS_STEP;
    this.renderX = this.previousX + (this.x - this.previousX) * alpha;
    this.renderY = this.previousY + (this.y - this.previousY) * alpha;
  }

  update(deltaTime, collisionRects, screenWidth, climbableRects = [], worldBounds = null) {
    this.physicsAccumulator += deltaTime;
    const events = {
      jumped: false,
      landed: false,
      landingVelocityY: 0,
      healthChanged: false,
      staminaChanged: false,
      healed: false,
    };
    while (this.physicsAccumulator + 1e-10 >= PHYSICS_STEP) {
      this.previousX = this.x;
      this.previousY = this.y;
      const stepEvents = this.updateStep(
        PHYSICS_STEP,
        collisionRects,
        screenWidth,
        climbableRects,
        worldBounds,
      );
      events.jumped ||= stepEvents.jumped;
      events.healthChanged ||= stepEvents.healthChanged;
      events.staminaChanged ||= stepEvents.staminaChanged;
      events.healed ||= stepEvents.healed;
      if (stepEvents.landed) {
        events.landed = true;
        events.landingVelocityY = stepEvents.landingVelocityY;
      }
      this.physicsAccumulator = Math.max(
        0,
        this.physicsAccumulator - PHYSICS_STEP,
      );
    }

    const alpha = this.physicsAccumulator / PHYSICS_STEP;
    this.renderX = this.previousX + (this.x - this.previousX) * alpha;
    this.renderY = this.previousY + (this.y - this.previousY) * alpha;
    return events;
  }

  updateStep(deltaTime, collisionRects, screenWidth, climbableRects, worldBounds) {
    const events = {
      jumped: false,
      landed: false,
      landingVelocityY: 0,
      healthChanged: false,
      staminaChanged: false,
      healed: false,
    };
    this.landingTime = Math.max(0, this.landingTime - deltaTime);
    this.dashCooldown = Math.max(0, this.dashCooldown - deltaTime);
    this.attackCooldown = Math.max(0, this.attackCooldown - deltaTime);
    this.attackTime = Math.max(0, this.attackTime - deltaTime);
    this.healCooldown = Math.max(0, this.healCooldown - deltaTime);
    this.invulnerabilityTime = Math.max(0, this.invulnerabilityTime - deltaTime);
    this.wallJumpLockTime = Math.max(0, this.wallJumpLockTime - deltaTime);

    if (this.healTime > 0) {
      this.healTime = Math.max(0, this.healTime - deltaTime);
      if (this.healTime < 1e-8) this.healTime = 0;
      this.keys.clear();
      this.jumpHeld = false;
      this.jumpQueued = false;
      this.jumpHoldTime = 0;
      this.jumpBufferTicks = 0;
      this.coyoteTicks = 0;
      this.dashQueued = false;
      this.dashTime = 0;
      this.dashVelocity = 0;
      this.attackQueued = false;
      this.attackTime = 0;
      this.healQueued = false;
      this.climbing = false;
      this.climbDirection = 0;
      this.velocityX = 0;
      this.velocityY = 0;
      this.movementState = "heal";
      if (this.animation !== "heal") {
        this.animation = "heal";
        this.animationTime = 0;
      }
      this.animationTime += deltaTime;
      return events;
    }

    if (
      this.healQueued &&
      this.healCooldown === 0 &&
      this.health < this.maxHealth &&
      this.stamina >= HEAL_STAMINA_COST
    ) {
      this.healTime = HEAL_DURATION;
      this.healCooldown = HEAL_COOLDOWN;
      this.stamina -= HEAL_STAMINA_COST;
      this.health = Math.min(this.maxHealth, this.health + HEAL_AMOUNT);
      this.keys.clear();
      this.jumpHeld = false;
      this.jumpQueued = false;
      this.jumpHoldTime = 0;
      this.jumpBufferTicks = 0;
      this.coyoteTicks = 0;
      this.dashQueued = false;
      this.dashTime = 0;
      this.dashVelocity = 0;
      this.attackQueued = false;
      this.attackTime = 0;
      this.climbing = false;
      this.climbDirection = 0;
      this.velocityX = 0;
      this.velocityY = 0;
      this.animation = "heal";
      this.movementState = "heal";
      this.animationTime = 0;
      events.healthChanged = true;
      events.staminaChanged = true;
      events.healed = true;
      this.healQueued = false;
      return events;
    }
    this.healQueued = false;

    const wasGrounded = this.grounded;
    let direction =
      Number(hasPressedKey(this.moveRightKeys, this.keys)) -
      Number(hasPressedKey(this.moveLeftKeys, this.keys));
    let targetSpeed = hasPressedKey(this.runKeys, this.keys)
      ? PLAYER_MOVEMENT_CONFIG.runSpeed
      : PLAYER_MOVEMENT_CONFIG.moveSpeed;
    if (direction) this.facing = direction;
    const climbArea = climbableRects.find((rect) => this.overlaps(rect));
    const verticalInput =
      Number(hasPressedKey(this.climbDownKeys, this.keys)) -
      Number(hasPressedKey(this.climbUpKeys, this.keys));
    const wasClimbing = this.climbing;
    this.climbing = Boolean(climbArea && verticalInput);
    this.climbDirection = this.climbing ? verticalInput : 0;
    if (this.climbing) {
      direction = 0;
      this.x = climbArea.x + (climbArea.width - this.width) / 2;
      this.velocityX = 0;
      this.velocityY =
        this.climbDirection * PLAYER_MOVEMENT_CONFIG.climbSpeed;
      this.grounded = false;
      this.jumpHeld = false;
      this.jumpQueued = false;
      this.jumpBufferTicks = 0;
      this.coyoteTicks = 0;
      this.dashQueued = false;
      this.dashTime = 0;
      this.dashVelocity = 0;
    } else if (wasClimbing) {
      this.velocityY = 0;
    }

    // Start a new attack only when no attack is currently playing.
    if (this.attackQueued && this.attackCooldown === 0 && this.attackTime === 0) {
      this.attackAnimation = verticalInput > 0
        ? "downAttack"
        : verticalInput < 0
          ? "upAttack"
          : "attack";
      const attackAnimation =
        PLAYER_ANIMATION_SHEETS.characters[
          this.characterId || "character-one"
        ].animations[this.attackAnimation];
      this.attackTime =
        this.attackAnimation === "attack"
          ? ATTACK_DURATION
          : attackAnimation.totalFrames / attackAnimation.fps;
      this.attackCooldown = Math.max(
        PLAYER_MOVEMENT_CONFIG.attackCooldownSeconds,
        this.attackTime,
      );
      this.attackId += 1;
      this.emitAction(
        this.attackAnimation === "attack" ? "attack" : this.attackAnimation,
      );
    }
    this.attackQueued = false;

    const jumpPressed = this.jumpQueued;
    this.jumpQueued = false;
    if (this.climbing) {
      this.jumpBufferTicks = 0;
      this.coyoteTicks = 0;
    } else {
      if (this.grounded) this.coyoteTicks = COYOTE_TICKS;
      if (jumpPressed) this.jumpBufferTicks = JUMP_BUFFER_TICKS;
      this.wallContactDirection = getWallContactDirection(this, collisionRects);
      if (this.jumpBufferTicks > 0 && (this.grounded || this.coyoteTicks > 0)) {
        this.velocityY = this.jumpHeld
          ? -PLAYER_MOVEMENT_CONFIG.jumpSpeed
          : -PLAYER_MOVEMENT_CONFIG.jumpSpeed *
            PLAYER_MOVEMENT_CONFIG.jumpCutMultiplier;
        this.jumpHoldTime = 0;
        this.grounded = false;
        this.jumpBufferTicks = 0;
        this.coyoteTicks = 0;
        this.emitAction("jump");
        events.jumped = true;
      } else if (
        this.jumpBufferTicks > 0 &&
        PLAYER_MOVEMENT_CONFIG.wallJumpEnabled &&
        this.wallContactDirection
      ) {
        this.wallJumpDirection = -this.wallContactDirection;
        this.velocityX =
          this.wallJumpDirection *
          PLAYER_MOVEMENT_CONFIG.wallJumpHorizontalSpeed;
        this.velocityY = -PLAYER_MOVEMENT_CONFIG.jumpSpeed;
        this.wallJumpLockTime = PLAYER_MOVEMENT_CONFIG.wallJumpLockSeconds;
        this.grounded = false;
        this.jumpHoldTime = 0;
        this.jumpBufferTicks = 0;
        this.coyoteTicks = 0;
        this.emitAction("wallJump");
        events.jumped = true;
      } else if (
        this.jumpBufferTicks > 0 &&
        PLAYER_MOVEMENT_CONFIG.doubleJumpEnabled &&
        this.doubleJumpAvailable
      ) {
        this.velocityY = -PLAYER_MOVEMENT_CONFIG.doubleJumpSpeed;
        this.doubleJumpAvailable = false;
        this.jumpHoldTime = 0;
        this.grounded = false;
        this.jumpBufferTicks = 0;
        this.coyoteTicks = 0;
        this.emitAction("doubleJump");
        events.jumped = true;
      }
    }

    if (
      !this.climbing &&
      this.dashQueued &&
      this.dashTime === 0 &&
      this.dashCooldown === 0 &&
      (this.grounded || this.airDashAvailable)
    ) {
      this.dashTime = PLAYER_MOVEMENT_CONFIG.dashDuration;
      this.dashCooldown = PLAYER_MOVEMENT_CONFIG.dashCooldown;
      this.dashVelocity =
        (this.facing * PLAYER_MOVEMENT_CONFIG.dashDistance) /
        PLAYER_MOVEMENT_CONFIG.dashDuration;
      if (!this.grounded) this.airDashAvailable = false;
      this.velocityX = this.dashVelocity;
      this.velocityY = 0;
      this.emitAction(this.grounded ? "dash" : "airDash");
    }
    this.dashQueued = false;

    if (this.dashTime === 0) {
      if (this.wallJumpLockTime > 0) {
        direction = this.wallJumpDirection;
        targetSpeed = PLAYER_MOVEMENT_CONFIG.wallJumpHorizontalSpeed;
      }
      const acceleration = direction
        ? this.grounded
          ? PLAYER_MOVEMENT_CONFIG.groundAcceleration
          : PLAYER_MOVEMENT_CONFIG.airAcceleration
        : this.grounded
          ? PLAYER_MOVEMENT_CONFIG.groundDeceleration
          : PLAYER_MOVEMENT_CONFIG.airDeceleration;
      this.velocityX = approach(this.velocityX, direction * targetSpeed, acceleration * deltaTime);
    }

    const steps = Math.max(
      1,
      Math.ceil(
        (Math.max(
          Math.abs(this.dashTime > 0 ? this.dashVelocity : this.velocityX),
          Math.abs(this.velocityY),
        ) *
          deltaTime) /
        PLAYER_MOVEMENT_CONFIG.maxCollisionStep,
      ),
    );
    const stepTime = deltaTime / steps;

    for (let step = 0; step < steps; step += 1) {
      const dashing = this.dashTime > 0;
      const velocityX = dashing ? this.dashVelocity : this.velocityX;
      const minX = worldBounds ? worldBounds.left : 0;
      const maxX = worldBounds ? worldBounds.right - this.width : screenWidth - this.width;
      this.x = Math.max(minX, Math.min(maxX, this.x + velocityX * stepTime));
      for (const rect of collisionRects) {
        if (rect.type === "Door") continue;
        if (rect.points) {
          if (
            velocityX &&
            !(wasGrounded && rect.type === "ground") &&
            resolvePolygonHorizontal(this, rect, velocityX)
          ) {
            this.velocityX = 0;
            if (dashing) {
              this.dashTime = 0;
              this.dashVelocity = 0;
            }
          }
          continue;
        }
        let collisionEdge = velocityX > 0 ? -Infinity : Infinity;
        for (const box of PLAYER_COLLISION_BOXES) {
          const boxX = this.x + box.x * this.width;
          const boxY = this.y + box.y * this.height;
          const boxWidth = box.width * this.width;
          const boxHeight = box.height * this.height;
          if (
            boxX < rect.x + rect.width &&
            boxX + boxWidth > rect.x &&
            boxY < rect.y + rect.height &&
            boxY + boxHeight > rect.y
          ) {
            collisionEdge =
              velocityX > 0
                ? Math.max(collisionEdge, (box.x + box.width) * this.width)
                : Math.min(collisionEdge, box.x * this.width);
          }
        }
        if (velocityX > 0 && collisionEdge !== -Infinity) {
          this.x = rect.x - collisionEdge;
        } else if (velocityX < 0 && collisionEdge !== Infinity) {
          this.x = rect.x + rect.width - collisionEdge;
        }
        if (collisionEdge !== -Infinity && collisionEdge !== Infinity && velocityX) {
          this.velocityX = 0;
          if (dashing) {
            this.dashTime = 0;
            this.dashVelocity = 0;
          }
        }
      }

      this.wallContactDirection = getWallContactDirection(this, collisionRects);
      this.wallSliding =
        PLAYER_MOVEMENT_CONFIG.wallSlideEnabled &&
        !this.grounded &&
        this.velocityY > 0 &&
        direction !== 0 &&
        direction === this.wallContactDirection;
      if (this.wallSliding) this.velocityY = PLAYER_MOVEMENT_CONFIG.wallSlideSpeed;

      if (
        !this.climbing &&
        !dashing &&
        this.jumpHeld &&
        this.velocityY < 0 &&
        this.jumpHoldTime < PLAYER_MOVEMENT_CONFIG.maxJumpHoldSeconds
      ) {
        const holdTime = Math.min(
          stepTime,
          PLAYER_MOVEMENT_CONFIG.maxJumpHoldSeconds - this.jumpHoldTime,
        );
        this.velocityY = Math.max(
          -PLAYER_MOVEMENT_CONFIG.maxJumpSpeed,
          this.velocityY -
            PLAYER_MOVEMENT_CONFIG.jumpHoldAcceleration * holdTime,
        );
        this.jumpHoldTime += holdTime;
      }

      const previousY = this.y;
      if (this.climbing) {
        const minY = climbArea.y;
        const maxY = climbArea.y + climbArea.height - this.height;
        this.y = Math.max(minY, Math.min(maxY, this.y + this.velocityY * stepTime));
        this.grounded = false;
      } else {
        if (!dashing) {
          const gravity =
            this.velocityY >= 0
              ? PLAYER_MOVEMENT_CONFIG.gravityFall
              : PLAYER_MOVEMENT_CONFIG.gravityRise;
          this.velocityY = Math.min(
            this.velocityY + gravity * stepTime,
            PLAYER_MOVEMENT_CONFIG.maxFallSpeed,
          );
        }
        if (this.wallSliding) {
          this.velocityY = Math.min(
            this.velocityY,
            PLAYER_MOVEMENT_CONFIG.wallSlideSpeed,
          );
        }
        this.y += this.velocityY * stepTime;
        const landingVelocityY = this.velocityY;
        this.grounded = false;

        for (const rect of collisionRects) {
          if (rect.type === "Door") continue;
          if (rect.points) {
            resolvePolygonVertical(this, rect, previousY, wasGrounded);
            continue;
          }
          const feetOverlap = this.overlapsFeet(rect);
          if (
            this.velocityY >= 0 &&
            feetOverlap &&
            previousY + this.height <= rect.y &&
            this.y + this.height >= rect.y
          ) {
            this.y = rect.y - this.height;
            this.velocityY = 0;
            this.grounded = true;
          } else if (
            this.velocityY < 0 &&
            previousY + PLAYER_COLLISION_BOXES[0].y * this.height >= rect.y + rect.height &&
            this.y + PLAYER_COLLISION_BOXES[0].y * this.height <= rect.y + rect.height &&
            this.x + PLAYER_COLLISION_BOXES[0].x * this.width < rect.x + rect.width &&
            this.x + (PLAYER_COLLISION_BOXES[0].x + PLAYER_COLLISION_BOXES[0].width) * this.width > rect.x
          ) {
            this.y = rect.y + rect.height - PLAYER_COLLISION_BOXES[0].y * this.height;
            this.velocityY = 0;
          }
        }
        if (!wasGrounded && this.grounded && !events.landed) {
          events.landed = true;
          events.landingVelocityY = landingVelocityY;
        }
      }

      if (dashing && this.dashTime > 0) {
        this.dashTime = Math.max(0, this.dashTime - stepTime);
        if (this.dashTime === 0) {
          this.dashVelocity = 0;
          this.velocityX =
            direction *
            (hasPressedKey(this.runKeys, this.keys)
              ? PLAYER_MOVEMENT_CONFIG.runSpeed
              : PLAYER_MOVEMENT_CONFIG.moveSpeed);
        }
      }
    }

    if (!wasGrounded && this.grounded && !this.climbing) {
      this.airDashAvailable = true;
      this.doubleJumpAvailable = true;
      const landAnimation =
        PLAYER_ANIMATION_SHEETS.characters[this.characterId]?.animations.land;
      if (!landAnimation) {
        throw new Error(`Player animation sheet configuration is missing ${this.characterId}/land.`);
      }
      this.landingTime = landAnimation.totalFrames / landAnimation.fps;
    }
    if (!this.grounded && !wasGrounded && !events.jumped && this.coyoteTicks > 0) {
      this.coyoteTicks -= 1;
    }
    if (!jumpPressed && !events.jumped && this.jumpBufferTicks > 0) {
      this.jumpBufferTicks -= 1;
    }

    let animation = "idle";
    if (this.attackTime > 0) {
      animation = this.attackAnimation;
    }
    else if (this.dashTime > 0) animation = this.grounded ? "dash" : "airdash";
    else if (this.climbing) animation = this.climbDirection < 0 ? "climb" : "climbDown";
    else if (!this.grounded) {
      if (
        Math.abs(this.velocityY) <
        PLAYER_MOVEMENT_CONFIG.midairVerticalSpeed
      ) animation = "midair";
      else if (
        this.velocityY < -PLAYER_MOVEMENT_CONFIG.midairVerticalSpeed
      ) animation = "jumpAscent";
      else animation = "fall";
    }
    else if (this.grounded && this.landingTime > 0) animation = "land";
    else if (hasPressedKey(this.climbUpKeys, this.keys) && !this.attackTime && !this.dashTime) animation = "lookUp";
    else if (hasPressedKey(this.climbDownKeys, this.keys) && !this.attackTime && !this.dashTime) animation = "lookDown";
    else if (hasPressedKey(this.runKeys, this.keys) && Math.abs(this.velocityX) > 20) animation = "run";
    else if (Math.abs(this.velocityX) > 20) animation = "walk";
    if (animation !== this.animation) {
      this.animation = animation;
      this.animationTime = 0;
    } else {
      this.animationTime += deltaTime;
    }
    this.updateMovementState();
    return events;
  }

  updateMovementState() {
    let state = "idle";
    if (this.damageTime > 0) state = "hurt";
    else if (this.healTime > 0) state = "heal";
    else if (this.attackTime > 0) state = this.attackAnimation;
    else if (this.dashTime > 0) state = "dash";
    else if (this.climbing) state = "climb";
    else if (this.wallSliding) state = "wallSlide";
    else if (!this.grounded) state = this.velocityY < 0 ? "jump" : "fall";
    else if (this.landingTime > 0) state = "land";
    else if (hasPressedKey(this.runKeys, this.keys) && Math.abs(this.velocityX) > 20) state = "run";
    else if (Math.abs(this.velocityX) > 20) state = "walk";

    if (state !== this.movementState) {
      this.movementState = state;
      if (["idle", "walk", "run"].includes(state)) this.emitAction(state);
    }
  }

  getMovementDebugInfo() {
    return {
      state: this.movementState,
      velocityX: this.velocityX,
      velocityY: this.velocityY,
      grounded: this.grounded,
      coyoteTicks: this.coyoteTicks,
      jumpBufferTicks: this.jumpBufferTicks,
      dashAvailable: this.grounded || this.airDashAvailable,
      doubleJumpAvailable: this.doubleJumpAvailable,
      wallSliding: this.wallSliding,
    };
  }

  overlaps(rect) {
    return PLAYER_COLLISION_BOXES.some((box) => {
      const boxX = this.x + box.x * this.width;
      const boxY = this.y + box.y * this.height;
      return (
        boxX < rect.x + rect.width &&
        boxX + box.width * this.width > rect.x &&
        boxY < rect.y + rect.height &&
        boxY + box.height * this.height > rect.y
      );
    });
  }

  overlapsFeet(rect) {
    return PLAYER_COLLISION_BOXES.some(
      (box) =>
        box.foot &&
        this.x + box.x * this.width < rect.x + rect.width &&
        this.x + (box.x + box.width) * this.width > rect.x,
    );
  }

  touches(rect) {
    return PLAYER_COLLISION_BOXES.some((box) => {
      const boxX = this.x + box.x * this.width;
      const boxY = this.y + box.y * this.height;
      return (
        boxX <= rect.x + rect.width &&
        boxX + box.width * this.width >= rect.x &&
        boxY <= rect.y + rect.height &&
        boxY + box.height * this.height >= rect.y
      );
    });
  }

  getCollisionBoxes() {
    return PLAYER_COLLISION_BOXES.map((box) => ({
      x: this.x + box.x * this.width,
      y: this.y + box.y * this.height,
      width: box.width * this.width,
      height: box.height * this.height,
    }));
  }
}


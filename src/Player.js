import { PLAYER_ANIMATION_SHEETS } from "./player-animation-sheets.js";
import { HEALTH_STAMINA_CONFIG } from "./health-stamina HUD/HealthStaminaConfig.js";

const MOVE_SPEED = 450;
const RUN_SPEED = MOVE_SPEED * 1.5;
const GROUND_ACCELERATION = 4500;
const AIR_ACCELERATION = 2400;
const GROUND_DECELERATION = 4600;
const AIR_DECELERATION = 1200;

const PHYSICS_STEP = 1 / 120;
const COYOTE_TICKS = 12;
const JUMP_BUFFER_TICKS = 15;
const GRAVITY = 1500;

const JUMP_SPEED = 900;
const MAX_JUMP_SPEED = 920;
const JUMP_HOLD_ACCELERATION = 720;
const MAX_JUMP_HOLD = 0.16;
const JUMP_CUT_SPEED = 450;
const MAX_COLLISION_STEP = 8;

const DASH_SPEED = 1000;
const DASH_DURATION = 0.32;
const DASH_COOLDOWN = 0.65;
const ATTACK_ANIMATION =
  PLAYER_ANIMATION_SHEETS.characters["character-one"].animations.attack;
const ATTACK_DURATION = ATTACK_ANIMATION.totalFrames / ATTACK_ANIMATION.fps;
const ATTACK_COOLDOWN = 0.4;
const MAX_FALL_SPEED = 1200;
const MIDAIR_VERTICAL_SPEED = 120;
const CLIMB_SPEED = 230;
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

export const PLAYER_CONTROL_BINDINGS = {
  movement: ["arrowleft", "arrowright"],
  jump: ["w", " "],
  climbUp: ["w", "arrowup"],
  climbDown: ["s", "arrowdown"],
  run: ["shift"],
  dash: ["c"],
  attack: ["x"],
  heal: ["q"],
};

const RUN_KEY = PLAYER_CONTROL_BINDINGS.run[0];
const MOVEMENT_KEYS = new Set(PLAYER_CONTROL_BINDINGS.movement);
const JUMP_KEYS = new Set(PLAYER_CONTROL_BINDINGS.jump);
const CLIMB_DOWN_KEYS = new Set(PLAYER_CONTROL_BINDINGS.climbDown);
const DASH_KEYS = new Set(PLAYER_CONTROL_BINDINGS.dash);
const ATTACK_KEYS = new Set(PLAYER_CONTROL_BINDINGS.attack);
const HEAL_KEYS = new Set(PLAYER_CONTROL_BINDINGS.heal);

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
          previousY + player.height - top <= MAX_COLLISION_STEP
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
    this.jumpHeld = false;
    this.jumpQueued = false;
    this.jumpHoldTime = 0;
    this.jumpBufferTicks = 0;
    this.coyoteTicks = 0;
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

  takeDamage(amount, knockbackX = 0, knockbackY = 0) {
    if (!Number.isFinite(amount) || amount <= 0) return 0;
    this.clearJumpState();
    const previousHealth = this.health;
    this.health = Math.max(0, this.health - amount);
    this.damageTime = DAMAGE_ANIMATION_DURATION;
    this.velocityX = knockbackX;
    this.velocityY = knockbackY;
    this.animation = "hurt";
    this.animationTime = 0;
    return previousHealth - this.health;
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
    this.velocityY = -JUMP_SPEED;
    this.grounded = false;
    this.jumpHeld = false;
    this.jumpQueued = false;
    this.jumpHoldTime = 0;
    this.jumpBufferTicks = 0;
    this.coyoteTicks = 0;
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
    if (
      MOVEMENT_KEYS.has(key) ||
      JUMP_KEYS.has(key) ||
      CLIMB_DOWN_KEYS.has(key) ||
      key === RUN_KEY
    ) {
      event.preventDefault();
    }
    if (ATTACK_KEYS.has(key)) {
      event.preventDefault();
      if (!event.repeat) this.attackQueued = true;
    }
    if (HEAL_KEYS.has(key) && !event.repeat) {
      this.healQueued = true;
    }
    if (JUMP_KEYS.has(key)) {
      this.jumpHeld = true;
      if (!event.repeat) this.jumpQueued = true;
    }
    if (DASH_KEYS.has(key) && !event.repeat) this.dashQueued = true;
    this.keys.add(key);
  }

  onKeyUp(event) {
    const key = event.key.toLowerCase();
    this.keys.delete(key);
    if (JUMP_KEYS.has(key) && ![...JUMP_KEYS].some((jumpKey) => this.keys.has(jumpKey))) {
      this.jumpHeld = false;
      if (this.velocityY < 0) this.velocityY = Math.max(this.velocityY, -JUMP_CUT_SPEED);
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
      Number(this.keys.has("d") || this.keys.has("arrowright")) -
      Number(this.keys.has("a") || this.keys.has("arrowleft"));
    const targetSpeed = this.keys.has(RUN_KEY) ? RUN_SPEED : MOVE_SPEED;
    if (direction) this.facing = direction;
    const climbArea = climbableRects.find((rect) => this.overlaps(rect));
    const verticalInput =
      Number(this.keys.has("s") || this.keys.has("arrowdown")) -
      Number(this.keys.has("w") || this.keys.has("arrowup"));
    const wasClimbing = this.climbing;
    this.climbing = Boolean(climbArea && verticalInput);
    this.climbDirection = this.climbing ? verticalInput : 0;
    if (this.climbing) {
      direction = 0;
      this.x = climbArea.x + (climbArea.width - this.width) / 2;
      this.velocityX = 0;
      this.velocityY = this.climbDirection * CLIMB_SPEED;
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
      this.attackCooldown = Math.max(ATTACK_COOLDOWN, this.attackTime);
      this.attackId += 1;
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
      if (
        this.jumpBufferTicks > 0 &&
        (this.grounded || this.coyoteTicks > 0)
      ) {
        this.velocityY = this.jumpHeld ? -JUMP_SPEED : -JUMP_CUT_SPEED;
        this.jumpHoldTime = 0;
        this.grounded = false;
        this.jumpBufferTicks = 0;
        this.coyoteTicks = 0;
        events.jumped = true;
      }
    }

    if (!this.climbing && this.dashQueued && this.dashTime === 0 && this.dashCooldown === 0) {
      this.dashTime = DASH_DURATION;
      this.dashCooldown = DASH_COOLDOWN;
      this.dashVelocity = this.facing * DASH_SPEED;
      this.velocityX = this.dashVelocity;
    }
    this.dashQueued = false;

    if (this.dashTime === 0) {
      const acceleration = direction
        ? this.grounded
          ? GROUND_ACCELERATION
          : AIR_ACCELERATION
        : this.grounded
          ? GROUND_DECELERATION
          : AIR_DECELERATION;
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
        MAX_COLLISION_STEP,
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

      if (!this.climbing && this.jumpHeld && this.velocityY < 0 && this.jumpHoldTime < MAX_JUMP_HOLD) {
        const holdTime = Math.min(stepTime, MAX_JUMP_HOLD - this.jumpHoldTime);
        this.velocityY = Math.max(
          -MAX_JUMP_SPEED,
          this.velocityY - JUMP_HOLD_ACCELERATION * holdTime,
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
        this.velocityY = Math.min(this.velocityY + GRAVITY * stepTime, MAX_FALL_SPEED);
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
          this.velocityX = direction * targetSpeed;
        }
      }
    }

    if (!wasGrounded && this.grounded && !this.climbing) {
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
      if (Math.abs(this.velocityY) < MIDAIR_VERTICAL_SPEED) animation = "midair";
      else if (this.velocityY < -MIDAIR_VERTICAL_SPEED) animation = "jumpAscent";
      else animation = "fall";
    }
    else if (this.grounded && this.landingTime > 0) animation = "land";
    else if ((this.keys.has("w") || this.keys.has("arrowup")) && !this.attackTime && !this.dashTime) animation = "lookUp";
    else if ((this.keys.has("s") || this.keys.has("arrowdown")) && !this.attackTime && !this.dashTime) animation = "lookDown";
    else if (this.keys.has(RUN_KEY) && Math.abs(this.velocityX) > 20) animation = "run";
    else if (Math.abs(this.velocityX) > 20) animation = "walk";
    if (animation !== this.animation) {
      this.animation = animation;
      this.animationTime = 0;
    } else {
      this.animationTime += deltaTime;
    }
    return events;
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


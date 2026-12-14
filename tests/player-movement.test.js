import assert from "node:assert/strict";
import test, { after } from "node:test";
import { Player } from "../src/Player.js";
import { PLAYER_MOVEMENT_CONFIG } from "../src/PlayerMovementConfig.js";
import { resolveDownAttackPogo } from "../src/engine/DamageHazards.js";

const previousWindow = globalThis.window;
globalThis.window = { addEventListener() {} };
after(() => {
  if (previousWindow === undefined) delete globalThis.window;
  else globalThis.window = previousWindow;
});

const STEP = 1 / PLAYER_MOVEMENT_CONFIG.tickRate;
const bounds = { left: -1000, right: 1000, top: -1000, bottom: 2000 };
const press = (key) => ({
  key,
  repeat: false,
  target: { closest: () => false },
  preventDefault() {},
});

function update(player, count = 1, collisionRects = []) {
  let events;
  for (let index = 0; index < count; index += 1) {
    events = player.updateStep(STEP, collisionRects, 1000, [], bounds);
  }
  return events;
}

test("ground movement accelerates and stops sharply", () => {
  const player = new Player(100, 100, 60, 100);
  player.characterId = "character-one";
  player.grounded = true;
  player.onKeyDown(press("arrowright"));
  player.onKeyDown(press("shift"));
  const floor = { x: -100, y: 200, width: 500, height: 100 };
  update(player, 5, [floor]);
  assert.equal(player.velocityX, PLAYER_MOVEMENT_CONFIG.runSpeed);

  player.onKeyUp(press("arrowright"));
  update(player, 4, [floor]);
  assert.equal(player.velocityX, 0);
});

test("jump release cuts height, with coyote time and buffering", () => {
  const tap = new Player(100, 100, 60, 100);
  tap.grounded = true;
  tap.onKeyDown(press(" "));
  update(tap);
  tap.onKeyUp(press(" "));

  const held = new Player(100, 100, 60, 100);
  held.grounded = true;
  held.onKeyDown(press(" "));
  update(held, 8);
  assert.ok(held.velocityY < tap.velocityY);

  const coyote = new Player(100, 100, 60, 100);
  coyote.grounded = true;
  update(coyote);
  coyote.onKeyDown(press("w"));
  assert.equal(update(coyote).jumped, true);

  const coyoteExpired = new Player(100, 100, 60, 100);
  coyoteExpired.grounded = true;
  update(coyoteExpired);
  update(coyoteExpired, Math.round(PLAYER_MOVEMENT_CONFIG.coyoteSeconds * PLAYER_MOVEMENT_CONFIG.tickRate));
  coyoteExpired.onKeyDown(press("w"));
  assert.equal(update(coyoteExpired).jumped, false);

  const buffered = new Player(100, 100, 60, 100);
  buffered.onKeyDown(press("w"));
  update(buffered, 5);
  buffered.onKeyUp(press("w"));
  buffered.grounded = true;
  assert.equal(update(buffered).jumped, true);
  assert.ok(
    Math.abs(buffered.velocityY) <
      PLAYER_MOVEMENT_CONFIG.jumpSpeed *
        PLAYER_MOVEMENT_CONFIG.jumpCutMultiplier,
  );
});

test("falling gravity is stronger than rising gravity", () => {
  const rising = new Player(100, 100, 60, 100);
  const falling = new Player(100, 100, 60, 100);
  rising.velocityY = -100;
  falling.velocityY = 100;
  update(rising);
  update(falling);
  assert.ok(
    falling.velocityY - 100 >
      rising.velocityY + 100,
  );
});

test("air dash is limited until landing and pogo restores air resources", () => {
  const player = new Player(100, -50, 60, 100);
  player.characterId = "character-one";
  player.grounded = false;
  player.onKeyDown(press("c"));
  update(player);
  assert.equal(player.airDashAvailable, false);
  assert.equal(player.dashTime > 0, true);

  player.dashTime = 0;
  player.dashCooldown = 0;
  player.dashQueued = true;
  update(player);
  assert.equal(player.airDashAvailable, false);

  player.y = 0;
  player.velocityX = 0;
  player.velocityY = 0;
  player.dashTime = 0;
  player.dashQueued = false;
  update(player, 1, [{ x: -100, y: 100, width: 500, height: 100 }]);
  assert.equal(player.grounded, true);
  assert.equal(player.airDashAvailable, true);

  player.animation = "downAttack";
  player.attackTime = 0.5;
  player.attackId = 1;
  player.airDashAvailable = false;
  player.doubleJumpAvailable = false;
  assert.equal(player.bounceFromDownAttackHit(), true);
  assert.ok(player.velocityY < 0);
  assert.equal(player.airDashAvailable, true);
  assert.equal(player.doubleJumpAvailable, true);
  assert.equal(player.bounceFromDownAttackHit(), false);
});

test("down attacks pogo from hazards and explicitly bounceable surfaces", () => {
  const hazardPlayer = new Player(100, 50, 60, 100);
  hazardPlayer.animation = "downAttack";
  hazardPlayer.animationTime = 0.1;
  hazardPlayer.attackTime = 0.5;
  hazardPlayer.attackId = 1;
  assert.equal(
    resolveDownAttackPogo(
      hazardPlayer,
      [{ x: 110, y: 155, width: 40, height: 10 }],
      [],
    ),
    true,
  );
  assert.ok(hazardPlayer.velocityY < 0);

  const surfacePlayer = new Player(100, 50, 60, 100);
  surfacePlayer.animation = "downAttack";
  surfacePlayer.animationTime = 0.1;
  surfacePlayer.attackTime = 0.5;
  surfacePlayer.attackId = 1;
  assert.equal(
    resolveDownAttackPogo(
      surfacePlayer,
      [],
      [
        {
          x: 100,
          y: 150,
          width: 60,
          height: 20,
          properties: { bounceable: true },
        },
      ],
    ),
    true,
  );
});

test("wall contact limits sliding speed and supports a wall jump", () => {
  const player = new Player(100, 100, 60, 100);
  player.grounded = false;
  player.velocityY = 80;
  player.onKeyDown(press("arrowright"));
  const wall = { x: 145, y: 80, width: 20, height: 200 };
  update(player, 1, [wall]);
  assert.equal(player.wallSliding, true);
  assert.ok(player.velocityY <= PLAYER_MOVEMENT_CONFIG.wallSlideSpeed);

  const actions = [];
  player.onAction = (action) => actions.push(action);
  player.onKeyDown(press("w"));
  update(player, 1, [wall]);
  assert.ok(player.velocityY < 0);
  assert.ok(player.velocityX < 0);
  assert.ok(actions.includes("wallJump"));
});

test("damage applies hit stop, directional knockback, and invulnerability", () => {
  const player = new Player(100, 100, 60, 100);
  const initialHealth = player.health;
  assert.equal(player.takeDamage(1), 1);
  assert.equal(player.hitStopTime, PLAYER_MOVEMENT_CONFIG.hitStopSeconds);
  assert.equal(player.takeDamage(1), 0);
  assert.equal(player.health, initialHealth - 1);

  player.hitStopTime = 0;
  player.updateDamageMotion(0.05, [], 1000, bounds);
  assert.ok(player.x < 100);
  assert.ok(player.invulnerabilityTime > 0);
});

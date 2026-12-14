import assert from "node:assert/strict";
import test, { after } from "node:test";
import { Player, PLAYER_CONTROL_BINDINGS } from "../src/Player.js";
import { PLAYER_MOVEMENT_CONFIG } from "../src/PlayerMovementConfig.js";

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

test("custom movement and jump bindings drive player actions", () => {
  const player = new Player(100, 100, 60, 100);
  player.characterId = "character-one";
  player.setControlBindings({
    ...PLAYER_CONTROL_BINDINGS,
    moveRight: ["l", "arrowright"],
    jump: ["k", " "],
    run: ["r"],
  });
  player.grounded = true;
  const floor = { x: -100, y: 200, width: 500, height: 100 };
  player.onKeyDown(press("l"));
  player.onKeyDown(press("r"));
  for (let index = 0; index < 5; index += 1) {
    player.updateStep(STEP, [floor], 1000, [], bounds);
  }
  assert.equal(player.velocityX, PLAYER_MOVEMENT_CONFIG.runSpeed);

  player.onKeyUp(press("l"));
  player.onKeyUp(press("r"));
  player.onKeyDown(press("k"));
  assert.equal(player.updateStep(STEP, [floor], 1000, [], bounds).jumped, true);
});

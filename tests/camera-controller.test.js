import assert from "node:assert/strict";
import test from "node:test";
import {
  CameraController,
  CAMERA_SETTINGS,
} from "../src/engine/CameraController.js";

test("camera holds vertically while the player rises and follows on descent", () => {
  const camera = new CameraController(CAMERA_SETTINGS);
  const player = {
    x: 200,
    y: 0,
    width: 50,
    height: 60,
    velocityY: -300,
    facing: 1,
    climbing: false,
    keys: new Set(),
    climbUpKeys: [],
    climbDownKeys: [],
  };
  const viewport = { width: 800, height: 600 };
  const bounds = { left: -1000, right: 3000, top: 0, bottom: 2000 };
  camera.setPosition(0, 0);

  camera.update(player, viewport, bounds, 0.1);
  assert.equal(camera.follow.y, 0);

  player.y = 700;
  player.velocityY = 300;
  camera.update(player, viewport, bounds, 0.1);
  assert.ok(camera.follow.y > 0);
});

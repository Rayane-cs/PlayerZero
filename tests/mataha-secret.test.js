import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { TiledMapLoader } from "../src/engine/TiledMapLoader.js";

test("Room 2 has no post-boss claimable secret target", async () => {
  const mapPath = "/assets/worlds/world-1/rooms/room-2.json";
  const mapData = readFileSync(
    new URL("../public/assets/worlds/world-1/rooms/room-2.json", import.meta.url),
    "utf8",
  );
  const originalWindow = globalThis.window;
  const originalFetch = globalThis.fetch;
  const originalImage = globalThis.Image;
  globalThis.window = { location: { href: "http://localhost:5173/" } };
  globalThis.fetch = async () => ({
    ok: true,
    text: async () => mapData,
  });
  globalThis.Image = class {
    set src(_) {
      queueMicrotask(() => this.onload?.());
    }
  };

  try {
    const map = await new TiledMapLoader().load(mapPath, { expectedRoomId: 2 });
    assert.deepEqual(map.questTargets, []);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalImage === undefined) delete globalThis.Image;
    else globalThis.Image = originalImage;
  }
});

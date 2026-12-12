import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { TiledMapLoader } from "../src/engine/TiledMapLoader.js";

test("Room 2 secret loads its reveal grid and collectible collision shape", async () => {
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
    const [target] = map.questTargets;
    const sourceTarget = JSON.parse(mapData).layers
      .find((layer) => layer.name === "QuestTargets")
      .objects.find((object) => object.properties.targetId === target.targetId);

    assert.equal(target.targetId, "mataha-hidden-pyramid");
    assert.deepEqual(
      [target.x, target.y, target.width, target.height],
      [sourceTarget.x, sourceTarget.y, sourceTarget.width, sourceTarget.height],
    );
    assert.equal(
      target.revealSpriteUrl,
      "http://localhost:5173/secrets/world1/mataha-secret-reveal.png",
    );
    assert.equal(target.spriteUrl, target.revealSpriteUrl);
    assert.equal(
      target.collectSpriteUrl,
      "http://localhost:5173/secrets/world1/mataha-secret-collected.png",
    );
    assert.deepEqual(
      [
        target.revealFrameColumns,
        target.revealFrameCount,
        target.revealFrameWidth,
        target.revealFrameHeight,
      ],
      [6, 24, 227, 192],
    );
    assert.deepEqual(
      [
        target.collectFrameColumns,
        target.collectFrameCount,
        target.collectFrameWidth,
        target.collectFrameHeight,
      ],
      [6, 24, 227, 192],
    );
    assert.equal(target.properties.requiresBossDefeated, true);
    assert.equal(target.properties.removeOnDiscovery, true);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalWindow === undefined) delete globalThis.window;
    else globalThis.window = originalWindow;
    if (originalImage === undefined) delete globalThis.Image;
    else globalThis.Image = originalImage;
  }
});

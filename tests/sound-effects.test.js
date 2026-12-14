import assert from "node:assert/strict";
import test from "node:test";
import { SoundEffects } from "../src/engine/SoundEffects.js";

test("menu sound effects skip loading gameplay audio assets", () => {
  const previousWindow = globalThis.window;
  const previousFetch = globalThis.fetch;
  let fetchCount = 0;
  globalThis.window = {
    AudioContext: class {
      state = "suspended";
    },
  };
  globalThis.fetch = () => {
    fetchCount += 1;
    return Promise.reject(new Error("Unexpected audio asset request"));
  };

  try {
    const soundEffects = new SoundEffects(() => {}, { loadAssets: false });
    assert.ok(soundEffects.context);
    assert.equal(fetchCount, 0);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
    globalThis.fetch = previousFetch;
  }
});

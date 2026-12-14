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

test("Mataha enemy attacks play distinct synthesized cues", () => {
  const previousWindow = globalThis.window;
  globalThis.window = {
    AudioContext: class {
      state = "running";
      currentTime = 1;
    },
  };

  try {
    const soundEffects = new SoundEffects(() => {}, { loadAssets: false });
    const playedNotes = [];
    soundEffects.playNote = (note) => playedNotes.push(note);
    const cues = ["Scorpion", "Scarab", "Jackal"].map((enemyType) => {
      const start = playedNotes.length;
      soundEffects.playEnemyAttack(enemyType);
      return playedNotes.slice(start);
    });

    assert.ok(cues.every((cue) => cue.length > 0));
    assert.notDeepEqual(cues[0], cues[1]);
    assert.notDeepEqual(cues[1], cues[2]);
    assert.notDeepEqual(cues[0], cues[2]);

    const previousNoteCount = playedNotes.length;
    soundEffects.playEnemyAttack("Guardian");
    assert.equal(playedNotes.length, previousNoteCount);
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

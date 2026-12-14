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

test("main soundtrack loops through the shared music system", () => {
  const previousWindow = globalThis.window;
  const sources = [];
  const context = {
    state: "running",
    currentTime: 1,
    destination: {},
    createBufferSource() {
      const source = {
        connect() {},
        start() {
          this.started = true;
        },
      };
      sources.push(source);
      return source;
    },
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
        },
        connect() {},
      };
    },
  };
  globalThis.window = { AudioContext: class { constructor() { return context; } } };

  try {
    const soundEffects = new SoundEffects(() => {}, { loadAssets: false });
    const menuBuffer = { duration: 224 };
    soundEffects.audioBuffers.set("mainTheme", menuBuffer);
    soundEffects.setBackgroundMusic("mainTheme");

    assert.equal(sources.length, 1);
    assert.equal(sources[0].buffer, menuBuffer);
    assert.equal(sources[0].loop, true);
    assert.equal(sources[0].started, true);
    assert.equal(soundEffects.backgroundMusicName, "mainTheme");
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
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

test("tutorial voice playback replaces, stops, and cancels pending lines", () => {
  const previousWindow = globalThis.window;
  const sources = [];
  const context = {
    state: "running",
    currentTime: 1,
    destination: {},
    createBufferSource() {
      const source = {
        connect() {},
        start() {
          this.started = true;
        },
        stop() {
          this.stopped = true;
        },
      };
      sources.push(source);
      return source;
    },
    createGain() {
      return {
        gain: { setValueAtTime() {} },
        connect() {},
      };
    },
  };
  globalThis.window = { AudioContext: class { constructor() { return context; } } };

  try {
    const soundEffects = new SoundEffects(() => {}, { loadAssets: false });
    soundEffects.audioBuffers.set("tutorialNiro01", { duration: 2 });
    soundEffects.audioBuffers.set("tutorialUnknown01", { duration: 2 });
    soundEffects.audioBuffers.set("matahaIntroNiro01", { duration: 2 });
    soundEffects.audioBuffers.set("matahaIntroUnknown01", { duration: 2 });
    soundEffects.audioBuffers.set("matahaIntroNiro02", { duration: 2 });

    soundEffects.playTutorialVoice("tutorialNiro01");
    soundEffects.playTutorialVoice("tutorialUnknown01");
    assert.equal(sources[0].started, true);
    assert.equal(sources[0].stopped, true);
    assert.equal(sources[1].started, true);

    sources[0].onended();
    assert.equal(soundEffects.tutorialVoiceSource, sources[1]);
    soundEffects.stopTutorialVoice();
    assert.equal(sources[1].stopped, true);

    soundEffects.playTutorialVoice("matahaIntroNiro01");
    soundEffects.playTutorialVoice("matahaIntroUnknown01");
    soundEffects.playTutorialVoice("matahaIntroNiro02");
    assert.equal(sources[2].stopped, true);
    assert.equal(sources[3].stopped, true);
    assert.equal(sources[4].started, true);
    soundEffects.stopTutorialVoice();
    assert.equal(sources[4].stopped, true);

    context.state = "suspended";
    soundEffects.playTutorialVoice("matahaIntroNiro01");
    soundEffects.playTutorialVoice("matahaIntroUnknown01");
    assert.deepEqual(
      soundEffects.pendingSounds.map(({ name }) => name),
      ["matahaIntroUnknown01"],
    );
    soundEffects.stopTutorialVoice();
    assert.equal(soundEffects.pendingSounds.length, 0);
    assert.throws(
      () => soundEffects.playTutorialVoice("characterJump"),
      RangeError,
    );
  } finally {
    if (previousWindow === undefined) delete globalThis.window;
    else globalThis.window = previousWindow;
  }
});

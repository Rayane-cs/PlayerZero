import assert from "node:assert/strict";
import test from "node:test";
import { matchesTutorialStep, TUTORIAL_STEPS } from "../ui/tutorial-guide.js";
import {
  MATAHA_INTRO_LINES,
  TUTORIAL_CUTSCENE_LINES,
  TutorialCutscene,
} from "../ui/tutorial-cutscene.js";

const keyEvent = (key, { shiftKey = false, repeat = false } = {}) => ({
  key,
  shiftKey,
  repeat,
});

test("tutorial guide presents all nine moves in the requested order", () => {
  assert.deepEqual(
    TUTORIAL_STEPS.map(({ title, key, shift }) => [title, key, shift]),
    [
      ["Move Right", "arrowright", false],
      ["Move Left", "arrowleft", false],
      ["Look Up", "arrowup", false],
      ["Look Down", "arrowdown", false],
      ["Attack", "x", false],
      ["Dash", "c", false],
      ["Run Right", "arrowright", true],
      ["Run Left", "arrowleft", true],
      ["Jump", "w", false],
    ],
  );
});

test("tutorial guide requires the displayed key and Shift chord without repeats", () => {
  const runRight = TUTORIAL_STEPS[6];

  assert.equal(matchesTutorialStep(keyEvent("ArrowRight"), runRight), false);
  assert.equal(
    matchesTutorialStep(keyEvent("ArrowRight", { shiftKey: true }), runRight),
    true,
  );
  assert.equal(
    matchesTutorialStep(
      keyEvent("ArrowRight", { shiftKey: true, repeat: true }),
      runRight,
    ),
    false,
  );
});

test("opening cutscene lines use the matching ElevenLabs recordings", () => {
  assert.deepEqual(
    TUTORIAL_CUTSCENE_LINES.map(({ voice }) => voice),
    [
      "tutorialNiro01",
      "tutorialUnknown01",
      "tutorialNiro02",
      "tutorialUnknown02",
    ],
  );
});

test("Mataha intro lines use the matching ElevenLabs recordings", () => {
  assert.deepEqual(
    MATAHA_INTRO_LINES.map(({ speaker, text, voice }) => [
      speaker,
      text,
      voice,
    ]),
    [
      [
        "Niro",
        "Mataha... an ancient world buried beneath the sand.",
        "matahaIntroNiro01",
      ],
      ["???", "Seven worlds. Seven secrets. Find the way home.", "matahaIntroUnknown01"],
      ["Niro", "Then I'll uncover every secret.", "matahaIntroNiro02"],
    ],
  );
});

test("room spotlight fades out after five seconds", () => {
  const classes = new Set();
  const cutscene = Object.create(TutorialCutscene.prototype);
  cutscene.active = false;
  cutscene.escorting = false;
  cutscene.dialogue = { hidden: false };
  cutscene.overlay = {
    hidden: true,
    classList: {
      add: (...names) => names.forEach((name) => classes.add(name)),
      remove: (...names) => names.forEach((name) => classes.delete(name)),
    },
    setAttribute() {},
    removeAttribute() {},
  };
  cutscene.updateLightPosition = () => {};
  cutscene.setAmbientSpotlight(true);

  cutscene.update(4.99);
  assert.equal(classes.has("is-fading"), false);
  assert.equal(cutscene.overlay.hidden, false);

  cutscene.update(0.01);
  assert.equal(classes.has("is-fading"), true);
  assert.equal(cutscene.overlay.hidden, false);

  cutscene.update(1);
  assert.equal(cutscene.ambientSpotlight, false);
  assert.equal(cutscene.overlay.hidden, true);
});

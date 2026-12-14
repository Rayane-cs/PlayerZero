---
name: game-cutscenes
description: Build typing / typewriter text animation, dialogue boxes and scripted cutscenes (intros, boss intros, story scenes, endings) for 2D web games, especially Phaser 3 and 4. Use this whenever the user mentions typing animation, typewriter effect, text reveal, animated text, dialogue box, narration, subtitles, cutscene, cinematic, boss intro, letterbox bars, skippable story scene, or wants text that appears character by character, even if they never say "skill" or name the engine.
---

# Game cutscenes and typing text

Adds three pieces to a 2D web game: a typing animation (the core), a dialogue box built on it, and a
cutscene runner that sequences dialogue, camera, tweens, animations and sound from plain data.
Templates live in `assets/` and are engine-light: plain ES modules that only use the Phaser scene you
pass in. Treat them as a starting point to adapt, not as files to paste blindly.

## Step 0: Discover the project before writing anything
Do not assume. Find out:
- Engine and exact version (`package.json`, imports). Templates target Phaser 3.60+ and 4. If the engine is different, keep the same design and port the calls.
- Language (JS or TS), module style, source folder layout, naming conventions, existing scene classes.
- Game resolution and scale mode (templates read `scene.scale.width/height`).
- How fonts are loaded, which fonts the game already uses, and whether the text style is pixel-art (crisp) or smooth.
- How input is handled (keyboard keys, gamepad, touch), so the advance/skip controls match.
- What audio exists (a short blip sound for typing, if any) and how sounds are loaded.
- How player and enemy update loops work, because they must pause during a cutscene.
- Whether a scene transition or fade convention already exists, and reuse it.
Only ask the user for what the code cannot answer.

## Step 1: Add the building blocks
Copy from `assets/` into the project's source tree, following its structure and style (convert to TS if the project uses TS):
- `TypewriterText.js`: the typing animation. Start here, it is useful on its own.
- `DialogueBox.js`: panel, speaker name, typed text, blinking next-arrow, advance input.
- `CutscenePlayer.js`: runs a list of steps (dialogue, title, wait, fade, camera, tween, anim, sound, call, parallel), letterbox bars, hold-to-skip.
- `example-cutscene.js`: a worked boss-intro showing the step format. Adapt it to a real scene, then remove what is unused.

## The typing animation: rules that matter (and why)
- **Wrap before you reveal.** Insert the line breaks into the full string first (the template does this by measuring), then reveal characters. If you type into a text object that word-wraps itself, whole words jump to the next line mid-typing, which looks broken.
- **Drive it from delta time**, not from frame counts or one `setInterval` per character. Typing speed then stays identical at 60 and 144 Hz and survives lag spikes and tab switches.
- **Punctuation pauses make it feel written, not printed.** Short pause after `,` and longer after `. ! ?`, applied only at the end of a phrase. Inline `{pause:ms}` and `{speed:x}` codes give per-line drama.
- **Two-press input.** First press completes the line instantly, second press advances. Ignore key repeat and ignore input for ~150 ms after a line appears.
- **Typing sound**: play a very short blip every 2nd or 3rd visible character with small random pitch variation. Never every character, it turns into noise.
- **Never reveal whitespace slowly**, it makes the rhythm uneven.
- Clean up on scene shutdown and restart (the templates listen for `shutdown`). Leaked update listeners are the most common bug here.

## Cutscene rules (and why)
- **Data, not code.** Describe a cutscene as an array of steps so adding a scene means adding data. `parallel` runs steps together; `wait: false` fires and continues.
- **Always skippable.** Hold-to-skip (default: hold ESC 0.7 s) avoids accidental skips. Mark any step that sets game state (boss awake, flag set, camera follow restored) as `essential: true` so it still runs instantly after a skip. Without this, skipping leaves the game in a half-initialised state.
- **Lock gameplay during the cutscene.** The player sets `registry 'cutsceneActive'`; make the player's and enemies' update code return early when it is true, and release input when it ends.
- **Camera effects with 0 ms may never fire their complete event**, so the player treats 0 ms as "apply now, don't wait". Keep that behavior if you modify it.
- Letterbox bars slide in and out automatically. The dialogue box moves above them.

## Defaults to tune
| Value | Default | Notes |
|---|---|---|
| Typing speed | 40 chars/s | 25 for ominous boss lines, 60 for quick banter |
| Pause after `, ; :` | 140-160 ms | |
| Pause after `. ! ? …` | 280-320 ms | `{pause:600}` for dramatic beats |
| Blip frequency | every 2nd char | pitch jitter about ±80 cents |
| Input guard after a line appears | 150 ms | |
| Hold to skip | 700 ms | |
| Letterbox height | 12% of screen | |

## Integration checklist
1. Fonts: wait until the font is loaded (`document.fonts.load('22px YourFont')` or the loader plugin) before creating text. Measuring with a fallback font makes wrapping wrong.
2. Pixel-art games: use a crisp bitmap-style font size that is an integer multiple of its design size, and keep the camera `roundPixels` setting consistent.
3. Audio: browsers block sound until the first user gesture. A blip that is silent on the very first line is expected.
4. Add the `cutsceneActive` guard to the player and any boss/enemy update.
5. Decide where cutscenes start (scene `create`, a trigger zone, after a boss dies) and what happens at the end: `await cs.play(steps)` returns `{ skipped }`.

## Verify before reporting done
Run the game the way its scripts define and check, one by one: the text types smoothly with pauses; first press completes a line and second advances; holding the advance key does not skip lines; skip works mid-line and mid-camera-move and leaves the game in a valid state; restarting the scene during a cutscene throws no errors; typing speed looks the same at different frame rates; wrapping never shifts words while typing.

## Going further
For colored/shaking/waving words, true per-line centering, Arabic/Hebrew (right-to-left) text and localization, read `references/effects-and-i18n.md`.

## Final report
List the files added or changed, the step types available, where the tunable values live, how to write a new cutscene, and any assumption made about the engine version.

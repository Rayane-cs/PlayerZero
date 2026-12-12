# Boss 04 — Advancing Double-Slash Lunge (`attack2`)

| Property | Value |
|---|---|
| **Boss / State** | World 01 Guardian (`attack2` — `prep: 0.7s / active: 0.5s / recovery: 0.85s`, advancing charge, hitbox `190 × 116`) |
| **Frames / Layout** | `13` frames (`13 columns × 1 row` horizontal strip) |
| **Playback** | `12 fps`, Loop: `No` *(opens every boss fight as first attack in `ROOM3_BOSS_ATTACK_ORDER = [2, 1, 3]`)* |
| **Primary Reference** | [character_sheet.jpg](../../../../src/scenes/worlds/world-1/boss/character_sheet.jpg) |

## Motion & VFX Direction
- Furious two-beat armored charge combo:
  - **Hit 1 (`Frames 01–06`):** Drops low cocking axe back -> lunges forward unleashing an **ascending diagonal underhand cleave (`low-to-high turquoise crescent arc`)**!
  - **Hit 2 (`Frames 07–10`):** Spins momentum smoothly back overhead (`Frames 07–08` charged axe halo) -> slams **heavy full-extend forward horizontal slash (`Frames 09–10`, blazing wide cyan-white energy ribbon & sharp sparks)**!
  - **Recovery (`Frames 11–13`):** Heavy armor catches balance (`exposed window`) and resets cleanly to guard.

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `src/scenes/worlds/world-1/boss/character_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Towering ancient pyramid sandstone-bronze sentinel colossus (World 01 Guardian from attached character_sheet.jpg): carved geometric meander crest helmet with glowing turquoise forehead diamond gem and slit eyes (#69F4ED), segmented sandstone-bronze chest armor (#B89868/#7D6242/#3F392F) housing an octagonal glowing turquoise chest crystal core with luminous armor cracks (#36C5C0), carved maze shoulder pauldrons, heavy gauntlets, tattered stone-beige war skirt over bronze leg greaves, and massive two-handed sandstone-bronze battleaxe/halberd with rune-inscribed curved blade and glowing crystal socket
ANIMATION: advancing double-slash halberd combo (low upward sweep -> heavy horizontal cross-cleave), 13 frames, played left to right (top to bottom if multi-row):
  1–3 Low Wind-Up: crouches leaning slightly ahead coiling halberd low behind rear leg with subtle cyan blade gleam.
  4–6 Strike 1 (Low Upward Sweep): drives forward sweeping halberd up-right ahead of shins framed by a crisp bottom-curved luminous turquoise-ivory slash arc strictly inside cell bounds.
  7–8 Combo Wind-Over: smoothly carries axe high overhead behind shoulder ready to smash.
  9–10 Strike 2 (Full Forward Cross-Cleave): heavy lunging horizontal slam straight ahead crowned by a crisp bright turquoise & white crescent slash wave neatly inside middle 70% padding.
  11–13 Guard Reset: slash trails dissolve -> heavy grounded recovery back into diagonal guard.

LAYOUT (strict):
- Canvas 4992x384 px, divided into an exact grid of 13 columns x 1 rows.
- Every cell is exactly 384x384 px, with identical size and equal spacing.
- One frame per cell, ordered left to right, then top to bottom.
- Do not draw grid lines, borders, frame numbers, labels, or any text.

SPACING RULES (most important):
- Each frame must sit fully inside its own cell. Nothing may touch, cross, or overlap a cell edge.
- Leave at least 15% empty padding on all four sides of every cell.
- The character, including weapon, cape, hair, scarf, and effects, must fit inside the middle 70% of the cell at its widest pose.
- If a pose extends too far (a sword swing, a stretched leg, a trailing scarf, a slash arc), shrink the whole pose to fit. Never let it spill into the next cell.
- Keep the empty gap between neighboring frames equal everywhere.

ALIGNMENT RULES:
- Use the same pivot in every frame. The feet baseline sits at the same Y position (80% down the cell), and the body center sits at the same X position (cell center).
- Keep the same character scale in every frame, with no zooming or perspective changes.
- Only the pose changes between frames, never the position of the character in the cell.
- Use a strict side view, facing right, in every frame (if a reference shows left or 3/4 facing, match side-profile facing right consistently).

BACKGROUND:
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, blurry gray smog box, glowing aura spilling across adjacent slots.
```

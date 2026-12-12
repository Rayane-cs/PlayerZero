# Boss 01 — Sentinel Idle (`idle`)

| Property | Value |
|---|---|
| **Boss / State** | World 01 Guardian (`idle` — `ROOM3_BOSS_FRAME_COUNTS.idle`) |
| **Frames / Layout** | `8` frames (`8 columns × 1 row` horizontal strip) |
| **Playback** | `8 fps`, Loop: `Yes` |
| **Primary Reference** | [character_sheet.jpg](../../../../src/scenes/worlds/world-1/boss/character_sheet.jpg) |

## Motion & VFX Direction
- Immovable towering monolith stance facing right (side-three-quarter), right/back arm poised ready and left/front gauntleted fist gripping the tall sandstone halberd vertically grounded beside his boot.
- Heavy armored chest heaves slowly upward (`Frames 02–04`) as the **octagonal turquoise chest crystal pulses softly brighter**, emitting faint cyan energy motes across armor seams (`Frames 03–05`), before settling steadily back (`Frames 06–08`).

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `src/scenes/worlds/world-1/boss/character_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Towering ancient pyramid sandstone-bronze sentinel colossus (World 01 Guardian from attached character_sheet.jpg): carved geometric meander crest helmet with glowing turquoise forehead diamond gem and slit eyes (#69F4ED), segmented sandstone-bronze chest armor (#B89868/#7D6242/#3F392F) housing an octagonal glowing turquoise chest crystal core with luminous armor cracks (#36C5C0), carved maze shoulder pauldrons, heavy gauntlets, tattered stone-beige war skirt over bronze leg greaves, and massive two-handed sandstone-bronze battleaxe/halberd with rune-inscribed curved blade and glowing crystal socket
ANIMATION: sentinel idle breathing and subtle turquoise chest-core pulse loop, 8 frames, played left to right (top to bottom if multi-row):
  1–4 Power Rise: immovable upright sentinel stance holding vertical halberd grounded beside front boot -> subtle ~2 px heavy shoulder chest heave -> turquoise chest core, eye slits, and axe runes glow softly brighter shedding tiny cyan sparks contained tightly near chest.
  5–8 Calm Settle: chest lowers steadily back to baseline -> glow eases smoothly -> Frame 8 matches Frame 1 cleanly.

LAYOUT (strict):
- Canvas 2560x384 px, divided into an exact grid of 8 columns x 1 rows.
- Every cell is exactly 320x384 px, with identical size and equal spacing.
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

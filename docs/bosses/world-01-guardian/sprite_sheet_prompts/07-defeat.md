# Boss 07 — Guardian Collapse & Extinguish (`defeat`)

| Property | Value |
|---|---|
| **Boss / State** | World 01 Guardian (`defeat` — `DEFEAT_DURATION = 12/10s`, triggered at `health = 0`) |
| **Frames / Layout** | `12` frames (`12 columns × 1 row` horizontal strip) |
| **Playback** | `10 fps`, Loop: `No` *(stays collapsed prostrate on final frame)* |
| **Primary Reference** | [character_sheet.jpg](../../../../src/scenes/worlds/world-1/boss/character_sheet.jpg) |

## Motion & VFX Direction
- Tragic ancient construct power-down: **core crystal surges wildly sparking cyan wisps (`Frames 01–03`)** → legs buckle dropping heavily onto both armored knees while axe head plunges onto stone floor (`Frames 04–08`) → **glowing turquoise chest core, eye slits, and halberd runes flicker and extinguish completely as ascending mana soul wisps & gentle stone dust chips puff around fallen armor (`Frames 09–12`)**!

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `src/scenes/worlds/world-1/boss/character_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Towering ancient pyramid sandstone-bronze sentinel colossus (World 01 Guardian from attached character_sheet.jpg): carved geometric meander crest helmet with glowing turquoise forehead diamond gem and slit eyes (#69F4ED), segmented sandstone-bronze chest armor (#B89868/#7D6242/#3F392F) housing an octagonal glowing turquoise chest crystal core with luminous armor cracks (#36C5C0), carved maze shoulder pauldrons, heavy gauntlets, tattered stone-beige war skirt over bronze leg greaves, and massive two-handed sandstone-bronze battleaxe/halberd with rune-inscribed curved blade and glowing crystal socket
ANIMATION: core overload kneeling collapse and lifeless prostrate extinguish, 12 frames, played left to right (top to bottom if multi-row):
  1–3 Core Overload: clutches staggered chest wildly as bright turquoise electric sparks snap off core cracks; weapon lowers.
  4–6 Kneeling Crash: drops heavily onto both knees leaning forward onto grounded axe blade as cyan mana wisps rise lightly off shoulders.
  7–9 Mana Drain: slumps low forward beside axe shaft as core & glowing helmet eyes flicker pale cyan and dim.
  10–12 Extinguished Husk: crashes prostrate horizontally along floor baseline beside grounded halberd — glowing crystal, eyes, and axe runes completely dark, tiny sandstone dust puff curling neatly inside cell bounds.

LAYOUT (strict):
- Canvas 4608x384 px, divided into an exact grid of 12 columns x 1 rows.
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
- Use the same pivot in every frame. Use the same floor baseline (80% down the cell) and center X across every pose (shrink wide lying horizontal poses on Frames 10–12 so helm and boots fit inside the middle 70% width cleanly!).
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

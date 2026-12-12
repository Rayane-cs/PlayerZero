# Boss 05 — Mana Field Ground Slam (`attack3`)

| Property | Value |
|---|---|
| **Boss / State** | World 01 Guardian (`attack3` — `prep: 0.9s / active: 0.6s / recovery: 1.0s`, `440 × 88` AoE floor field dealing `2` damage) |
| **Frames / Layout** | `16` frames (`16 columns × 1 row` horizontal strip) |
| **Playback** | `12 fps`, Loop: `No` *(signature AoE ultimate attack!)* |
| **Primary Reference** | [character_sheet.jpg](../../../../src/scenes/worlds/world-1/boss/character_sheet.jpg) |

## Motion & VFX Direction
- **Skyward Charge (`Frames 01–07`):** Drops two-handed axe grip, surges **radiant turquoise lightning & crystal aura upward off chest core**, hoisting the heavy glowing halberd straight overhead skyward (`Frames 05–07` blinding cyan energy halo around chest & blade)!
- **Ground Smash & Mana Eruption (`Frames 08–14`):** Crushes battleaxe head straight down into stone (`Frame 08–09` turquoise shockwave ring smashing outward across floor!) → crouches bracing fists/core while **concentric turquoise-white ancient glyph floor circles, surging shock rings, crystal sparks, and ascending mana pillar wisps** erupt around boots (`Frames 10–14`)!
- **Recovery (`Frames 15–16`):** Rises cleanly back into diagonal combat stance as glowing ground field fades.

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `src/scenes/worlds/world-1/boss/character_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Towering ancient pyramid sandstone-bronze sentinel colossus (World 01 Guardian from attached character_sheet.jpg): carved geometric meander crest helmet with glowing turquoise forehead diamond gem and slit eyes (#69F4ED), segmented sandstone-bronze chest armor (#B89868/#7D6242/#3F392F) housing an octagonal glowing turquoise chest crystal core with luminous armor cracks (#36C5C0), carved maze shoulder pauldrons, heavy gauntlets, tattered stone-beige war skirt over bronze leg greaves, and massive two-handed sandstone-bronze battleaxe/halberd with rune-inscribed curved blade and glowing crystal socket
ANIMATION: skyward mana charge into crushing ground-slam rune eruption, 16 frames, played left to right (top to bottom if multi-row):
  1–4 Power Gather: grips halberd two-handed angling upward as bright turquoise crystal sparks swell around chest core and helm eyes.
  5–7 Skyward Hoist: raises massive halberd high overhead (shrunk fractionally if needed so spear tip keeps 15% top margin!) surrounded by crisp pale-turquoise crystal aura arcs.
  8–9 Ground Smash: slams halberd blade straight down onto stone baseline beside boots unleashing a sharp vertical turquoise-white strike shockwave.
  10–13 Mana Field Eruption: crouched forcefully bracing core as glowing concentric carved turquoise floor rune circles, crystal shockwaves, rising mana sparks & sandstone dust flare symmetrically within cell padding.
  14–16 Field Subside: floor glyph aura fades cleanly into sparks -> retrieves halberd smoothly into upright guard.

LAYOUT (strict):
- Canvas 6144x384 px, divided into an exact grid of 16 columns x 1 rows.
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

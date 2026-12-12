# Boss 03 — Heavy Horizontal Halberd Cleave (`attack1`)

| Property | Value |
|---|---|
| **Boss / State** | World 01 Guardian (`attack1` — `prep: 0.6s / active: 0.32s / recovery: 0.8s`, hitbox `155 × 116`) |
| **Frames / Layout** | `8` frames (`8 columns × 1 row` horizontal strip) |
| **Playback** | `12 fps`, Loop: `No` *(vulnerable during recovery phase!)* |
| **Primary Reference** | [character_sheet.jpg](../../../../src/scenes/worlds/world-1/boss/character_sheet.jpg) |

## Motion & VFX Direction
- **Prep (`Frames 01–04`):** Coils massive shoulders back and lifts rune-glowing battleaxe high behind/over helmet (clear visual telegraph before swing!).
- **Active Strike (`Frames 05–06`):** Drives front boot forward into heavy cleave, whipping battleaxe horizontally across waist/chest height framed by a **razor-sharp wide luminous turquoise-ivory horizontal SLASH ARC (`#69F4ED` / `#FFF8E7`)**!
- **Recovery (`Frames 07–08`):** Heavy axe follow-through pauses low/forward exposed before pulling steadily back into diagonal combat guard.

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `src/scenes/worlds/world-1/boss/character_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Towering ancient pyramid sandstone-bronze sentinel colossus (World 01 Guardian from attached character_sheet.jpg): carved geometric meander crest helmet with glowing turquoise forehead diamond gem and slit eyes (#69F4ED), segmented sandstone-bronze chest armor (#B89868/#7D6242/#3F392F) housing an octagonal glowing turquoise chest crystal core with luminous armor cracks (#36C5C0), carved maze shoulder pauldrons, heavy gauntlets, tattered stone-beige war skirt over bronze leg greaves, and massive two-handed sandstone-bronze battleaxe/halberd with rune-inscribed curved blade and glowing crystal socket
ANIMATION: heavy horizontal halberd cleave strike (telegraph -> slash -> recovery), 8 frames, played left to right (top to bottom if multi-row):
  1–2 Telegraph Coil: braces weight slightly back rotating massive shoulders to pull halberd back.
  3–4 High Prep: arms raise axe diagonally high behind helmet (blade runes glowing cyan) within middle 70% cell padding.
  5 ACTIVE CLEAVE: heavy forward lunge driving massive halberd horizontally ahead at chest level with a crisp sweeping luminous turquoise & ivory crescent slash arc (#69F4ED/#FFF8E7) tucked strictly inside cell padding.
  6 Follow-Through: blade carried cleanly forward as tapering cyan ribbon dissipates inside cell margin.
  7–8 Recovery Reset: vulnerable pause lowering axe slightly -> pulls cleanly back to diagonal two-handed battle guard.

LAYOUT (strict):
- Canvas 3072x384 px, divided into an exact grid of 8 columns x 1 rows.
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

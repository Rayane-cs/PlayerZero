# 18 — Healing / Focus Channel (`heal`)

| Property | Value |
|---|---|
| **Character** | Character 03 — Chaima Meddah |
| **Status** | Ready to generate |
| **Frames / Grid** | `16` frames (`4 × 4` grid), uniform `256 × 256 px` packed target |
| **Playback** | `16` fps, Loop: `No` |
| **Reference** | [character_03_chaima_sheet.jpg](../../../../assets/character_03/reference/character_03_chaima_sheet.jpg) |

---

## Motion Arc & Character-Specific Notes
- Breathtaking *Hollow Knight Focus × System Magic* restoration sequence (`16` frames): braced calm stance closing eyes -> **glowing pale-gold crescent moon & turquoise Informatics circuit rune ring under boots, twin cyan-and-starlight helices, and bright star-sparkle explosion petals** -> heroic radiant heartburst climax floating hair & outfit weightlessly (`Frame 8`) -> serene swirling petal/spark absorption (`Frames 9–16`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_03/reference/character_03_chaima_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Chaima Meddah (Character 03 from full-body views of attached sheet): ~4.2 head heights tall, lush voluminous wavy dark espresso-brown hair (#2E221E/#4A3731) tied half-up in back with a dark brown ribbon bow and pale-gold 5-point star hairclips in front bangs, expressive dark brown eyes, warm skin tone, gold crescent-moon necklace over fitted black high-neck cropped top, oversized off-shoulder bone-beige & dark brown utility cropped jacket with cuffed pocket sleeves, baggy black cargo pants (#232022) with silver-buckled belt, silver hip chain + cute cream cat charm, hanging vertical cargo straps, chunky laced dark combat boots, and matching dark backpack with cream cat charm; BOTH hands empty
ANIMATION: mystical Focus healing ritual (floor rune gather -> twin energy helices -> radiant heartburst -> clean settle), 16 frames, played left to right (top to bottom if multi-row):
- Row 1 (1–4 Focus Gather): 1 calm braced stance closing eyes as glowing pale-gold crescent moon & turquoise Informatics circuit floor rune ring, twin turquoise-and-starlight helices, radiant crystal burst ring, and twinkling 4-point star sparkles ignites flat beneath boots -> 2 hands cup at chest -> 3–4 twin turquoise & gold spirals climb up legs around glowing white heart orb as voluminous dark espresso hair waves, back ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and cargo pant straps lift gently.
- Row 2 (5–8 Critical Burst Climax): 5–6 concentric halos spin tightly behind torso above chest orb -> 7 eyes glow pale-turquoise throwing arms cleanly open -> 8 PEAK BURST: double radial turquoise-ivory shockwave ring, crisp rising vertical soul pillar ribbons, and 4-point star sparkles (scale whole hero + rings/pillar neatly into middle 70% of cell so ZERO aura touches cell borders!).
- Row 3 (9–12 Cascade Absorption): soaring double-helix ribbons & glowing gold petals swirl softly -> relax happily into peaceful absorption as rings fade into ascending motes.
- Row 4 (13–16 Shimmer Cool-Down): 13–15 delicate rising turquoise-gold star motes fade clear -> 16 crisp VFX-free resting pose.

LAYOUT (strict):
- Canvas 1024x1024 px, divided into an exact grid of 4 columns x 4 rows.
- Every cell is exactly 256x256 px, with identical size and equal spacing.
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE all text labels, expression head boxes, and loose accessory drawings on the attached reference sheet.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.
- Keep character face/eyes completely clear inside open crisp vector-style VFX rings — never cover body with milky white fog blobs.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, bio text blocks, expression head insets, loose accessory diagrams.
```

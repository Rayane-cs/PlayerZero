# 18 — Healing / Focus Channel (`heal`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `16` frames (`4 × 4` grid), uniform `256 × 256 px` packed target |
| **Playback** | `16` fps, Loop: `No` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Breathtaking *Hollow Knight Focus × System Magic* restoration sequence (`16` frames): braced calm stance closing eyes -> **warm Sandstone-Gold (#E8B954) & Radiant Turquoise (#36C5C0) desert-rune focus circle, twin gold-turquoise soul helices, and golden-ivory lotus star sparkles** -> heroic radiant heartburst climax floating hair & outfit weightlessly (`Frame 8`) -> serene swirling petal/spark absorption (`Frames 9–16`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: mystical Focus healing ritual (floor rune gather -> twin energy helices -> radiant heartburst -> clean settle), 16 frames, played left to right (top to bottom if multi-row):
- Row 1 (1–4 Focus Gather): 1 calm braced stance closing eyes as warm Sandstone-Gold (#E8B954) & Radiant Turquoise (#36C5C0) floor rune disc, twin swirling gold-turquoise energy helices, crystal burst ring, and luminous star sparkles ignites flat beneath boots -> 2 hands cup at chest -> 3–4 twin turquoise & gold spirals climb up legs around glowing white heart orb as long golden-blonde wavy hair, neck cowl, and split brown leather tassets lift gently.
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE the grey-white checkerboard squares and vest diagrams in the attached JPG reference.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.
- Keep character face/eyes completely clear inside open crisp vector-style VFX rings — never cover body with milky white fog blobs.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, checkerboard squares, inset vest diagrams.
```

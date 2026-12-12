# 17 — Victory Celebration (`victory`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `14` frames (`7 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `12` fps, Loop: `No` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Triumphant stage-clear flourish: alert rest (`Frame 1`) -> celebratory spin/arm sweep trailing a **graceful ivory-gold arc ribbon** (`Frames 2–5`) -> **heroic raised-fist / triumph skyward salute with proud beaming smile, billowing long golden-blonde hair waves, dark brown neck cowl folds, and asymmetrical split leather coat tail/tassets, 4-point star sparkle gleam & celebratory wind ribbon** (`Frames 6–9`) -> calm confident settle (`Frames 10–14`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: triumphant victory flourish skyward salute with crisp sparkle gleam and celebration ribbon, 14 frames, played left to right (top to bottom if multi-row):
  1–2 Flourish Prep: upright stance -> subtle ~3 px knee spring dip.
  3–5 Rising Salute: proud open torso lifting right arm upward trailing crisp ivory-gold flourish arc.
  6–9 Peak Heroic Salute: raises triumphant right fist skyward with bright warm smile, billowing blonde hair waves, curved ivory-gold ribbon arc, and crisp 4-point sparkle inside top margin (with lively waves rippling cleanly down long golden-blonde wavy hair, neck cowl, and split brown leather tassets, leaving full 15% top cell padding above tip/hand!).
  10–14 Warm Return: smoothly lowers arm back into confident standing rest stance.

LAYOUT (strict):
- Canvas 1792x512 px, divided into an exact grid of 7 columns x 2 rows.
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, noisy confetti clutter, blurry lens flare, checkerboard squares, inset vest diagrams.
```

> **Optional Weapon Swap:** Replace combat hand-strike clause with `"ARMED OPTION (DESERT DAGGERS): Grips curved bronze-hilted desert daggers cleanly in fingerless-gloved hands with steel blades matching the golden-ivory slash crescents."`

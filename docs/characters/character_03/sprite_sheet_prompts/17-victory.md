# 17 — Victory Celebration (`victory`)

| Property | Value |
|---|---|
| **Character** | Character 03 — Chaima Meddah |
| **Status** | Ready to generate |
| **Frames / Grid** | `14` frames (`7 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `12` fps, Loop: `No` |
| **Reference** | [character_03_chaima_sheet.jpg](../../../../assets/character_03/reference/character_03_chaima_sheet.jpg) |

---

## Motion Arc & Character-Specific Notes
- Triumphant stage-clear flourish: alert rest (`Frame 1`) -> celebratory spin/arm sweep trailing a **graceful ivory-gold arc ribbon** (`Frames 2–5`) -> **heroic raised-fist / triumph skyward salute with proud beaming smile, billowing long espresso-brown hair waves, dark back hair ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and dangling cargo pant straps, 4-point star sparkle gleam & celebratory wind ribbon** (`Frames 6–9`) -> calm confident settle (`Frames 10–14`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_03/reference/character_03_chaima_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Chaima Meddah (Character 03 from full-body views of attached sheet): ~4.2 head heights tall, lush voluminous wavy dark espresso-brown hair (#2E221E/#4A3731) tied half-up in back with a dark brown ribbon bow and pale-gold 5-point star hairclips in front bangs, expressive dark brown eyes, warm skin tone, gold crescent-moon necklace over fitted black high-neck cropped top, oversized off-shoulder bone-beige & dark brown utility cropped jacket with cuffed pocket sleeves, baggy black cargo pants (#232022) with silver-buckled belt, silver hip chain + cute cream cat charm, hanging vertical cargo straps, chunky laced dark combat boots, and matching dark backpack with cream cat charm; BOTH hands empty
ANIMATION: triumphant victory flourish skyward salute with crisp sparkle gleam and celebration ribbon, 14 frames, played left to right (top to bottom if multi-row):
  1–2 Flourish Prep: upright stance -> subtle ~3 px knee spring dip.
  3–5 Rising Salute: proud open torso lifting right arm upward trailing crisp ivory-gold flourish arc.
  6–9 Peak Heroic Salute: pumps triumphant hand skyward with warm beaming smile, bouncing wavy espresso curls, delicate gold/turquoise crescent-star sparks, and breeze ribbon inside top margin (with lively waves rippling cleanly down voluminous dark espresso hair waves, back ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and cargo pant straps, leaving full 15% top cell padding above tip/hand!).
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE all text labels, expression head boxes, and loose accessory drawings on the attached reference sheet.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, noisy confetti clutter, blurry lens flare, bio text blocks, expression head insets, loose accessory diagrams.
```

> **Optional Weapon Swap:** Replace hand-strike clause with `"ARMED/TECH OPTION: Grips an arcane glowing crescent-blade or data-stylus weapon channeling crisp moonlit turquoise-gold slash arcs cleanly from right hand."`

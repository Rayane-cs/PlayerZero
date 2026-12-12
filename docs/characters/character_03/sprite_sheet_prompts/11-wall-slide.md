# 11 — Wall Slide (`wall-slide`)

| Property | Value |
|---|---|
| **Character** | Character 03 — Chaima Meddah |
| **Status** | Ready to generate |
| **Frames / Grid** | `8` frames (`4 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `12` fps, Loop: `Yes` |
| **Reference** | [character_03_chaima_sheet.jpg](../../../../assets/character_03/reference/character_03_chaima_sheet.jpg) |

---

## Motion Arc & Character-Specific Notes
- Vertical wall brace sliding steadily downward: **invisible vertical wall sits cleanly along the LEFT side** (`left palm pressed near shoulder & bent boot sole flat on left edge`), body leaning outward-right ready to wall-jump right, voluminous espresso hair waves, jacket hem, dangling cargo straps, and swinging silver hip chain flaring upward streaming ~55° up-right beside crisp **upward wall-scrape friction dust & tiny amber-white sparks**.

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_03/reference/character_03_chaima_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Chaima Meddah (Character 03 from full-body views of attached sheet): ~4.2 head heights tall, lush voluminous wavy dark espresso-brown hair (#2E221E/#4A3731) tied half-up in back with a dark brown ribbon bow and pale-gold 5-point star hairclips in front bangs, expressive dark brown eyes, warm skin tone, gold crescent-moon necklace over fitted black high-neck cropped top, oversized off-shoulder bone-beige & dark brown utility cropped jacket with cuffed pocket sleeves, baggy black cargo pants (#232022) with silver-buckled belt, silver hip chain + cute cream cat charm, hanging vertical cargo straps, chunky laced dark combat boots, and matching dark backpack with cream cat charm; BOTH hands empty
ANIMATION: continuous friction wall-slide brace on invisible left wall with rising scrape dust and sparks, 8 frames, played left to right (top to bottom if multi-row):
  1–4 Wall Friction Drag: every frame braces left fingerless palm near shoulder height and bent boot sole flat along one shared vertical line near the inner LEFT boundary (NO stone wall drawn!), torso angled outward-right with crisp rising sandstone scrape dust wisps & 1–2 tiny amber sparks beside contact glove and boot, while rushing wind lifts voluminous dark espresso hair waves, back ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and cargo pant straps upward-right inside top padding.
  5–8 Sustained Flutter Loop: steady upright tension with subtle 1–2 px wind ripple along hair/outfit and upward friction dust returning cleanly Frame 8 -> Frame 1.

LAYOUT (strict):
- Canvas 1024x512 px, divided into an exact grid of 4 columns x 2 rows.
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
- Use the same pivot in every frame. Keep the bracing palm & wall boot sole aligned vertically along X = 30% from left edge (with 15%+ empty left padding) and body Y center fixed at 50%.
- Keep the same character scale in every frame, with no zooming or perspective changes.
- Only the pose changes between frames, never the position of the character in the cell.
- Torso/limbs turned ~3/4 right away from the invisible left wall, head looking down-right consistently in every frame.

BACKGROUND:
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE all text labels, expression head boxes, and loose accessory drawings on the attached reference sheet.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, drawn stone bricks, brick wall backdrop, bio text blocks, expression head insets, loose accessory diagrams.
```

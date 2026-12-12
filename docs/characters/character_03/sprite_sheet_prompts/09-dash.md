# 09 — Dash Animation (`dash`)

| Property | Value |
|---|---|
| **Character** | Character 03 — Chaima Meddah |
| **Status** | Ready to generate |
| **Frames / Grid** | `12` frames (`6 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `24` fps, Loop: `No` |
| **Reference** | [character_03_chaima_sheet.jpg](../../../../assets/character_03/reference/character_03_chaima_sheet.jpg) |

---

## Motion Arc & Character-Specific Notes
- Explosive *Hollow Knight / Silksong*-style horizontal burst: compressed spring coil (`Frames 1–2`) -> explosive launch ring & dust kick (`Frame 3`) -> dart-flat horizontal glide framed by a **razor-sharp front wind-cone arc, bright ivory-turquoise horizontal speed streaks & trail ribbons** (`Frames 4–7`) -> high-inertia heel-skid brake whipping hair/straps forward with skid dust & tiny sparks (`Frames 8–12`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_03/reference/character_03_chaima_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Chaima Meddah (Character 03 from full-body views of attached sheet): ~4.2 head heights tall, lush voluminous wavy dark espresso-brown hair (#2E221E/#4A3731) tied half-up in back with a dark brown ribbon bow and pale-gold 5-point star hairclips in front bangs, expressive dark brown eyes, warm skin tone, gold crescent-moon necklace over fitted black high-neck cropped top, oversized off-shoulder bone-beige & dark brown utility cropped jacket with cuffed pocket sleeves, baggy black cargo pants (#232022) with silver-buckled belt, silver hip chain + cute cream cat charm, hanging vertical cargo straps, chunky laced dark combat boots, and matching dark backpack with cream cat charm; BOTH hands empty
ANIMATION: explosive horizontal dash burst (coil -> horizontal dart glide -> heel skid brake), 12 frames, played left to right (top to bottom if multi-row):
  1–2 Coil Wind-Up: compressed ~25°–30° forward crouch with thin curved wind-charge wisps behind rear heel.
  3 Launch Push: rear leg blasts straight off toe kicking conical air-burst & dust curl behind heel.
  4–6 Peak Horizontal Dart Glide: streamlined aerodynamic horizontal rush (pose shrunk slightly so full length + nose wind cone arc + horizontal ivory-turquoise trail wisps behind voluminous dark espresso hair waves, back ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and cargo pant straps fit comfortably inside middle 70% of cell!)
  7–8 Brake Prep: torso lifts out of horizontal glide, trail ribbons taper clean, lead heel thrusts forward to catch floor.
  9–10 Heel Skid Brake: front boot slams heel-down kicking forward sandstone skid dust + tiny amber friction sparks strictly inside cell padding while inertia whips voluminous dark espresso hair waves, back ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and cargo pant straps forward over chest!
  11–12 Recovery Settle: steps upright neatly back into alert standing posture.

LAYOUT (strict):
- Canvas 1536x512 px, divided into an exact grid of 6 columns x 2 rows.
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, bio text blocks, expression head insets, loose accessory diagrams.
```

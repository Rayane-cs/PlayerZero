# 09 — Dash Animation (`dash`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `12` frames (`6 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `24` fps, Loop: `No` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Explosive *Hollow Knight / Silksong*-style horizontal burst: compressed spring coil (`Frames 1–2`) -> explosive launch ring & dust kick (`Frame 3`) -> dart-flat horizontal glide framed by a **razor-sharp front wind-cone arc, bright ivory-turquoise horizontal speed streaks & trail ribbons** (`Frames 4–7`) -> high-inertia heel-skid brake whipping hair/straps forward with skid dust & tiny sparks (`Frames 8–12`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: explosive horizontal dash burst (coil -> horizontal dart glide -> heel skid brake), 12 frames, played left to right (top to bottom if multi-row):
  1–2 Coil Wind-Up: compressed ~25°–30° forward crouch with thin curved wind-charge wisps behind rear heel.
  3 Launch Push: rear leg blasts straight off toe kicking conical air-burst & dust curl behind heel.
  4–6 Peak Horizontal Dart Glide: streamlined aerodynamic horizontal rush (pose shrunk slightly so full length + nose wind cone arc + horizontal ivory-turquoise trail wisps behind long golden-blonde wavy hair, neck cowl, and split brown leather tassets fit comfortably inside middle 70% of cell!)
  7–8 Brake Prep: torso lifts out of horizontal glide, trail ribbons taper clean, lead heel thrusts forward to catch floor.
  9–10 Heel Skid Brake: front boot slams heel-down kicking forward sandstone skid dust + tiny amber friction sparks strictly inside cell padding while inertia whips long golden-blonde wavy hair, neck cowl, and split brown leather tassets forward over chest!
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE the grey-white checkerboard squares and vest diagrams in the attached JPG reference.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, checkerboard squares, inset vest diagrams.
```

# 04 — Jump Anticipation (`jump-anticipation`)

| Property | Value |
|---|---|
| **Character** | Character 03 — Chaima Meddah |
| **Status** | Ready to generate |
| **Frames / Grid** | `6` frames (`3 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `24` fps, Loop: `No` |
| **Reference** | [character_03_chaima_sheet.jpg](../../../../assets/character_03/reference/character_03_chaima_sheet.jpg) |

---

## Motion Arc & Character-Specific Notes
- Snappy *Hollow Knight*-style pre-jump coil (`~18%` squat compression) into explosive toe-drive takeoff (`Frame 6`), accompanied by inward coil charge wisps (`Frames 2–3`) bursting into crisp radial floor dust rings & upward launch streaks (`Frames 4–6`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_03/reference/character_03_chaima_sheet.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Chaima Meddah (Character 03 from full-body views of attached sheet): ~4.2 head heights tall, lush voluminous wavy dark espresso-brown hair (#2E221E/#4A3731) tied half-up in back with a dark brown ribbon bow and pale-gold 5-point star hairclips in front bangs, expressive dark brown eyes, warm skin tone, gold crescent-moon necklace over fitted black high-neck cropped top, oversized off-shoulder bone-beige & dark brown utility cropped jacket with cuffed pocket sleeves, baggy black cargo pants (#232022) with silver-buckled belt, silver hip chain + cute cream cat charm, hanging vertical cargo straps, chunky laced dark combat boots, and matching dark backpack with cream cat charm; BOTH hands empty
ANIMATION: snappy jump crouch compression to explosive toe takeoff with launch dust ring, 6 frames, played left to right (top to bottom if multi-row):
  1 Trigger Start: knees unlock pitching slightly forward, arms sweep back, voluminous dark espresso hair waves, back ribbon bow, off-shoulder jacket sleeves, silver hip chain + cat charm, and cargo pant straps lift slightly.
  2 Mid Compression: knees bend deeply (~60°), torso drops, subtle inward wind wisps tighten around boots.
  3 Deep Coil: lowest compressed ~18% squat coil, heels planted on baseline, arms pulled back.
  4 Uncoil Burst: chest explodes up onto toes firing symmetrical left-right sandstone launch dust curls along baseline.
  5 Launch Stretch: rear leg drives straight off toe while front knee punches up; dust puffs expand inside cell bounds.
  6 Liftoff Clear: trailing toe leaves floor pointed downward cleanly with thin tapering upward wind streaks trailing neatly inside bottom padding.

LAYOUT (strict):
- Canvas 768x512 px, divided into an exact grid of 3 columns x 2 rows.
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

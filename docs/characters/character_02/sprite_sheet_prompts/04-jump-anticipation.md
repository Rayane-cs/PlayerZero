# 04 — Jump Anticipation (`jump-anticipation`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `6` frames (`3 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `24` fps, Loop: `No` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Snappy *Hollow Knight*-style pre-jump coil (`~18%` squat compression) into explosive toe-drive takeoff (`Frame 6`), accompanied by inward coil charge wisps (`Frames 2–3`) bursting into crisp radial floor dust rings & upward launch streaks (`Frames 4–6`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: snappy jump crouch compression to explosive toe takeoff with launch dust ring, 6 frames, played left to right (top to bottom if multi-row):
  1 Trigger Start: knees unlock pitching slightly forward, arms sweep back, long golden-blonde wavy hair, neck cowl, and split brown leather tassets lift slightly.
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE the grey-white checkerboard squares and vest diagrams in the attached JPG reference.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, checkerboard squares, inset vest diagrams.
```

# 02 — Walk Animation (`walk`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `12` frames (`6 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `12` fps, Loop: `Yes` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Clean alternating two-step walking cycle (`Frames 1–6` near leg forward / far arm forward; `Frames 7–12` opposite far leg forward / near arm forward) with tiny sandstone-ivory heel scuff wisps behind pushing toes on contact frames (`2, 5, 8, 11`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: continuous alternating two-step walk cycle with subtle heel scuff wisps, 12 frames, played left to right (top to bottom if multi-row):
  - Row 1 (1–6 Step A — Near right leg leads): 1 Contact A (near boot heel forward, far toe back, opposite arm forward) -> 2 Down A (flat weight cushion + tiny heel dust wisp) -> 3–4 Passing A (near leg vertical under hips, far knee swings forward past ankle) -> 5 High Point A (+ tiny push dust wisp) -> 6 Reach A (far heel descends).
  - Row 2 (7–12 Step B — Opposite far left leg leads): 7 Contact B (far shaded boot forward, near boot back, swapped arms!) -> 8 Down B (+ tiny heel dust wisp) -> 9–10 Passing B (far leg vertical, near knee passes forward) -> 11 High Point B (+ tiny push dust wisp) -> 12 Reach B bridging seamlessly to Frame 1.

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
- Keep walk stride clearly alternating left-right legs (Step A vs Step B); tiny heel dust wisps stay strictly beside boots inside 70% bounds.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, repeating same leg in both halves, checkerboard squares, inset vest diagrams.
```

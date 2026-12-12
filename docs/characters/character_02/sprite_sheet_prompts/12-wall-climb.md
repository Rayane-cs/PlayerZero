# 12 — Wall / Ladder Climb (`wall-climb` / `climb`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `12` frames (`6 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `12` fps, Loop: `Yes` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Rhythmic alternating hand-over-hand climb (`3/4 back-right angle`) climbing an invisible vertical ladder/wall (`NO bricks/rungs drawn`), releasing tiny subtle chalk/stone grip & boot dust motes on pushing steps (`Frames 2, 6, 7, 11`).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: alternating hand-over-hand vertical climb on invisible rungs with subtle grip dust motes, 12 frames, played left to right (top to bottom if multi-row):
  1–6 Half-Cycle A: 1 right glove high overhead & right knee bent up, left glove at chest -> 2 right arm pulls torso up kicking tiny subtle toe dust wisp -> 3 shifts weight centered -> 4–5 left arm shoots up past ear as left knee drives high -> 6 left grip locks upper hold with faint chalk dust pinch.
  7–12 Half-Cycle B (Mirror A): 7 left pulls up kicking tiny toe dust -> 8 right unlocks lower hold -> 9–10 right arm reaches overhead with right knee up -> 11 right sets upper hold -> 12 smooth rhythmic bridge back to Frame 1 (NO ladder rungs or stone wall drawn!).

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
- Use the same pivot in every frame. Center body torso horizontally at X = cell center and vertically at Y = 50% so reaching overhead hands stay inside 15% top cell padding.
- Keep the same character scale in every frame, with no zooming or perspective changes.
- Only the pose changes between frames, never the position of the character in the cell.
- Consistent 3/4 back-right view climbing upward in every frame.

BACKGROUND:
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow. IGNORE the grey-white checkerboard squares and vest diagrams in the attached JPG reference.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, wooden ladder rungs, rock cliff, stone bricks, checkerboard squares, inset vest diagrams.
```

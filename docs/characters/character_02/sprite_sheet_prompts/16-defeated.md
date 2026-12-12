# 16 — Defeated / Knockdown (`defeated` / `death`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `16` frames (`4 × 4` grid), uniform `256 × 256 px` packed target |
| **Playback** | `12` fps, Loop: `No` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Dramatic tragic collapse (`Frames 1–7` heavy fatal recoil buckling knees back onto ground head pointing LEFT, boots resting RIGHT amid soft floor dust puffs) -> motionless peaceful lying pose (`Frames 8–11`) -> serene opacity dissolve accompanied by delicate **rising pale-ivory & turquoise soul wisps** (`Frames 12–16`, fading clean to 0%).

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: fatal stagger collapsing flat to ground (head left, boots right) with impact dust and gentle fade wisps, 16 frames, played left to right (top to bottom if multi-row):
- Row 1 (1–4 Collapse Start): 1 fatal backward recoil burst -> 2 losing footing -> 3 knees buckle steeply -> 4 drops onto knees.
- Row 2 (5–8 Floor Crash): 5 hips drop onto baseline -> 6–7 spine falls flat along ground line (head pointing LEFT, boots pointing RIGHT, fitted inside middle 70% width!) kicking clean horizontal sandstone dust puffs -> 8 limp motionless settle.
- Row 3 (9–12 Hold -> Ethereal Fade): 9–11 peaceful motionless defeated pose -> 12 begins smooth ~85% opacity dissolve with delicate rising ivory-turquoise soul wisps strictly inside cell.
- Row 4 (13–16 Fade Complete): 13 (~60% alpha) -> 14 (~35% alpha) -> 15 (~12% alpha) -> 16 cleanly faded empty cell.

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
- Use the same pivot in every frame. Anchor collapsed hips/torso on X = cell center and resting floor plane at Y = 80% down cell (shrink wide flat fallen body cleanly so head and boots fit inside the middle 70% horizontal width).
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, blood, gore, skull icons, checkerboard squares, inset vest diagrams.
```

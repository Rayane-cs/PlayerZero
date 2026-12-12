# 20 — Midair Downward Pogo Attack (`downAttack`)

| Property | Value |
|---|---|
| **Character** | Character 02 — Blonde Desert Explorer |
| **Status** | Ready to generate |
| **Frames / Grid** | `10` frames (`5 × 2` grid), uniform `256 × 256 px` packed target |
| **Playback** | `20` fps, Loop: `No` |
| **Reference** | [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg) |

---

## Motion Arc & Character-Specific Notes
- Crisp *Hollow Knight* downward pogo cleave (`AGILE GAUNTLETED STRIKE & KINETIC WIND-BLADE ARCS: Hands fight with crisp martial gauntleted sweeps throwing razor-sharp golden-amber & white-ivory crescent slash waves (#FFE6A3/#FFF8E7) — no random unapproved weapon.`): compact aerial knee-tuck coil (`Frames 1–2`) -> explosive downward sweep beneath tucked boots crowned by a **BOLD concave downward U-crescent SLASH ARC & sharp sparks strictly underneath her boots inside lower cell padding** (`Frames 3–6`) -> crisp air recoil (`Frames 7–10`). Replace combat hand-strike clause with `"ARMED OPTION (DESERT DAGGERS): Grips curved bronze-hilted desert daggers cleanly in fingerless-gloved hands with steel blades matching the golden-ivory slash crescents."`

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_02/reference/character_02_turnaround.jpg`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful female adventurer (Character 02 Blonde Desert Explorer from attached turnaround sheet): ~4.2 head heights tall, long voluminous wavy golden-blonde hair (#E5C185/#C79E63) flowing behind shoulders with messy bangs, warm tan-peach skin (#D8AC94/#B98870), large expressive dark amber-brown eyes, dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299) under fitted dark umber sleeveless vest with crossed chest strap & rectangular silver-brass buckle (#4A3528), layered waist belt with small pouches & left thigh strap pouch, asymmetrical split brown leather tassets/coat tail, brown wrist bracers, dark fingerless gloves, dark brown trousers (#3A2B24), and tall dual-buckle brown leather boots; BOTH hands empty
ANIMATION: aerial downward pogo attack slash with wide under-boot crescent arc VFX, 10 frames, played left to right (top to bottom if multi-row):
  1–2 Air Knee Tuck Coil: airborne (no floor contact!) draws both knees sharply up toward chest leaving clear attack room beneath soles while strike arm cocks back over shoulder with bright charging spark.
  3 Downward Whip: torso & strike arm whip rapidly downward trailing an emerging white-turquoise curved arc.
  4–5 PEAK DOWNWARD SLASH HIT: while knees hold tucked compactly high, agile gauntleted strike slams cleanly downward beneath tucked boots directly underneath soles — framed cleanly under boots by a BOLD, sharp concave crescent SLASH ARC (#FFF8E7 core + vibrant accent rim + crisp impact sparks) tapering into dissipating trails (keep whole character slightly lifted above cell middle-low so bottom slash crescent keeps 15% bottom margin cleanly!).
  6–10 Air Recovery: slash ribbons dissipate completely as knees relax back into balanced staggered mid-air readiness.

LAYOUT (strict):
- Canvas 1280x512 px, divided into an exact grid of 5 columns x 2 rows.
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
- Use the same pivot in every frame. Keep torso centered at X = cell center and raised ~10% higher (Y = 42% down cell) so tucked boots and the full downward crescent slash arc sit completely inside the middle 70% vertical span with 15% bottom padding!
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, floor line, ground bricks, checkerboard squares, inset vest diagrams.
```

> **Optional Weapon Swap:** Replace combat hand-strike clause with `"ARMED OPTION (DESERT DAGGERS): Grips curved bronze-hilted desert daggers cleanly in fingerless-gloved hands with steel blades matching the golden-ivory slash crescents."`

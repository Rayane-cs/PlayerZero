# 04 — Jump Anticipation (`jump-anticipation`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(fast pre-launch squash; pairs with `05-jump-ascent` and `06-jump-loop`)* |
| **Frames / Grid** | `6` frames (`3 columns × 2 rows`, or `6 × 1` strip), uniform `256 × 256 px` cells (`768 × 512 px`) |
| **Playback** | `24 fps` (`0.25 s` snappy launch), Loop: `No` *(one-shot)* |
| **Facing / Form** | Three-quarter / side-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [idle.png](../../../assets/sprites/player/idle.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Snappy *Hollow Knight / Silksong*-style anticipation compression into an explosive vertical uncoil: upright alert stance → compressed spring coil (`~18%` squash) → powerful upward toe thrust leaving the ground on Frame 06.
- **Integrated Launch VFX:** Light inward wind charge wisps during compression (`Frames 2–3`) bursting into crisp symmetrical **radial ground dust shockwaves & upward launch wind streaks** along legs (`Frames 4–6`) on liftoff — cleanly contained within each cell!

---

## Frame-by-Frame Breakdown (6 Frames, `3 × 2` Grid)

| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Trigger Start | Upright stance starts rapid drop (`torso pitches ~10° forward`), determined eyes angled slightly upward-right | Knees unlock and begin bending forward cleanly over planted boots | Both arms begin drawing backward past hips; tunic coat flares outward at hem; scarf lifts slightly from downward inertia |
| **02** | `R1C2` | Mid Compression | Torso drops strongly (`~10 px` lower at 200 px scale), shoulders hunch smoothly over waist | Knees bent deeply forward (`~60°`); ankles flex keeping boot soles planted flat (`no sliding`) | Elbows pull bent tightly behind torso; empty fists light; crimson scarf tails float upward into an arc behind neck |
| **03** | `R1C3` | Deep Coil Squash | Lowest compressed coil (`~15–18%` shorter height), head tucked near shoulders, eyes focused up-right | Deep squat coil with heels hugging ground tightly, ready to fire vertically | Both arms tucked far behind hips like loaded wings; flared tunic spreads gently; scarf floats above shoulder height in soft ripple |
| **04** | `R2C1` | Coil Hold / Unload | Chest begins exploding upward (`spine straightening rapidly`), chin lifts up-right | Calves engage powerfully, heels peel off ground onto balls of both boots | Both arms whip downward-forward past ribs generating upward momentum; scarf snaps downward briefly behind shoulders |
| **05** | `R2C2` | Explosive Extend | Tall stretched launch tilt (`slight upward vertical elongation`), eyes locked upward | Back leg snaps nearly straight off toes (`still grazing ground`), front knee drives upward (`~45°`) | Both arms swing forward and slightly upward to shoulder height; tunic skirt trails tight down behind thighs; scarf whips downward-back |
| **06** | `R2C3` | Takeoff Clear | Full upward lift-off posture (`feet just clearing ground line`), bridging directly into `05-jump-ascent` Frame 01 | Trailing boot fully extended pointed down off ground; lead knee driven neatly upward | Leading arm raised smoothly ahead/upward, trailing arm extended diagonally down-back; scarf tails stretch down-left cleanly |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `02_master_reference_unarmed.png` if available).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: snappy jump crouch compression to explosive toe takeoff with launch dust ring, 6 frames, played left to right (top to bottom if multi-row):
  1 Trigger Start: knees unlock pitching slightly forward, arms sweep back, two tattered crimson scarf tails and flared navy tunic skirt lift slightly.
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism.
```

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Keep the gold-hilted steel sword gripped in the right hand, angled backward/upward clear of the legs during the squat (Frames 1–3) and sweeping smoothly downward-back during launch (Frames 4–6)."`

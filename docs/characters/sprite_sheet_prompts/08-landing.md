# 08 — Landing Animation (`landing` / `land`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `land` currently uses static placeholder `[neutral[0]]` in [player-animations.js](../../../src/player-animations.js#L69))* |
| **Frames / Grid** | `8` frames (`4 columns × 2 rows`), uniform `256 × 256 px` cells (`1024 × 512 px`) |
| **Playback** | `20 fps` (`0.40 s` impact & crisp rebound), Loop: `No` *(one-shot into `idle` or `walk`)* |
| **Facing / Form** | Three-quarter / side-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [idle.png](../../../assets/sprites/player/idle.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Snappy, heavy-feeling impact absorption (`Frames 01–03` ground squash with locked feet) followed by elastic upward recovery (`Frames 04–08`) straight into `idle` stance.
- **Secondary Inertia & Impact Dust VFX:** On ground impact, the **two crimson scarf tails whip rapidly downward over his shoulders** (`Frames 02–05`) while **crisp hand-drawn cel-shaded impact dust shockwaves & tiny pebbles burst outward left and right** around the planted boots (`Frames 01–06`) before dissipating cleanly (`Frames 07–08`)!

---

## Frame-by-Frame Breakdown (8 Frames, `4 × 2` Grid)

| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Coat & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Touchdown Strike | Upright descent catching ground (`torso drops rapidly onto planted soles`) | Front boot plants flat ahead (`knee already flexing`), rear boot touches down cleanly behind (`exact floor baseline locked from here on`) | Arms drop swiftly from high air balance past waist; coat hem still flared outward; high red scarf begins dropping fast from `~50°` |
| **02** | `R1C2` | Mid Impact Absorb | Torso leans forward (`~15°`), head drops strongly toward chest as momentum transfers to legs | Knees bend sharply down toward deep cushion (`~55°`), boots solid and flat (`zero sliding`) | Arms sweep wide/downward behind belt line for stability; coat flares wide around thighs; scarf tails fold forward over back (`~10°` horizontal) |
| **03** | `R1C3` | Deepest Squash | Lowest heavy impact point (`~20%` vertical squash), head tucked low with clenched grit eyes | Full deep bent-knee landing squat (`stable grounded shoulder-width boot stance`) | Both arms brace low outward/back behind knees; navy coat skirt billows outward; scarf inertia slams tails downward past shoulders toward chest/waist edge |
| **04** | `R1C4` | Elastic Hold / Load | Bottomed weight catches cleanly and begins tiny upward chest recoil (`+2 px`) | Legs maintain strong wide crouch tension, soles locked firmly to ground line | Left hand taps lightly near knee-clearance for balance; right arm begins relaxing inward; scarf tips curl down-forward briefly at lowest inertia point |
| **05** | `R2C1` | Recovery Rise 1 | Spine straightens smoothly (`torso rising halfway back to standing height`), eyes lifting right | Knees extend smoothly past `~30°` bend, pushing hips neatly upright | Arms sweep smoothly back toward relaxed neutral waist sides; coat settles inward; crimson tails bounce gently back behind shoulders |
| **06** | `R2C2` | Recovery Rise 2 | Almost full standing ~4.2-head height; chin rises calmly back to horizon | Legs nearly straight with soft athletic knee bend (`boots planted cleanly`) | Shoulders relax down away from ears; fingerless gloves ease down beside belt; scarf tails arc softly back to `~35°` |
| **07** | `R2C3` | Standing Ease | Full upright alert silhouette (`tiny ~2% rebound ease`) matching resting poise | Grounded symmetrical standing boots locked at `idle` stance width | Arms hanging naturally clear beside tunic skirt; tunic folds settle smoothly down thighs |
| **08** | `R2C4` | Settle into Idle | Exact upright alert standing posture aligned seamlessly into `idle` Frame 01 | Stationary planted boots on ground line | Hands relaxed at sides; crimson tattered scarf tails settle at classic `~45°` rest drape behind him |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (plus `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: heavy ground landing impact squash and recovery to standing with ground dust bursts, 8 frames, played left to right (top to bottom if multi-row):
  1 Touchdown Strike: boots plant flat onto baseline; two tattered crimson scarf tails and flared navy tunic skirt still high behind shoulders.
  2–3 Deep Impact Absorb: knees cushion sharply to lowest ~20% squat with both soles locked immovably on ground baseline; crisp symmetrical sandstone-ivory dust plumes & tiny chips burst outward left & right inside cell padding while inertia whips two tattered crimson scarf tails and flared navy tunic skirt downward past shoulders.
  4–6 Recovery Rise: knees & spine straighten steadily back upright as ground dust curls break apart and fade along baseline.
  7–8 Neutral Ready: crisp alert standing silhouette aligned cleanly on ground line (air clear).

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

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand grips the steel sword safely angled downward-backward clear of the floor during the deep squash (Frames 1–4), recovering to angled down-right resting guard by Frame 8 (matching installed idle.png Frame 1)."`

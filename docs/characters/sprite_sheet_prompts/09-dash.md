# 09 — Dash Animation (`dash`)

| Property | Value |
|---|---|
| **Status** | **PILOT Priority** — Ready to generate *(engine key `dash` currently uses placeholder rowFrames `9` frames in [player-animations.js](../../../src/player-animations.js#L66))* |
| **Frames / Grid** | `12` frames (`6 columns × 2 rows`, or `4 × 3`), uniform `256 × 256 px` cells (`1536 × 512 px`) |
| **Playback** | `24 fps` (`0.50 s` explosive burst), Loop: `No` *(one-shot)* |
| **Facing / Form** | Side / three-quarter facing right, **Form A (Unarmed)** per spec *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [player_prompts.md](../player_prompts.md) (`dash_01..12` detailed poses) |

---

## Motion Arc & Quality Goals
- **Core Action:** Snappy horizontal burst modeled directly after *Hollow Knight / Silksong*: **spring coil wind-up** (`Frames 01–02`) → **explosive push-off & dart-sleek airborne glide** (`Frames 03–07`, torso nearly parallel horizontal) → **high-inertia heel-skid brake & scarf forward whip** (`Frames 08–12`).
- **Integrated Hollow Knight / Silksong Dash VFX:** Condensed wind-charge wisps on coil (`Frames 01–02`) → **explosive conical rear air-burst shock ring & dust kick on launch** (`Frame 03`) → **razor-sharp horizontal wind cone around lead shoulder/chest, gleaming pale-turquoise & white speed streaks, and trailing translucent dash ribbon wisps** (`Frames 04–07`) → **forward-spraying heel friction skid dust & bright tiny friction sparks** (`Frames 08–10`) dissolving smoothly (`Frames 11–12`). Keep the hero's silhouette completely crisp and unblurred inside the VFX!

---

## Frame-by-Frame Breakdown (12 Frames, `6 × 2` Grid)

### Row 1 (`R1C1`–`R1C6`: Coil Wind-Up → Peak Aerodynamic Horizontal Glide)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Anticipation Drop | Torso drops rapidly pitching `~20°` forward; eyes locked fiercely right | Near knee bends forward on planted flat boot; far boot shifts back loading heel | Both arms draw cleanly back past hips; crimson scarf tails lift/slacken behind shoulders from sudden drop |
| **02** | `R1C2` | Deep Spring Coil | Crouched tightly low over thighs (`~30°` forward tuck), head tucked determinedly right | Near leg deeply flexed ahead flat; far leg coiled tight behind on ball of toe ready to fire | Both elbows cocked sharply behind back; fingers lightly curled; red tails hover coiled behind shoulder blades |
| **03** | `R1C3` | Explosive Push-Off | Torso lunges sharply (`~40°` forward sprint angle) blasting out of crouch | Far leg snaps straight behind pushing hard off toe while near knee drives sharply up-forward | Near elbow snaps tight beside ribs; far arm drives straight backward; scarf tails snap whip-straight horizontal left |
| **04** | `R1C4` | Surge Stretch | Airborne/floor-skimming `~45°` horizontal stretch, spiky hair swept slightly back | Near leg tucked tightly forward under ribs; far leg extended straight behind in full line | Near forearm braced cleanly forward-under chest; far arm streams straight behind belt; scarf tails stretched dead-flat behind neck |
| **05** | `R1C5` | Peak Glide 1 | Sleek dart silhouette almost horizontal/parallel to ground; intense narrowed eye forward | Near knee compacted forward cleanly against lower torso; far leg trails long and straight behind | Near arm folded tight at ribs, far arm locked straight behind hip; double tattered scarf tails whip taut horizontally with crisp S-wave near neck |
| **06** | `R1C6` | Peak Glide 2 | Same locked horizontal dart rush line (`maintains speed hold cleanly`) | Near knee tucks `2 px` higher forward; trailing far boot glides `3 px` higher straight back | Arms stay aerodynamic & compact; wind S-wave travels to midpoint of outstretched crimson scarf tails |

### Row 2 (`R2C1`–`R2C6`: End Glide → High-Inertia Heel-Skid Brake → Neutral Recovery)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **07** | `R2C1` | Glide End / Lift Prep | Slight deceleration lift (`chest rises ~10° toward ~35°`), preparing brake | Near thigh starts extending ahead out of tight tuck; far leg lowers subtly toward ground | Forearms unlock slightly outward preparing balance; final S-ripple reaches frayed crimson scarf tips |
| **08** | `R2C2` | Pre-Brake Heel Reach | Torso lifts back toward `~20°` forward angle decelerating | Near leg thrusts cleanly out front (`boot heel angled toward floor`); far leg bends down behind | Arms swing subtly outward away from torso for skid counterbalance; scarf tails drop & start swinging forward |
| **09** | `R2C3` | Heel Skid Plant | Torso leans back slightly (`~10°` brace) fighting forward inertia! | Front near boot slams firmly heel-down ahead bent knee; far leg braces low behind flat | Near hand reaches forward-outward, far arm sweeps back; **inertia whips both frayed crimson scarf tails forward over shoulder/chest!** |
| **10** | `R2C4` | Skid Weight Settle | Upper body returns upright smoothly (`inertia bleed completing`) | Front boot plants flat absorbing final forward slide; trailing boot pulls cleanly closer behind | Both arms drop smoothly inward beside hips; scarf tails swing down across chest-edge returning back |
| **11** | `R2C5` | Recovery Rise | Standing smoothly out of braking lunge toward full `~4.2`-head upright stature | Knees nearly straight; trailing foot steps neatly beside front leg | Hands relax calmly down past belt buckle; crimson tails arc backward behind shoulders |
| **12** | `R2C6` | Settle Neutral | Calm alert standing posture matching rest alignment facing right | Grounded shoulder-width boots planted cleanly on floor line | Balanced relaxed arms at sides; tattered red scarf settles smoothly toward `~45°` rest drape |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: explosive horizontal dash burst (coil -> horizontal dart glide -> heel skid brake), 12 frames, played left to right (top to bottom if multi-row):
  1–2 Coil Wind-Up: compressed ~25°–30° forward crouch with thin curved wind-charge wisps behind rear heel.
  3 Launch Push: rear leg blasts straight off toe kicking conical air-burst & dust curl behind heel.
  4–6 Peak Horizontal Dart Glide: streamlined aerodynamic horizontal rush (pose shrunk slightly so full length + nose wind cone arc + horizontal ivory-turquoise trail wisps behind two tattered crimson scarf tails and flared navy tunic skirt fit comfortably inside middle 70% of cell!)
  7–8 Brake Prep: torso lifts out of horizontal glide, trail ribbons taper clean, lead heel thrusts forward to catch floor.
  9–10 Heel Skid Brake: front boot slams heel-down kicking forward sandstone skid dust + tiny amber friction sparks strictly inside cell padding while inertia whips two tattered crimson scarf tails and flared navy tunic skirt forward over chest!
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism.
```

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand keeps the steel sword tucked streamlined straight backward parallel to torso and trailing leg during the horizontal glide (Frames 4–7), and swings cleanly down-right clear of the ground during skid brake recovery (Frames 9–12)."`

# 03 — Run Animation (`run`)

| Property | Value |
|---|---|
| **Status** | **Installed** — [run.png](../../../assets/sprites/player/run.png) (`public/assets/sprites/player-zero-run-1536x512.png`) |
| **Frames / Grid** | `12` frames (`6 columns × 2 rows`), uniform `256 × 256 px` cells (`1536 × 512 px`) |
| **Playback** | `15 fps`, Loop: `Yes` |
| **Facing / Form** | Three-quarter / side-right sprint leaning forward, **Form A (Unarmed)** per spec *(see Armed Swap Line below if matching `idle.png`/`walk.png`)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [02_master_reference_unarmed.png](../../../character_raw_art/player/player_reference/02_master_reference_unarmed.png) *(or `01_master_reference_sword.png` + `walk.png` for armed)* |

---

## Motion Arc & Quality Goals
- **Core Action:** Energetic agile platformer sprint with pronounced `~18°–22°` forward torso pitch, crisp airborne flight frames (both feet briefly off the ground twice per cycle), pumping bent elbows, flared tunic coat trailing backward, and crimson scarf streaming horizontally in a rhythmic figure-8 flutter.
- **Silhouette Read & Sprint VFX:** Distinctly faster and lower-centered than `walk` — wide extended leg scissor at flight peaks and compact folded pass at mid-stride, boosted by **crisp hand-drawn sandstone-ivory kick-up dust puffs** behind push-off boots (`Frames 2–4, 8–10`) and sleek tapering **horizontal sprint wind streaks** trailing cleanly behind shoulders, tunic, and frayed scarf tips (`Frames 1, 4–7, 10–12`).

---

## Frame-by-Frame Breakdown (12 Frames, `6 × 2` Grid)

### Row 1 (`R1C1`–`R1C6`: Stride Drive A — Right/Near Leg Forward Cycle)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Flight Reach A | Torso pitched `~20°` forward, determined gaze locked ahead | Near leg drives high forward with knee bent (`foot angled for catch`), far leg extended straight back in full airborne scissor | Far arm bends forward near jaw; near arm swings back past belt; scarf streams straight horizontally back |
| **02** | `R1C2` | Touchdown A | Weight begins dropping onto descending forward shin | Near boot heel/midfoot strikes ground slightly ahead of chest; far knee begins tucking behind | Far elbow begins pulling down/back; near hand swings forward past hip; scarf tail crest ripples near neck |
| **03** | `R1C3` | Drive Down A | Lowest sprint point (`squash ~5 px`), head steady | Near leg flexes powerfully flat on floor absorbing impact directly under center of mass; far foot sweeps forward low past calf | Both arms pass close beside ribs in crisp opposite swing; scarf drops `~10°` briefly at compression |
| **04** | `R1C4` | Push-Off A | Chest springs upward-forward, coat hem snaps back | Near ankle drives hard off ball of boot behind hips while far knee punches forward past near thigh | Near arm punches forward bent at `~90°`; far arm drives backward behind hip; scarf snaps taut horizontally |
| **05** | `R1C5` | Airborne Surge A | Body suspended lightly mid-stride (`highest height`) | Far leg opens forward (`shin reaching ahead`), near leg stretched cleanly back behind glutes | Near forearm high near chest; far fist back behind scarf tail base; dual scarf tips flicker apart horizontally |
| **06** | `R1C6` | Pre-Strike B | Forward torso lean held taut descending smoothly | Far boot reaches ahead inches above floor (`toe curled cleanly`), near leg trails behind in relaxed extension | Opposite arms near peak extension; long S-wave sweeps down length of both frayed crimson tails |

### Row 2 (`R2C1`–`R2C6`: Stride Drive B — Left/Far Leg Forward Cycle)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **07** | `R2C1` | Flight Reach B | Exact opposite flight mirror of Frame 01; head & lean matched | Far leg (`darker shaded trouser/boot`) extended high forward, near leg (`warmer front boot`) extended straight back in air | Near arm bends forward ahead of chest; far arm pulls behind hip; scarf streams horizontally with tail swap twist |
| **08** | `R2C2` | Touchdown B | Smooth downward catch transition onto far foot | Far boot strikes floor under nose/chest line; near ankle bends preparing pass | Near elbow begins pulling back; far fist pumps forward past waist; tunic hem kicks up slightly |
| **09** | `R2C3` | Drive Down B | Lowest spring compression on far leg (`matches Frame 03`) | Far leg cushioned low flat beneath center of mass; near boot sweeps low forward behind far ankle | Arms pass crisply past belt buckle; crimson scarf ripples subtly downward then snaps tight |
| **10** | `R2C4` | Push-Off B | Explosive drive forward-upward off far toe | Far leg straightens fully pushing off ground behind; near knee drives strongly upward ahead | Far arm punches bent forward near chest; near arm sweeps backward behind tunic; scarf straightens taut |
| **11** | `R2C5` | Airborne Surge B | Peak buoyant stride height (`matches Frame 05`) | Near boot snaps forward into open flight while far boot trails stretched back in air | Far elbow high forward, near hand back; S-curve ripple peaks near center of scarf tails |
| **12** | `R2C6` | Loop Reach B | Descending smoothly forward into Frame 01 height & lean | Near leg prepares touchdown/flight wrap smoothly toward Frame 01 position | Arms & scarf transition cleanly back into Frame 01 contact stretch |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `02_master_reference_unarmed.png` once available).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: fast forward-leaning sprint cycle with kick-up dust puffs and horizontal speed wisps, 12 frames, played left to right (top to bottom if multi-row):
  - Row 1 (1–6 Sprint A): 1 airborne flight scissor (near leg forward, far leg straight back, crisp horizontal speed wisps trailing within cell) -> 2 touchdown kick dust -> 3 lowest spring compression + backward curling sandstone dust puff -> 4 explosive toe push-off -> 5 peak airborne scissor (two tattered crimson scarf tails and flared navy tunic skirt streaming horizontally within padding) -> 6 descending catch.
  - Row 2 (7–12 Sprint B — Swap legs & arms!): 7 mirror flight scissor (far leg forward, near back) -> 8 far heel touchdown dust -> 9 low compression dust -> 10 push-off burst -> 11 peak reverse airborne scissor -> 12 loop bridge back to Frame 1.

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

> **Armed Match Swap Line (if keeping sword like `idle.png`/`walk.png`):** Replace the `FORM A (UNARMED)` line with: `"FORM B (ARMED): Right hand firmly grips the steel sword (#B7B5B5 blade, gold guard & pommel #BB804F) angled steadily downward-backward clear of the legs during every sprint frame while empty left arm pumps vigorously."`

# 14 — Crouch Idle Animation (`crouch-idle`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(looping hold while crouch key held, matching final frame of `13-crouch`)* |
| **Frames / Grid** | `10` frames (`5 columns × 2 rows`), uniform `256 × 256 px` cells (`1280 × 512 px`) |
| **Playback** | `8 fps`, Loop: `Yes` *(calm steady breathing cycle while tucked low)* |
| **Facing / Form** | Three-quarter front-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [13-crouch.md](./13-crouch.md) Frame 06 |

---

## Motion Arc & Quality Goals
- **Core Action:** Quiet, poised low-profile crouch breathing (`~60%` height of standing `idle`): grounded boots & knees stay locked immovably on the floor line (`zero wobble/sliding`), shoulders/ribcage lift and settle subtly by `1–2 px`, tunic folds relax gently, and the tattered crimson scarf trails softly behind the low back in a gentle ground-level draft.

---

## Frame-by-Frame Breakdown (10 Frames, `5 × 2` Grid)

### Row 1 (`R1C1`–`R1C5`: Low Rest → Calm Inhale Lift)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Low Neutral (`Matches Crouch 06`) | Tucked compact crouched posture (`chest tilted ~15° forward`), determined eyes locked right | Front near boot flat ahead under bent knee; rear knee low behind with boot resting neatly on ball/toe (`floor baseline fixed`) | Empty gloved hands braced low near knees/belt; coat hem drapes close to thighs; scarf tails rest softly down-left clear of floor |
| **02** | `R1C2` | Early Inhale 1 | Subtle ribcage expansion upward (`~1 px` rise across shoulders/collar) | Legs rock-steady (`boots immovable on floor line`) | Fingerless-gloved wrists relax infinitesimally outward; inner curve of crimson scarf tails lifts smoothly |
| **03** | `R1C3` | Mid Inhale 2 | Shoulders & back expand gently upward (`+1.5 px` crown poise); chin steady right | Tight crouch knee poise steady; zero jitter in boot outlines | Forearms lift fractionally with shoulders; gentle low breeze ripples down middle of frayed red tails |
| **04** | `R1C4` | Peak Breath Hold | Peak quiet crouch inhale (`slightly taller crouched torso clearance, still clearly < 62% height`) | Both boots anchored cleanly; trailing calf steady | Coat skirt widens slightly by `~1 px`; crimson scarf tails crest gently slightly off back |
| **05** | `R1C5` | Crest Wave | Holds top of breath calmly (`alert poised vigilance`) | Stationary crouched boot base | Soft wave travels smoothly out to tattered lower/upper scarf ends |

### Row 2 (`R2C1`–`R2C5`: Calm Exhale → Quiet Blink / Return Loop)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **06** | `R2C1` | Early Exhale | Ribcage & shoulders begin settling gently back down (`~1 px` drop) | Rock-solid grounded crouch legs (`no sliding`) | Elbows pull softly closer beside bent knees; scarf tails begin dipping lightly downward |
| **07** | `R2C2` | Mid Exhale & Eye Blink | Chest settles softly; **upper eyelid drops halfway/closed in a calm quick blink** (`optional crisp detail`) | Grounded low legs fixed cleanly | Hands ease subtly near lower thighs; crimson scarf drops smoothly closer behind coat hem |
| **08** | `R2C3` | Quiet Exhale Low | Bottom of breath (`eyes open brightly back up`); relaxed calm low stance | Boots rooted on exact Frame 01 footprint | Shoulders settled cleanly; tattered scarf tips hover gently clear of ground |
| **09** | `R2C4` | Subtle Rebound | Faint early inhale impulse returning chest gently upward | Unchanging low crouch leg posture | Coat pleats & scarf collar recover smoothly toward resting line |
| **10** | `R2C5` | Loop Bridge | Aligned 100% cleanly with Frame 01 head height, knees, hands, and boots | Identical grounded crouch footprint | Scarf drape settles cleanly into Frame 01 starting breeze angle |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `13-crouch` final pose if generated).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: steady compact low-crouch breathing loop with natural eye blink, 10 frames, played left to right (top to bottom if multi-row):
  1–5 Calm Low Inhale: grounded compact ~60% crouch with immovable boots on 80% floor line, gentle +1–2 px ribcage/shoulder inhale lift and soft breeze across resting two tattered crimson scarf tails and flared navy tunic skirt.
  6–10 Calm Exhale & Blink: gentle chest settle down with quick natural closed-eye blink on Frame 7 -> smooth rebound returning identically to Frame 1.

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

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand stays poised gripping the steel sword held level backward-horizontally just clear above the floor behind his hip throughout every frame."`

# 02 — Walk Animation (`walk`)

| Property | Value |
|---|---|
| **Status** | **Installed** — [walk.png](../../../assets/sprites/player/walk.png) (`public/assets/sprites/player-zero-walk-1792x768.png`) |
| **Frames / Grid** | `21` active frames (`7 columns × 3 rows`), uniform `256 × 256 px` cells (`1792 × 768 px`) *(curated from `24` raw frames with 3 deep lunge outliers removed)* |
| **Playback** | `12 fps`, Loop: `Yes` (Continuous forward stride loop) |
| **Facing / Form** | Three-quarter front-right facing right, **Form B (Armed — Sword held angled down-right in right hand)** |
| **Primary References** | [idle.png](../../../assets/sprites/player/idle.png), [character-design.png](../../../assets/characters/player/reference/character-design.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Controlled tactical march leaning slightly forward (`~5°–8°` upright lean), maintaining identical head-to-boot character scale (`~194–202 px` in `256 × 256` cell) to installed `idle.png`, keeping all boots flat-grounded along one floor line (`y = 247` in cell) with natural vertical stride cadence (`down → pass → high → contact`), and free crimson scarf trail undulating smoothly.
- **Note on Installed 21 Frames:** Frames correspond left-to-right to the 21 clean upright frames kept from [04_walk_sheet_uploaded_raw.png](../../../character_raw_art/player/player_reference/04_walk_sheet_uploaded_raw.png) (skipping overly low crouch-lunge frames so chest/head height stays cohesive).

---

## Frame-by-Frame Breakdown (21 Active Frames, `7 × 3` Grid)

### Row 1 (`R1C1`–`R1C7`: Contact A → Weight Pass → Mid-Cycle Transition)
| Frame | Cell | Raw Src | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|---|
| **01** | `R1C1` | `W01` | Stride Contact A | Upright forward march lean, eyes locked right | Near leg reaches forward cleanly with toe/heel strike; far boot extends back on toes | Left empty arm swings forward near belt level; right sword arm angled back-down; scarf ripples backward |
| **02** | `R1C2` | `W02` | Down Absorb A | Slight knee cushion, chest steady | Near foot plants flat ahead taking weight; far boot peels heel behind | Left hand pulls back slightly toward thigh; sword steady down-right; scarf drops slightly |
| **03** | `R1C3` | `W03` | Early Pass A | Torso rises smoothly above planted near boot | Near leg nearly vertical under hips; far leg bends lifting clear behind | Left arm drops near side; sword stays cleared behind hip; scarf curls upward smoothly |
| **04** | `R1C4` | `W06` | Transition Rise | Chest tall (`~199 px`), crisp alert silhouette | Supporting leg firmly grounded; opposite foot glides smoothly past ankle | Arms balanced beside hips; scarf tails flow cleanly behind collar |
| **05** | `R1C5` | `W07` | Opposite Reach | Upright brisk poise, gentle shoulder twist | Near boot steps forward cleanly while trailing dark boot reaches behind | Empty arm trails/swings naturally; sword blade clears front leg |
| **06** | `R1C6` | `W08` | Down Cushion B | Slight settle into mid-step support | Planted forward boot supports torso; back calf bent smoothly upward | Left arm pivots toward waist; sword steady; crimson tails ripple outward |
| **07** | `R1C7` | `W09` | Mid-Pass Upright | Tallest upright passing silhouette | Weight leg straight vertical; opposite leg tucked beside knee in mid-pass | Arms relaxed close to tunic; scarf curls dynamically behind back |

### Row 2 (`R2C1`–`R2C7`: Far-Step Extension → Second Cycle Cadence)
| Frame | Cell | Raw Src | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|---|
| **08** | `R2C1` | `W10` | Pass Extension | Smooth forward gaze, chest tall | Vertical stance leg drives body ahead; swinging boot glides forward cleanly | Arms begin counter-swing; scarf tails trail gracefully down-left |
| **09** | `R2C2` | `W11` | Reach Extended 2 | Balanced slight forward torso lean | Lead boot extends ahead ready for heel plant; back leg trails long on toes | Empty left hand reaches forward; right sword hand angled cleanly back |
| **10** | `R2C3` | `W12` | High Contact 2 | Wide crisp silhouette stride | Front boot heel touches down ahead; trailing ankle extended cleanly behind | Left hand forward, sword back; crimson scarf fans horizontally outward |
| **11** | `R2C4` | `W13` | Stride Contact 3 | Matching upright head alignment | Wide open stride with flat/heel contact ahead and push-off boot behind | Sword clears front shin; empty arm steady forward; tails whip softly |
| **12** | `R2C5` | `W14` | Absorb Cushion 3 | Subtle soft weight drop onto lead foot | Front knee flexes softly; trailing heel peels from ground | Left arm descends toward belt; sword blade lowers steadily |
| **13** | `R2C6` | `W15` | Lift Passing 3 | Body rises cleanly over lead ankle | Planted leg tall; back boot sweeps forward bent at knee | Left arm sweeps beside hip; crimson scarf arcs gracefully |
| **14** | `R2C7` | `W16` | Lean Drive Pass | Forward lean drive into second step (`~5°` brisk march) | Knees bent powerfully mid-step transfer (`both boots grounded/gliding low`) | Sword arm drawn taut beside hip; scarf tails flutter backward |

### Row 3 (`R3C1`–`R3C7`: Final Cadence Pass → Loop Bridge to Frame 01)
| Frame | Cell | Raw Src | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|---|
| **15** | `R3C1` | `W18` | Upward Recover | Chest lifts cleanly back upright | Lead boot plants beneath torso as trailing leg swings past | Left arm eases forward; tunic skirt sways slightly backward |
| **16** | `R3C2` | `W19` | Late Reach | Tall poised upper torso, chin steady | Near boot presses forward flat; trailing boot extends cleanly behind | Empty hand swings ahead of waist; sword angled cleanly backward |
| **17** | `R3C3` | `W20` | Crisp Pass | Smooth weight transfer over grounded leg | Stance leg straight; passing boot swings close by mid-shin | Arms close to waist clearance; scarf tail upper fold lifts |
| **18** | `R3C4` | `W21` | Peak Passing | Highest upright head position in cycle | Vertical standing leg; opposite thigh lifts slightly forward behind blade | Subtle shoulder twist; tails billow slightly upward |
| **19** | `R3C5` | `W22` | Early Swing | Torso pitches gently forward into reach | Back leg straightens behind while front boot lowers smoothly ahead | Empty arm swings forward; sword braces calmly beside hip |
| **20** | `R3C6` | `W23` | Wide Stride A2 | Balanced forward momentum stride | Front boot extends forward reaching floor; trailing toe pushes back | Full clean open arm-and-leg silhouette; scarf streams smoothly back |
| **21** | `R3C7` | `W24` | Loop Bridge | Final bridge frame aligned identically to Frame 01 cadence | Front heel touching down, rear foot pushing off (`seamless wrap into Frame 01`) | Arms, sword angle, and trailing scarf flow smoothly back into Frame 01 |

---

## Copy-Paste Sprite Sheet Generation Prompt *(True 2-Step Cycle Template if Re-Authoring Unarmed or Fresh Sheet)*

*If regenerating a fresh balanced 2-step `walk` sheet (12 frames `6 × 2` or 24 frames `6 × 4`), attach `assets/characters/player/reference/character-design.png` + `assets/sprites/player/idle.png`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.
- Keep walk stride clearly alternating left-right legs (Step A vs Step B); tiny heel dust wisps stay strictly beside boots inside 70% bounds.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, repeating same leg in both halves.
```

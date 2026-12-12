# 07 — Falling Animation (`falling` / `fall`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `fall` currently uses static placeholder `[neutral[0]]` in [player-animations.js](../../../src/player-animations.js#L68))* |
| **Frames / Grid** | `10` frames (`5 columns × 2 rows`), uniform `256 × 256 px` cells (`1280 × 512 px`) |
| **Playback** | `12 fps`, Loop: `Yes` *(transition into looping plummet)* |
| **Facing / Form** | Three-quarter / side-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [06-jump-loop.md](./06-jump-loop.md) |

---

## Motion Arc & Quality Goals
- **Core Action:** Readable high-velocity downward fall — body slightly extended vertically with arms raised diagonally outward/upward for aerial stability, flared tunic hem billowing **upward**, hair spikes fluttering up slightly against rushing air, and **both tattered crimson scarf tails streaming nearly straight upward-left (`~60°–75°` above shoulders)**.
- **Readable Loop (`Frames 05–10`):** Frames `01–04` kick cleanly from apex into downward dive, and `05–10` flutter smoothly in terminal fall so the player sees clear wind tension without chaotic limb snapping.

---

## Frame-by-Frame Breakdown (10 Frames, `5 × 2` Grid)

### Row 1 (`R1C1`–`R1C5`: Gravity Catch → Entering Downward Plunge)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Coat & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Descent Entry | Torso leaves apex hover (`subtle ~5° forward-downward lean`), eyes tracking ground below-right | Knees loosen cleanly out of tight jump tuck; front boot drops slightly below rear | Arms drift smoothly outward/upward to chest height; tunic hem flares up gently; scarf whips upward behind shoulder (`~30°` above neck) |
| **02** | `R1C2` | Accelerating Drop 1 | Upright poised downward posture, chin tilted down slightly (`eyes alert`) | Legs extend staggered downward cleanly — front knee slightly bent ahead, rear leg extended lower | Forearms lift toward shoulder height (`~110°`); coat skirt lifts outward/upward; red tails climb steeply (`~45°`) |
| **03** | `R1C3` | Accelerating Drop 2 | Hair bangs and crown tufts lift subtly from upward rush of air | Front leg hangs ready for potential landing absorb; back boot trails slightly higher | Elbows raised calmly above belt line, hands open in fingerless gloves; scarf tails whip steeply upward (`~60°`) |
| **04** | `R1C4` | Terminal Entry | Full upright downward dive posture; crisp dark outline & open silhouette | Staggered legs reach down smoothly (`both boots tilted slightly toes-down`) | Tunic skirt flaps continuously upward around waist/belt buckle; crimson tails stream almost straight up-left (`~70°`) |
| **05** | `R1C5` | Fall Loop 1 (Flutter) | Consistent steady plunge posture (core chest X/Y anchored smoothly) | Front knee subtly bent shock-ready, rear boot slightly lower | Arms poised diagonally high (`~45°` above shoulders); first upward traveling flutter ripples through both high red scarf tails |

### Row 2 (`R2C1`–`R2C5`: Sustained Downward Fall Flutter Loop)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Coat & Scarf |
|---:|---|---|---|---|---|
| **06** | `R2C1` | Fall Loop 2 | Upward wind gently lifts cheek bangs & crown spikes slightly | Legs maintain poised downward readiness (`1–2 px` micro wind bounce only`) | Arms hold poised open-V balance (`left higher, right slightly back`); upper scarf edge billows tightly upward |
| **07** | `R2C2` | Fall Loop 3 | Torso steady; tunic hem ripples strongly upward showing rushing air | Front calf lowers subtly toward impact prep; rear ankle flexes softly | Left fingers spread lightly; S-wave ripple hits tattered ends of scarf streaming steeply upward (`~75°`) |
| **08** | `R2C3` | Fall Loop 4 | Determined brow, steady gaze angled down-right | Staggered boots remain crisp and readable below fluttering coat hem | Coat hem settles 1 px then lifts; lower frayed tail separates cleanly beside upper tail in wind |
| **09** | `R2C4` | Fall Loop 5 | Smooth steady plunge stance (`no body shake/teleport`) | Lead boot slightly flexed; trailing boot aligned neatly underneath | Arms flutter minimally by `1–2 px` matching fast wind; crest reaches high scarf tips |
| **10** | `R2C5` | Fall Loop Bridge | Pose and tunic/scarf curve align seamlessly back to Frame 05 (or Frame 01 cycle) | Clean downward shock-ready leg stance | Both tattered crimson tails whip cleanly back into Frame 05/01 wind wave |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (plus `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: steep high-velocity downward fall loop with upward-streaming hair and air-rush lines, 10 frames, played left to right (top to bottom if multi-row):
  1–4 Dive Entry: torso alert leaning barely forward watching below-right, arms raise diagonally up for air stability as two tattered crimson scarf tails and flared navy tunic skirt sweep steeply upward-left (~30° -> ~70°) and crisp vertical air-rush lines form inside cell bounds.
  5–10 Terminal Fall Loop: staggered shock-ready bent knees underneath upturned tunic/jacket hem while two tattered crimson scarf tails and flared navy tunic skirt stream steeply ~75° upward-left flanked by repeating crisp vertical wind-rush lines tightly inside middle 70% padding, looping smoothly Frame 10 -> Frame 5.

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
- Use the same pivot in every frame. Anchor chest/pelvis center consistently at cell center (X center, Y center) with ample headroom for upward-whipping hair/tails.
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

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand holds the steel sword braced diagonally upward/backward clear of the upturned tunic skirt while empty left arm balances outward-upward."`

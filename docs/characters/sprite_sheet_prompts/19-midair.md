# 19 — Midair Apex & Air Control Animation (`midair`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `midair` in [player-animations.js](../../../src/player-animations.js#L67) currently uses a placeholder copy of Fall `[5 × 2]` — plays near top of a jump when `|velocityY| < 120`)* |
| **Frames / Grid** | `10` frames (`5 columns × 2 rows`), uniform cells (`5 × 2` matching live `niro-midair-5x2.png` `1390 × 820 px` / `278 × 410 px` or packed `256 × 256 px` cells) |
| **Playback** | `12 fps`, Loop: `Yes` *(buoyant zero-gravity hang transitioning between Jump Ascent and Fall)* |
| **Facing / Form** | Three-quarter / side-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below matching live `Character_idle_sprite_sheet_6x4.png` / `attack`)* |
| **Primary References** | [Character_idle_sprite_sheet_6x4.png](../../../assets/character_01/reference/Character_idle_sprite_sheet_6x4.png), [Character_fall_sprite_sheet_5x2.png](../../../assets/character_01/reference/Character_fall_sprite_sheet_5x2.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Distinctly **weightless near-apex suspension** (NOT heavy downward plunging like `fall` and NOT steep stretched takeoff like `jump`): torso hangs neutrally centered with only `1–2 px` gentle float, lead knee bent comfortably at `~40°` with rear boot tucked smoothly slightly lower, arms extended relaxed at mid-chest balance for air steering, tunic hem hovering lightly outward, and crimson scarf tails sweeping **horizontally back (`~0°` to `+10°`)** in a smooth continuous wave (clearly bridging `jump` ascent into `fall`!).
- **Integrated Air Control VFX:** Subtle delicate crisp **hand-drawn ivory-white & pale-turquoise curling apex breeze wisps (`#FFF8E7` / `#36C5C0`)** orbiting softly around his billowing scarf tips and under boots — weightless and never obscuring torso or eyes.

---

## Frame-by-Frame Breakdown (10 Frames, `5 × 2` Grid)

### Row 1 (`R1C1`–`R1C5`: Buoyant Hover Rise → Scarf Horizontal Wave Crest)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Coat & Breeze VFX |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Apex Entry | Centered neutral upright 3/4 torso; sharp determined eyes scanning down-right | Lead knee tucked forward (`~40°`), trailing leg relaxed slightly lower behind | Arms held evenly wide at rib/shoulder balance; crimson tails flutter horizontally behind collar; thin faint turquoise-ivory breeze curl near scarf tips |
| **02** | `R1C2` | Weightless Lift 1 | Torso hovers `+1 px` softly higher; bangs & top crown spikes fluff lightly upward | Front calf hangs slightly higher cleanly (`no downward stomp`) | Far arm rises smoothly a fraction; first horizontal S-wave crest lifts the inner half of both frayed crimson tails |
| **03** | `R1C3` | Weightless Lift 2 | Peak airy lightness; high chest poise; subtle open coat skirt lift | Both knees stay cleanly staggered in balanced aerial silhouette | Left & right fingerless-gloved hands spread softly for air control; S-wave drives neatly through scarf midsection beside thin curling wind ribbon |
| **04** | `R1C4` | Apex Crest Peak | Calm hovering stillness (`chin level`, hair bangs hovering softly up) | Front boot toe tilts softly down while rear knee stays poised slightly behind | Tunic flare gently hovers at peak width; both scarf tails stretch wide & crest faintly `~10°` upward-left trailing crisp thin ivory breeze wisps |
| **05** | `R1C5` | Turnover Hold | Micro `~2°` forward balance poise as zero-gravity pause crests | Front shin relaxes subtly lower preparing easy air transition | Arms float lightly inward `~1 px`; horizontal air ripple slips toward trailing torn scarf tips (`faint turquoise wisp fading clean`) |

### Row 2 (`R2C1`–`R2C5`: Gentle Hang Drift → Seamless Apex Return)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Coat & Breeze VFX |
|---:|---|---|---|---|---|
| **06** | `R2C1` | Soft Drift Down 1 | Torso settles gently down `-1 px` (`calm weightless suspension`) | Staggered legs subtly shift counterbalance (`back thigh lifts ~1 px slightly`) | Shoulders relax neatly away from neck; second continuous horizontal wave forms at scarf collar |
| **07** | `R2C2` | Soft Drift Down 2 | Head steady facing right; bright crisp eye highlight | Boots hang balanced clear below flared coat hem (`sharp readable boot cuffs`) | Right wrist lowers smoothly beside hip/belt; upper crimson tail curls smoothly while lower tail dips beneath beside tiny faint air ribbon |
| **08** | `R2C3` | Air Rebound 1 | Torso eases back up `+0.5 px` maintaining rock-steady aerial loop anchor | Lead knee raises calmly back toward Frame 01 height | Coat pleats ripple backward smoothly; mid-tail S-curve reaches halfway back along scarf |
| **09** | `R2C4` | Air Rebound 2 | Chest poised balanced at neutral apex level; hair spikes settle crisply | Both knees match Frame 01 staggered readiness cleanly | Arms return softly toward exact Frame 01 open air-balance spread; subtle ivory breeze curl wraps near scarf ends |
| **10** | `R2C5` | Loop Bridge | Alignment, head X/Y center, tunic hem & limb silhouette match Frame 01 seamlessly | Identical Frame 01 staggered leg pose | Scarf tails sweep smoothly back into Frame 01 horizontal wave entry |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_01/reference/Character_idle_sprite_sheet_6x4.png` and `assets/character_01/reference/Character_fall_sprite_sheet_5x2.png` (contrast as slower/horizontal apex float rather than steep downward fall!).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: buoyant zero-gravity midair apex hover loop with subtle curving breeze wisps, 10 frames, played left to right (top to bottom if multi-row):
  1–5 Apex Hang & Wave: centered upright mid-air posture (front knee softly bent ~40°, back boot relaxed lower, arms open balanced at ribs), trailing two tattered crimson scarf tails and flared navy tunic skirt streaming nearly horizontal (~0°–10°) alongside subtle delicate ivory-turquoise breeze curls strictly inside cell padding (distinct from steep downward Fall!).
  6–10 Weightless Drift & Return: ~1–2 px gentle hang settle -> continuous secondary tail ripple -> clean bridge into Frame 1 pose & breeze alignment.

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
- Use the same pivot in every frame. Anchor body chest/hips center consistently at cell center (X center, Y center) inside middle 70% bounds.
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, heavy vertical plummet lines.
```

> **Armed Match Swap Line (if matching installed armed `idle.png` / `walk.png` / `attack`):** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand holds the steel sword poised steadily down-right/backward clear of thighs and tunic hem throughout every midair float frame while empty left arm balances wide at chest level."`

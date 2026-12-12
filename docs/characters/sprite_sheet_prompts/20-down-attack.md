# 20 — Downward / Pogo Air Attack Animation (`downAttack`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `downAttack` in [player-animations.js](../../../src/player-animations.js#L122) currently uses a placeholder copy of Attack `[5 × 2]` — triggers when attacking while holding Down or airborne falling)* |
| **Frames / Grid** | `10` frames (`5 columns × 2 rows`), uniform cells (`5 × 2` matching live `niro-downattack-5x2.png` `1770 × 880 px` / `354 × 440 px` or uniform square cells) |
| **Playback** | `20 fps` (`0.50 s` snappy aerial tuck wind-up → sweeping downward crescent slash → crisp air recovery), Loop: `No` *(one-shot)* |
| **Facing / Form** | Three-quarter / side-right airborne attack looking downward-right, **Form B (ARMED — Sword)** |
| **Primary References** | [Character_attack_sprite_sheet_5x2.png](../../../assets/character_01/reference/Character_attack_sprite_sheet_5x2.png), [Character_idle_sprite_sheet_6x4.png](../../../assets/character_01/reference/Character_idle_sprite_sheet_6x4.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Iconic *Hollow Knight / Silksong* downward aerial **pogo cleave**: Niro sharply tucks his knees up tightly to his chest (`Frames 01–02`) while coiling both shoulders back/up to cock his steel sword cleanly clear behind his shoulder → whips the sword in a **bold vertical/downward-arcing sweep completely beneath his tucked boots (`Frames 03–06`, peak hit directly under his body)** → recoils smoothly upward (`Frames 07–10`) ready for bounce or fall transition!
- **Signature Downward Crescent Slash VFX:** Match the exact vibrant white-ivory & luminous turquoise cel slash aesthetic of [Character_attack_sprite_sheet_5x2.png](../../../assets/character_01/reference/Character_attack_sprite_sheet_5x2.png), rotated cleanly into a **wide downward-cupped U-shaped / semi-circular SLASH ARC beneath his boots & tucked torso** (`#FFF8E7` bright core + `#36C5C0` crisp turquoise rim + tiny sharp spark shards)! Keep plenty of lower cell padding so the downward arc never gets clipped at cell bottom!

---

## Frame-by-Frame Breakdown (10 Frames, `5 × 2` Grid)

### Row 1 (`R1C1`–`R1C5`: Tight Aerial Tuck Wind-Up → **Downward Crescent Cleave Hit!**)
| Frame | Cell | Phase | Body & Head | Tucked Aerial Legs | Sword & Downward Slash VFX |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Quick Air Tuck | Airborne torso pitches `~15°` forward-downward looking fiercely down below feet | Both knees snap crisply upward toward waist/chest height (`compact aerial tuck`) | Right hand whips sword up beside chest/right shoulder (`blade pointing back-upward ~60°`), faint pale-turquoise charge glint on steel edge; left arm raises for twist; scarf flares up-left |
| **02** | `R1C2` | Full Down-Coil | Tightest aerial tuck (`torso hunched ~25° forward`), determined brow locked below | Heels pulled high compactly under hips leaving open downward cleave lane below body | Sword cocked high back over front shoulder ready to slam straight down (`bright glint shimmer on gold guard`); flared coat & red tails float upward cleanly |
| **03** | `R1C3` | Downward Whip Start | Shoulders violently twist downward (`right shoulder driving fast toward floor`), hair rushing upward slightly | Knees hold high tucked cleanly out of blade swing path (`clear downward lane!`) | Right arm whips sword rapidly downward past front thigh (`trailing an emerging bright white-turquoise curved arc ribbon descending diagonally ahead`) |
| **04** | `R1C4` | **PEAK POGO HIT!** | Explosive aerial snap (`chest tilted ~30° forward`, fierce action cry/glare downward) | Both boots bent high & clear tightly above sword plane (`pogo spring readiness`) | Right arm reaches straight down/forward-down aiming blade directly underneath boots — **BOLD razor-sharp upward-curved U/crescent DOWNWARD SLASH ARC (`#FFF8E7` core + `#36C5C0` glowing turquoise aura + 4–5 crisp impact sparks) spanning squarely below his boots!** Left arm thrown up-back for counterbalance! |
| **05** | `R1C5` | Sweep Follow-Through | Momentum carries arm cleanly backward-left beneath hips; torso starts straightening slightly | Tucked knees begin relaxing down fractionally smoothly | Steel sword sweeps completely past bottom vertical pointing back-down behind calf; wide **crescent downward slash trail fractures cleanly into sharp tapering energy ribbons & fading turquoise shards** beneath soles; scarf whips high upward! |

### Row 2 (`R2C1`–`R2C5`: Momentum Dissipate → Clean Aerial Recovery)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Sword, Recovery & VFX Fade |
|---:|---|---|---|---|---|
| **06** | `R2C1` | Low Sweep Decel | Chest lifts out of steep forward lunge back toward neutral aerial alignment | Knees unwind comfortably half-way toward staggered midair stance | Sword carries behind left/rear leg (`thin wispy turquoise trail ribbons fading off trailing tip below boots`); scarf crests behind neck |
| **07** | `R2C2` | Air Recoil | Upright alert airborne posture returning cleanly (`eyes forward/down-right`) | Staggered bent knees settle smoothly back below hips | Right elbow bends pulling steel sword neatly back outward-right at hip clearance (`slash trail fully dissipated`); left arm opens softly forward |
| **08** | `R2C3` | Guard Reset | Centered balanced aerial silhouette matching midair/fall transition readiness | Lead knee subtly forward, back boot relaxed slightly lower | Sword returns calmly to classic angled down-right diagonal grip; tunic skirt billows lightly outward |
| **09** | `R2C4` | Aerial Settle | Calm focused airborne poise facing 3/4 right | Balanced shock-ready aerial boots clear of tunic | Sword poised down-right cleanly; tattered crimson tails flow smoothly behind shoulders (`~25°`) |
| **10** | `R2C5` | Transition Ready | Exact upright airborne stance ready to hand cleanly off into `fall`, `midair`, or `land` | Ground-ready staggered aerial legs | Clean steel sword down-right (or smooth guard settle), zero lingering VFX sparks |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/character_01/reference/Character_attack_sprite_sheet_5x2.png` (to lock exact slash arc style & colors!) and `assets/character_01/reference/Character_idle_sprite_sheet_6x4.png`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; gripping straight double-edged steel sword (#B7B5B5 blade, #37373E fuller, antique gold crossguard & diamond pommel #BB804F) in his right hand
ANIMATION: aerial downward pogo attack slash with wide under-boot crescent arc VFX, 10 frames, played left to right (top to bottom if multi-row):
  1–2 Air Knee Tuck Coil: airborne (no floor contact!) draws both knees sharply up toward chest leaving clear attack room beneath soles while strike arm cocks back over shoulder with bright charging spark.
  3 Downward Whip: torso & strike arm whip rapidly downward trailing an emerging white-turquoise curved arc.
  4–5 PEAK DOWNWARD SLASH HIT: while knees hold tucked compactly high, steel sword slashes vertically underneath tucked boots directly underneath soles — framed cleanly under boots by a BOLD, sharp concave crescent SLASH ARC (#FFF8E7 core + vibrant accent rim + crisp impact sparks) tapering into dissipating trails (keep whole character slightly lifted above cell middle-low so bottom slash crescent keeps 15% bottom margin cleanly!).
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
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, floor line, ground bricks.
```

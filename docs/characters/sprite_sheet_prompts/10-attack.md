# 10 — Attack Animation (`attack`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `attack` currently uses placeholder rowFrames `9` frames in [player-animations.js](../../../src/player-animations.js#L70))* |
| **Frames / Grid** | `10` frames (`5 columns × 2 rows`), uniform `256 × 256 px` cells (`1280 × 512 px`) |
| **Playback** | `20 fps` (`0.50 s` snappy wind-up + wide horizontal slash + crisp follow-through), Loop: `No` |
| **Facing / Form** | Three-quarter / side-right facing right, **Form B (ARMED — Combat)** |
| **Primary References** | [01_master_reference_sword.png](../../../character_raw_art/player/player_reference/01_master_reference_sword.png), [character-design.png](../../../assets/characters/player/reference/character-design.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Snappy 2D action-platformer forward horizontal sword slash (`0.10 s` crisp wind-up → `0.10 s` explosive full-reach strike → `0.30 s` weighted follow-through & guard recovery).
- **Anatomy, Sword & Iconic Crescent Slash VFX:** Both shoulder turn (`torso twisting openly from back wind-up into full profile lunge`) and trailing left arm counter-balance drive a powerful slash, crowned by a **bold, razor-sharp hand-drawn 2D crescent SLASH ARC (`Hollow Knight / Silksong` clarity)** whipping across `Frames 03–06`: crisp luminous white-ivory core (`#FFF8E7`) edged with vibrant turquoise (`#36C5C0`) & pale antique gold accents, framing the steel sword without erasing the character's arm, face, or steel blade edge! Keep horizontal cell padding generous so the forward slash crescent never clips the right cell border!

---

## Frame-by-Frame Breakdown (10 Frames, `5 × 2` Grid)

### Row 1 (`R1C1`–`R1C5`: Quick Coil Wind-Up → Full Forward Lunge Strike)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Quick Twist Coil 1 | Torso coils cleanly back slightly right-shoulder-first (`~15°` twist away), fierce eyes locked right | Front knee unlocks bending slightly; weight shifts gently toward trailing leg | Right hand raises gold-hilted sword up behind right shoulder; left gloved hand lifts forward across waist as guard; scarf twitches backward |
| **02** | `R1C2` | Full Wind-Up Cock | Upper body coiled back taut (`ready to snap`), chin tucked slightly behind left shoulder | Coiled stance: back knee loaded, front boot ready to step cleanly forward into lunge | Sword cocked high back behind shoulder (`blade tilted cleanly backward-up at ~45° clear of hair/neck`) with a subtle sharp **ivory-turquoise energy glint at sword guard/edge**; left arm guides ahead; scarf pulls slightly around collar |
| **03** | `R1C3` | Early Snap Lunging | Shoulders whip powerfully forward rotating chest open toward viewer/right | Front near leg drives forward stepping into strong combat lunge; rear boot braces pushing hard off toe | Right forearm lashes downward-forward whipping sword horizontally ahead; a **bright emerging crescent blade-trail arc** blooms smoothly behind the accelerating tip; left arm pulls back; scarf snaps back |
| **04** | `R1C4` | Strike Extension (**Slash Peak!**) | Full forward lunge leaning `~20°` ahead over bent front knee, jaw set fiercely | Wide grounded lunge stance (`front knee ~75°`, trailing leg stretched straight back planted cleanly`) | Right arm extended straight forward holding steel blade pointing right — **BOLD, razor-sharp sweeping white-ivory & luminous turquoise crescent SLASH ARC ribbon flaring outward ahead/around the strike** with sharp tapering upper/lower tips and tiny crisp impact sparks; subtle ground scuff dust behind rear push toe! |
| **05** | `R1C5` | Follow-Through Sweep | Torso carries past center smoothly (`slight chest twist left toward viewer-front edge`) | Lunge holds firmly rooted on floor line (`no foot drift`) | Sword sweeps across centerline angling downward-forward; the **wide crescent slash trail splits into sharp tapering dissipating energy ribbons & embers** trailing the descending arc; scarf crests brightly |

### Row 2 (`R2C1`–`R2C5`: Momentum Settle → Clean Combat Guard Recovery)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|
| **06** | `R2C1` | Low Sweep Decel | Weight settles comfortably onto front knee as torso stops rotating | Firm wide combat stance holding ground | Sword crosses low diagonally down-forward across knees (`fine fading turquoise-ivory after-ribbon wisps trailing blade tip`); left arm relaxes closer to torso; crimson tails ripple back |
| **07** | `R2C2` | Recoil Arrest | Chest pulls smoothly upright (`releasing forward lunge lean cleanly`) | Front boot pushes gently bringing weight neatly centered between legs | Right elbow bends lifting sword neatly back outside hip clear of legs; left hand drops casually toward waist; scarf tails drift downward |
| **08** | `R2C3` | Step Back Recover | Upright `~4.2`-head heroic posture returning cleanly facing right | Front leg steps subtly narrower back toward balanced standing stance (`still grounded cleanly`) | Sword angle returns smoothly toward familiar down-right diagonal guard (`~40°` below hip); left fingers uncurl smoothly |
| **09** | `R2C4` | Guard Re-Settle | Chest and head centered upright facing three-quarter right (`matching idle alignment`) | Symmetrical shoulder-width boots planted cleanly | Sword held poised at classic down-right diagonal; tunic hem settles inward; scarf softens downward (`~45°`) |
| **10** | `R2C5` | Return Idle | Ready stance 100% matched to [idle.png](../../../assets/sprites/player/idle.png) Frame 01 pose & grip | Planted rest stance | Clean classic sword angle down-right, empty left hand relaxed, crimson tails calmly trailing behind |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `character_raw_art/player/player_reference/01_master_reference_sword.png` and `assets/characters/player/reference/character-design.png`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; gripping straight double-edged steel sword (#B7B5B5 blade, #37373E fuller, antique gold crossguard & diamond pommel #BB804F) in his right hand
ANIMATION: snappy forward horizontal combat slash with sweeping crescent arc VFX and recovery, 10 frames, played left to right (top to bottom if multi-row):
  1–2 Quick Wind-Up Coil: torso twists coiled ~15° back loading strike behind shoulder with subtle ivory-turquoise charge gleam.
  3 Snap Whip: chest rotates explosively forward stepping front boot into wide lunge (tiny heel scuff wisp) while steel sword cleaves launch an emerging crescent ribbon.
  4 PEAK STRIKE HIT: full forward combat lunge framed in front of strike reach by a crisp sweeping white-ivory & radiant turquoise-gold crescent SLASH ARC + sharp impact sparks (scale pose so character + entire forward crescent fit completely inside middle 70% of cell with 15% right margin!)
  5–6 Follow-Through Decel: strike carries cleanly downward across centerline as crescent arc splits into tapering fading ribbons.
  7–10 Guard Reset: steps cleanly back upright into calm ready stance.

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

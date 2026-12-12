# 01 — Idle Animation (`idle`)

| Property | Value |
|---|---|
| **Status** | **Installed** — [idle.png](../../../assets/sprites/player/idle.png) (`public/assets/sprites/player-zero-idle-1536x1024.png`) |
| **Frames / Grid** | `24` frames (`6 columns × 4 rows`), uniform `256 × 256 px` cells (`1536 × 1024 px`) |
| **Playback** | `8 fps`, Loop: `Yes` (Seamless 3-second idle cycle) |
| **Facing / Form** | Three-quarter front-right stance, **Form B (Armed — Sword held angled down-right in right hand)** |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png) (View #2 3/4 Front-Right), [01_master_reference_sword.png](../../../character_raw_art/player/player_reference/01_master_reference_sword.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Calm alert breathing with knees/boots firmly planted on one fixed ground baseline (`±0 px` foot slide), gentle chest rise/settle, subtle tunic skirt sway, and a continuous traveling wind wave flowing smoothly along the two tattered crimson scarf tails.
- **Anchor Discipline:** Boots, hips, head X-center, and sword angle stay nearly locked so looping `Frame 24 → Frame 01` reads organically with zero body bounce jitter.

---

## Frame-by-Frame Breakdown (24 Frames, Left-to-Right Top-to-Bottom)

### Row 1 (`R1C1`–`R1C6`: Calm Neutral → Scarf Breeze Build)
| Frame | Cell | Phase | Body, Legs & Head | Arms & Sword | Scarf Secondary Motion |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Rest Start | Upright balanced 3/4 stance, knees soft, boots planted shoulder-width (`#2C2424`/`#543428`), steady focused eyes right | Right hand grips gold-hilted sword (`#BB804F`) angled down-right; left gloved hand relaxed at side | Both tattered crimson tails hang naturally at `~45°` down-left |
| **02** | `R1C2` | Early Inhale 1 | Ribcage begins subtle `1 px` lift; shoulders relax slightly outward; head and boots anchored | Sword shifts barely `1 px` with shoulder breath; left fingers gently curled | Upper base of both scarf tails begins a slight upward arch near the back |
| **03** | `R1C3` | Early Inhale 2 | Chest expansion continues cleanly; tunic collar lifts fractionally | Arms hang comfortably beside torso; steady sword angle | First S-wave ripple starts lifting the lower-middle curve of the tails |
| **04** | `R1C4` | Mid Inhale | Upper chest softly elevated; tunic skirt flares slightly at hem | Sword wrist steady; empty left hand shifts slightly back with breath | Scarf tails spread further outward to the left in a catching breeze |
| **05** | `R1C5` | Building Gust | Torso near full calm inhale; chin level, hair spikes stationary | Right forearm braced cleanly; gold guard catchlight brightens | Upper tail lifts toward horizontal while lower torn tail trails underneath |
| **06** | `R1C6` | Breeze Peak 1 | Peak chest expansion held lightly; boots immovable on ground | Minimal arm lift; sword silhouette sharp and crisp | Both tails stream outward near horizontal with rippled middle wave |

### Row 2 (`R2C1`–`R2C6`: Peak Gust Hold → Early Drop)
| Frame | Cell | Phase | Body, Legs & Head | Arms & Sword | Scarf Secondary Motion |
|---:|---|---|---|---|---|
| **07** | `R2C1` | Breeze Peak 2 | Subtle torso poise at top of inhale; hair tips gently shift | Right grip firmly holds sword down-right; left arm relaxed | Tails stay fanned outward-left while ripple travels toward tips |
| **08** | `R2C2` | Gust Crest | Chest begins easing down gently; alert eyes forward | Sword lowers back by ~1 px in sync with shoulder drop | Peak horizontal extension — upper tattered tip curls slightly upward |
| **09** | `R2C3` | Crest Ripple | Smooth early exhale; shoulders settle slightly softer | Arms and sword return smoothly toward resting clearance | Mid-tail wave whips toward trailing torn edges (`longest horizontal span`) |
| **10** | `R2C4` | Breeze Ease | Mid exhale; torso lowers softly toward resting equilibrium | Left arm hangs lightly nearer thigh; sword blade steady | Tails begin dipping gracefully from horizontal as gust softens |
| **11** | `R2C5` | Scarf Drop 1 | Chest settles through neutral; knees keep grounded tension | Arms calm at sides; zero hand drift | Both tails fall back toward `~30°` angle with a smooth downward fold |
| **12** | `R2C6` | Exhale Settling | Slightly more relaxed stance as lungs empty cleanly | Wrists relaxed; sword tip points steadily down-right | Upper tail folds smoothly over lower tail descending back down |

### Row 3 (`R3C1`–`R3C6`: Relaxed Bottom Breath → Drape Sway)
| Frame | Cell | Phase | Body, Legs & Head | Arms & Sword | Scarf Secondary Motion |
|---:|---|---|---|---|---|
| **13** | `R3C1` | Calm Low | Bottom of exhale: shoulders dropped, tunic skirt drapes cleanly | Arms slightly closer to hip silhouette; blade resting steady | Tails hang steeply down-left (`~55°`), compressed cleanly against breeze lull |
| **14** | `R3C2` | Lull Hold 1 | Chest rests gently at lowest quiet breath position | Right sword arm calm; left glove fingers softly curved | Scarf rests close behind shoulder with gentle inward curve |
| **15** | `R3C3` | Lull Hold 2 | Subtle calm poise; minor tunic pleat relaxation | Minimal wrist poise; gold buckle & pommel steady | Trailing frayed tips swing gently forward toward lower tunic hem |
| **16** | `R3C4` | Quiet Pause | Deepest stillness in idle loop; grounded boot soles fixed | Arms motionless beside belt; sword steady | Tightest downward drape (`narrowest horizontal silhouette`), slight tip curl |
| **17** | `R3C5` | Soft Rebound | Faint micro-lift begins at ribcage and clavicle | Left fingers subtly loosen; sword steady | Faint new air pocket lifts inner scarf collar curve |
| **18** | `R3C6` | Breeze Return 1 | Chest lifts gently back toward rest height | Right hand brings sword back to exact Frame 01 alignment | Tails sweep slightly backward away from legs (`~45°`) |

### Row 4 (`R4C1`–`R4C6`: Rebound Settle → Seamless Loop to Frame 01)
| Frame | Cell | Phase | Body, Legs & Head | Arms & Sword | Scarf Secondary Motion |
|---:|---|---|---|---|---|
| **19** | `R4C1` | Breeze Return 2 | Torso back near neutral alert posture; hair crown settled | Balanced relaxed shoulders; sword steady at side | Tails billow softly backward as second lighter breath wave begins |
| **20** | `R4C2` | Calm Recovery 1 | Subtle upward poise; chest neutral-calm | Left arm at neutral clearance; sword steady | Upper tail rises slightly apart from lower frayed tail |
| **21** | `R4C3` | Calm Recovery 2 | Upright stance locked cleanly above boots | Shoulders and arms almost identical to neutral rest | Gently rippled `~45°` trailing drape with crisp separated torn tips |
| **22** | `R4C4` | Pre-Loop 1 | Micro breathing swell matches early buildup rhythm | Steady sword hand and relaxed left hand | Mid-tail wave transitions smoothly upward toward Frame 01 angle |
| **23** | `R4C5` | Pre-Loop 2 | Upper body aligned vertically with Frame 01 center line | Sword and belt aligned accurately to Frame 01 | Scarf collar & tails settle cleanly behind back |
| **24** | `R4C6` | Loop Bridge | Final bridge into Frame 01 — head, boots, tunic, and sword matched for seamless wrap | Identical rest grip and posture to Frame 01 | Trailing frayed crimson tails match Frame 01 starting wave |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and optionally `character_raw_art/player/player_reference/01_master_reference_sword.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; gripping straight double-edged steel sword (#B7B5B5 blade, #37373E fuller, antique gold crossguard & diamond pommel #BB804F) in his right hand
ANIMATION: calm breathing idle loop and gentle scarf/hair breeze wave, 24 frames, played left to right (top to bottom if multi-row):
  - Row 1 (1–6): 1 calm rest -> 2–3 gentle +1 px inhale chest lift -> 4–6 breeze swells lifting two tattered crimson scarf tails and flared navy tunic skirt softly outward-left.
  - Row 2 (7–12): 7–9 hold full breath with S-wave rippling smoothly down two tattered crimson scarf tails and flared navy tunic skirt -> 10–12 smooth exhale drop.
  - Row 3 (13–18): 13–16 quiet low-breath pause -> 17–18 subtle rebound lift.
  - Row 4 (19–24): 19–24 gentle recovery poise returning seamlessly to exact Frame 1 alignment and stance.

LAYOUT (strict):
- Canvas 1536x1024 px, divided into an exact grid of 6 columns x 4 rows.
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

> **Unarmed Variant Swap Note:** To render an **unarmed idle sheet** matching the strict non-combat `Form A` spec rule, replace the sword clause with `"UNARMED: BOTH hands completely empty with NO sword, hilt, or weapon anywhere; right dark fingerless-gloved hand hangs relaxed beside right hip."`

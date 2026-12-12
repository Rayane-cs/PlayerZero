# 17 — Victory / Celebration Animation (`victory`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(planned stage-clear / boss-defeat celebration flourish)* |
| **Frames / Grid** | `14` frames (`7 columns × 2 rows` zero waste, or `5 × 3` with final frame held/empty), uniform `256 × 256 px` cells (`1792 × 512 px`) |
| **Playback** | `12 fps` (`1.17 s` triumphant flourish into heroic hold), Loop: `No` *(holds final frame 14 heroically)* |
| **Facing / Form** | Three-quarter front-right heroic flourish turning slightly open toward viewer, **Form B (ARMED — Sword)** |
| **Primary References** | [01_master_reference_sword.png](../../../character_raw_art/player/player_reference/01_master_reference_sword.png), [character-design.png](../../../assets/characters/player/reference/character-design.png) (Front & 3/4 views) |

---

## Motion Arc & Quality Goals
- **Core Action:** Crisp heroic *indie adventure* triumph: guard relax (`Frame 01`) → crisp spin/flourish of the steel sword with a **graceful ivory-gold curved blade glint ribbon** (`Frames 02–05`) → **triumphant high sword raise skyward crowned with a sharp 4-point gold/white blade sparkle & light celebratory breeze ribbons around the billowing crimson scarf** (`Frames 06–09`) → poised heroic victory hold settling cleanly down (`Frames 10–14`).

---

## Frame-by-Frame Breakdown (14 Frames, `7 × 2` Grid)

### Row 1 (`R1C1`–`R1C7`: Flourish Anticipation → Heroic Skyward Raise)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Battle Rest (`Idle Match`) | Alert 3/4 stance facing right (`matches idle`), relieved calm gaze | Boots firmly grounded shoulder-width apart on floor line | Right hand holds sword down-right; left gloved hand relaxed at side; crimson tails at rest (`~45°`) |
| **02** | `R1C2` | Flourish Dip Prep | Quick light dip (`~3 px` slight knee spring bend), shoulders drop preparing upward flourish | Knees soften slightly grounded (`boots stationary`) | Right wrist rotates lifting blade gently forward-across waist; left fist lifts subtly at hip; scarf relaxes behind shoulder |
| **03** | `R1C3` | Sword Spin Sweep | Chest lifts and opens cleanly slightly more 3/4-front toward viewer (`confident slight grin`) | Front boot plants cleanly slightly ahead (`weight upright balanced`) | Right arm swings sword smoothly upward in front arc (`blade angled ~45° up-right past belt`); scarf whips slightly left from arm swing |
| **04** | `R1C4` | Rising Salute | Proud upright chest expansion (`full ~4.2-head stature`), chin lifting confidently | Grounded strong proud leg stance (`boots planted steadily`) | Right hand lifts gold guard up past chest/shoulder height (`blade pointing steeply up-right ~70°`); left hand closes warmly near belt/hip; crimson tails lift gracefully backward |
| **05** | `R1C5` | High Surge Arc | Torso tall & triumphant facing open 3/4-right, **bright determined confident smile!** | Solid upright planted boots (`exact ground baseline maintained`) | Right arm extends swiftly upward lifting sword high above right shoulder (`generous headroom needed in top cell margin!`); scarf flares wide outward-left |
| **06** | `R1C6` | **Peak Skyward Victory!** | **Heroic climax pose:** proud high chest, slight triumphant chin-up smile, hair bangs caught gently in breeze | Confident firm grounded heroic stance | **Right arm extended cleanly upward-forward holding gleaming straight steel sword skyward (`~80°` up-right)!** Left fist clenched proudly at waist/hip; double red scarf tails billow dramatically wide to the left |
| **07** | `R1C7` | Victory Hold 1 (`Wind Gust`) | Sustains proud high salute with radiant poised posture | Unmoving planted boots | Sword tip holds steady high skyward (`gleam catchlight cleanly rendered on steel edge`); S-wave gust ripples vibrantly across extended crimson scarf tails |

### Row 2 (`R2C1`–`R2C7`: Sustained Heroic Hold → Graceful Return Salute)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Sword & Scarf |
|---:|---|---|---|---|---|
| **08** | `R2C1` | Victory Hold 2 | Chest holds tall proud triumph (`1 px` breathing lift cleanly) | Grounded stable heroic stance | Sword holds steady high skyward (`no wobble`); traveling wind wave crests near frayed tips of crimson tails |
| **09** | `R2C2` | Victory Hold 3 | Head settles calmly back down level with proud warm half-smile | Grounded boots solid | Right arm holds raised triumph softly as scarf tails begin easing gracefully from peak gust down toward `~25°` |
| **10** | `R2C3` | Salute Ease Down 1 | Torso relaxes subtly into noble poised victory stance | Stationary boots | Right elbow unlocks bending gently bringing sword guard back down toward eye/shoulder level (`blade tilted ~65° up-right`); left hand relaxes beside belt |
| **11** | `R2C4` | Salute Ease Down 2 | Calm proud 3/4 stance facing right | Steady boots on floor baseline | Sword arm lowers smoothly across chest/shoulder line angling cleanly outward (`~45°` diagonal salute hold); scarf drops to smooth `~40°` wave |
| **12** | `R2C5` | Heroic Guard Rest | Upright calm noble posture (`confident warm gaze forward-right`) | Grounded neutral-wide stance | Right forearm rests sword down cleanly past hip (`poised forward-diagonal salute` or smooth return toward down-right guard); scarf settles smoothly |
| **13** | `R2C6` | Gentle Settle 1 | Slight breath settle (`chest relaxed cleanly`) | Balanced standing boots | Sword reaches familiar resting diagonal down-right (`matching idle clarity`); trailing tails soften calmly |
| **14** | `R2C7` | Final Victory Hold | **Heroic rest pose (`100% consistent with idle / turnaround`), ready to hold forever or transition cleanly** | Planted boots on ground line | Classic confident down-right sword stance, empty left gloved hand relaxed at side, crimson frayed tails calmly billowing `~45°` behind |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `character_raw_art/player/player_reference/01_master_reference_sword.png` and `assets/characters/player/reference/character-design.png`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; gripping straight double-edged steel sword (#B7B5B5 blade, #37373E fuller, antique gold crossguard & diamond pommel #BB804F) in his right hand
ANIMATION: triumphant victory flourish skyward salute with crisp sparkle gleam and celebration ribbon, 14 frames, played left to right (top to bottom if multi-row):
  1–2 Flourish Prep: upright stance -> subtle ~3 px knee spring dip.
  3–5 Rising Salute: proud open torso lifting right arm upward trailing crisp ivory-gold flourish arc.
  6–9 Peak Heroic Salute: raises gleaming steel sword skyward (~80°) with confident triumphant smile and subtle 4-point gold-white tip sparkle inside top margin (with lively waves rippling cleanly down two tattered crimson scarf tails and flared navy tunic skirt, leaving full 15% top cell padding above tip/hand!).
  10–14 Warm Return: smoothly lowers arm back into confident standing rest stance.

LAYOUT (strict):
- Canvas 1792x512 px, divided into an exact grid of 7 columns x 2 rows.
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, noisy confetti clutter, blurry lens flare.
```

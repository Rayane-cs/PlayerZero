# 16 — Defeated / Knockdown Fade Animation (`defeated` / `death`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `death` currently uses `9` frames in [player-animations.js](../../../src/player-animations.js#L73); triggered when `health === 0`)* |
| **Frames / Grid** | `16` frames (`4 columns × 4 rows`), uniform `256 × 256 px` cells (`1024 × 1024 px`) |
| **Playback** | `12 fps` (`1.33 s` tragic collapse onto ground + slow quiet fade-out), Loop: `No` *(ends empty/dissipated cleanly on final frame or holds flat fallen frame)* |
| **Facing / Form** | Right-facing impact collapsing backward onto ground (`head pointing left, boots extended right`), **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png) (All turnaround angles for coherent lying foreshortening) |

---

## Motion Arc & Quality Goals
- **Core Action:** Dramatic emotional indie-platformer defeat sequence (`*Hollow Knight*` / cinematic pixel-art clarity): heavy fatal stagger (`Frames 01–03`) → knees buckle cleanly onto the floor (`Frames 04–07`, kicking a soft **cel-shaded sandstone ground impact dust puff** along the floor on collapse) → collapse flat onto back/side with crimson scarf draping gently across chest (`Frames 08–11`) → quiet **opacity dissolve accompanied by delicate rising pale-ivory & turquoise soul/ember wisps** (`Frames 12–16`, fading cleanly away on Frame 16!).
- **Strict Silhouette Discipline:** Keep all limbs connected smoothly during collapse (`head pointing left, feet pointing right` on the floor line — wide margins needed inside `256 × 256` cells so horizontal lying silhouette never touches left or right edges!).

---

## Frame-by-Frame Breakdown (16 Frames, `4 × 4` Grid)

### Row 1 (`R1C1`–`R1C4`: Fatal Impact Shock → Knees Buckling)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Fatal Stagger | Severe hit stun: torso arches sharply back-left (`~25°`), eyes slammed shut, messy bangs shaken back | Wide staggered boots bracing desperately, rear knee flexing deep | Arms flung helplessly outward; crimson scarf snaps upward behind neck |
| **02** | `R1C2` | Equilibrium Lost | Weight tips steeply backward-left past point of recovery (`eyes tight shut, chin tilted up-left`) | Front boot slides off ground slightly as rear leg starts buckling down toward floor | Hands drop weakly slightly lower; scarf trails trailing wide upward-right |
| **03** | `R1C3` | Knees Give Way | Torso pitches heavily downward-left (`hips dropping fast toward floor line`) | Knees collapse steeply folding underneath him (`back boot heel rolling down`) | Arms swing loosely downward reaching instinctively toward ground behind hips; scarf floats up behind shoulders |
| **04** | `R1C4` | Knee Drop Hit | Front/rear knees touch/drop past shin height (`body collapsing smoothly toward left`) | Rear shin & boot buckle flat back against ground line (`head now ~half standing height`) | Right/left hand stretches out toward floor behind to break fall; coat flares; red scarf billows smoothly above head height |

### Row 2 (`R2C1`–`R2C4`: Back Collapse → Ground Impact & Scarf Drape)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **05** | `R2C1` | Torso Drop 1 | Lower hips/glutes strike ground while upper spine tips fast backward-left (`~45°` lying angle) | Legs slump crookedly extended right on floor (`one knee bent gently up`) | Bracing palm touches floor behind hips absorbing collapse; scarf begins descending rapidly behind hair |
| **06** | `R2C2` | Spine Fall Back | Shoulders drop nearly flat (`~15°` above floor), head falls back heavily with loose bangs covering brow | Both legs slump down flat/relaxed to the right on floor line (`boots resting heel-down toes-up`) | Forearms slide limp outward onto ground beside tunic; tattered crimson tails slam down across shoulders/ground |
| **07** | `R2C3` | Floor Strike | **Back & head hit ground cleanly (`head left, boots right`)** — slight subtle ground bounce on chest/elbows (`eyes peacefully closed`) | Legs resting relaxed horizontally along floor line, slight bent knee softness | Open gloved hands drop limp beside waist/floor; flared tunic spreads lightly; scarf tails drape cleanly over chest & ground behind crown |
| **08** | `R2C4` | Limp Bounce Settle | Slight heavy stillness as bounce stops cleanly (`head turned slightly 3/4 toward viewer on floor, eyes closed`) | Boots & trousers motionless flat along bottom baseline | Arms completely limp on floor beside hips; crimson scarf tails settle softly over neck and floor left of head |

### Row 3 (`R3C1`–`R3C4`: Grounded Stillness → Final Breath & Early Dissolve)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **09** | `R3C1` | Defeated Hold 1 | Motionless defeated full lying silhouette (`head left, body center, boots right`), quiet calm closed eyes | Stationary relaxed boots on floor baseline | Limp fingerless gloves resting on floor; scarf tip completes gentle final drift down onto floor |
| **10** | `R3C2` | Defeated Hold 2 | Chest eases slightly by `1 px` on last quiet exhale; body completely flat & calm | Unchanging resting legs & laced boots | Crimson scarf motionless draped beside collar & shoulder on ground |
| **11** | `R3C3` | Quiet Still Hold | Crisp clean grounded defeated pose (`ideal hold frame if engine handles fade in code`) | Grounded boots motionless | Limp silhouette cleanly settled on ground baseline |
| **12** | `R3C4` | Gentle Fade 1 (`85%`) | Same crisp lying pose gently softening (`~85%` overall alpha transparency — smooth ethereal fade begins) | Same grounded position (`zero shift`) | Scarf & tunic colors softly desaturate slightly with `~85%` opacity |

### Row 4 (`R4C1`–`R4C4`: Clean Opacity Fade-Out Completion)
| Frame | Cell | Phase | Visual Appearance | Alpha Target | Notes |
|---:|---|---|---|---|---|
| **13** | `R4C1` | Gentle Fade 2 (`60%`) | Exact lying silhouette intact, softly fading evenly | `~60%` opacity | Zero distortion, zero floating detached pixels |
| **14** | `R4C2` | Gentle Fade 3 (`35%`) | Ghostly faint silhouette holding exact peaceful fallen outline | `~35%` opacity | Crimson scarf subtly still last accent readable |
| **15** | `R4C3` | Gentle Fade 4 (`12%`) | Very faint fading outline just above threshold before vanishing | `~12%` opacity | Smooth fade transition |
| **16** | `R4C4` | Dissolved (`0%`) | Completely empty transparent cell (`or ~2% final whisper`) | `0%` opacity (`empty`) | Lets defeat loop stop invisibly without sudden pop |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: fatal stagger collapsing flat to ground (head left, boots right) with impact dust and gentle fade wisps, 16 frames, played left to right (top to bottom if multi-row):
- Row 1 (1–4 Collapse Start): 1 fatal backward recoil burst -> 2 losing footing -> 3 knees buckle steeply -> 4 drops onto knees.
- Row 2 (5–8 Floor Crash): 5 hips drop onto baseline -> 6–7 spine falls flat along ground line (head pointing LEFT, boots pointing RIGHT, fitted inside middle 70% width!) kicking clean horizontal sandstone dust puffs -> 8 limp motionless settle.
- Row 3 (9–12 Hold -> Ethereal Fade): 9–11 peaceful motionless defeated pose -> 12 begins smooth ~85% opacity dissolve with delicate rising ivory-turquoise soul wisps strictly inside cell.
- Row 4 (13–16 Fade Complete): 13 (~60% alpha) -> 14 (~35% alpha) -> 15 (~12% alpha) -> 16 cleanly faded empty cell.

LAYOUT (strict):
- Canvas 1024x1024 px, divided into an exact grid of 4 columns x 4 rows.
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
- Use the same pivot in every frame. Anchor collapsed hips/torso on X = cell center and resting floor plane at Y = 80% down cell (shrink wide flat fallen body cleanly so head and boots fit inside the middle 70% horizontal width).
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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, blood, gore, skull icons.
```

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand loses tight grip as he falls, letting the steel sword either remain loosely resting flat beside his right hand on the ground (Frames 6–12) before fading evenly with him."`

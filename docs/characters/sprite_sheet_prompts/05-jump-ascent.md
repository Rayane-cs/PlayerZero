# 05 — Jump Ascent Animation (`jump-ascent`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(plays while velocity Y < 0 rising toward apex)* |
| **Frames / Grid** | `10` frames (`5 columns × 2 rows`), uniform `256 × 256 px` cells (`1280 × 512 px`) |
| **Playback** | `14 fps` (`~0.71 s` rise arc), Loop: `No` *(one-shot into `06-jump-loop`)* |
| **Facing / Form** | Three-quarter / side-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [04-jump-anticipation.md](./04-jump-anticipation.md) Frame 06 |

---

## Motion Arc & Quality Goals
- **Core Action:** Crisp upward aerial thrust that decelerates naturally toward gravity's apex — transitioning from taut elongated rise (`Frames 01–04`) into balanced mid-air knee tuck (`Frames 05–08`) and finally buoyant apex arrival (`Frames 09–10`), while the crimson scarf drags cleanly downward-left in airflow before lifting toward horizontal.

---

## Frame-by-Frame Breakdown (10 Frames, `5 × 2` Grid)

### Row 1 (`R1C1`–`R1C5`: High-Velocity Rising Extension → Mid-Rise Tuck)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Vertical Surge | Tall elongated upright torso (`slight 5° upward chest tilt`), eyes looking up-right | Trailing leg straight down with toe pointed sharply below; lead knee tucked cleanly forward at `~65°` | Far arm reaches diagonally upward-forward; near arm bends near chest/ribcage; tunic hem clings tightly down; scarf streams steeply downward-left (`~70°`) |
| **02** | `R1C2` | Full Stretch Rise | Maximum vertical stretch; chin slightly lifted | Trailing leg extended diagonally behind, front knee raised high toward belt level | Leading hand reaches high near brow level; near elbow pulled crisp beside waist; trailing scarf tails pull sleekly straight down-left |
| **03** | `R1C3` | Fast Climb Hold | Strong soaring silhouette (`minor vertical stretch relaxes back toward natural height`) | Front shin slightly vertical from bent knee; back boot drifts gently closer under hip | Leading arm eases slightly down toward shoulder height; near arm bends loosely for balance; S-curve begins near scarf collar |
| **04** | `R1C4` | Decel Tuck 1 | Torso returns completely upright (`natural ~4.2 head height`) as climb speed slows slightly | Front thigh lowers slightly while back leg bends gently at knee (`tucking upward cleanly`) | Both arms ease wider slightly out from body (`shoulder-height balance posture`); tunic skirt begins loosening softly; scarf trails at `~55°` |
| **05** | `R1C5` | Decel Tuck 2 | Calm poised mid-air upper body, eyes tracking ahead | Front knee holds crisp mid-tuck (`shin relaxed downward`); back boot bends behind knee | Left arm bends softly ahead; right arm bends neatly slightly lower behind waist; crimson tails curve gracefully downward-left |

### Row 2 (`R2C1`–`R2C5`: Slowing Climb → Approaching Apex Hang)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **06** | `R2C1` | Pre-Apex Rise 1 | Head level facing right; hair spikes fluff softly upward from slowing airflow | Front knee relaxes subtly downward (`~45°` bend), back ankle tucks calmly underneath | Arms soften smoothly at elbow, open beside chest; tunic skirt flares slightly outward in slower air | Scarf angles lift noticeably toward `~40°` as upward velocity fades |
| **07** | `R2C2` | Pre-Apex Rise 2 | Balanced mid-air posture, shoulders relaxed away from ears | Both knees hold gentle staggered aerial stagger (front slightly higher than trailing) | Hands open slightly in relaxed fingerless gloves; tunic skirt lifts lightly at edges | Tails float upward smoothly to `~25°–30°` with soft billowing wave |
| **08** | `R2C3` | Pre-Apex Rise 3 | Upper torso upright, calm weightless buoyancy building | Boots hang cleanly below bent knees, toes tilted gently downward | Arms poised calmly out at mid-torso clearance for air control | Scarf tails reach near horizontal behind shoulders, curling gracefully |
| **09** | `R2C4` | Apex Approach | Almost zero upward velocity — hair tips & coat skirt hover light | Legs settle into iconic buoyant staggered jump-loop stance | Arms steady in poised aerial balance | Tails lift slightly above collar line briefly with soft tip flutter |
| **10** | `R2C5` | Enter Apex Loop | Smoothly bridges pose, coat, and scarf height directly into `06-jump-loop` Frame 01 | Balanced staggered knees ready to loop cleanly | Balanced arms clear beside waist | Flowing double crimson tails smoothly trailing horizontally at apex |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (plus `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: rising mid-air jump ascent decelerating toward apex with vertical airflow wisps, 10 frames, played left to right (top to bottom if multi-row):
  1–2 Explosive Vertical Surge: trailing leg extended straight down toe-pointed, lead knee tucked high, one arm reaching upward, thin downward-tapering vertical air streaks inside cell padding while two tattered crimson scarf tails and flared navy tunic skirt trail down-left.
  3–5 Climb Deceleration: vertical stretch relaxes cleanly to normal ~4.2-head height, back leg tucks gently, vertical streaks narrow and fade.
  6–8 Slowing Ascent: arms ease open for mid-air control beside staggered knees.
  9–10 Apex Approach: weightless hover lightness with two tattered crimson scarf tails and flared navy tunic skirt rising toward horizontal ready for Midair Loop.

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
- Use the same pivot in every frame. Anchor body chest/hips center consistently at exact cell center (X center, Y center) inside middle 70% bounds.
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

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand grips the steel sword angled clearly downward-backward beside/behind the right thigh during Frames 1–5 and held poised angled down-right clear of legs during Frames 6–10."`

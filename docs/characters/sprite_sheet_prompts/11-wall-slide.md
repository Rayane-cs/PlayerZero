# 11 — Wall Slide Animation (`wall-slide`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(planned traversal state)* |
| **Frames / Grid** | `8` frames (`4 columns × 2 rows`), uniform `256 × 256 px` cells (`1024 × 512 px`) |
| **Playback** | `12 fps`, Loop: `Yes` *(looping friction slide brace)* |
| **Facing / Form** | **Character's back/left side pressed against wall on the LEFT edge of frame, head turned looking down/outward right (away from wall)** — **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png) (Back, Side Left & 3/4 views) |

---

## Motion Arc & Quality Goals
- **Engine Wall Orientation Convention:** Author every frame with the **vertical wall surface at the LEFT side** (`hand & boot bracing against left edge`), torso leaning gently away/right so Player Zero can smoothly push off into a **wall jump to the right** (`mirror horizontally in code when sliding on a right-side wall`).
- **Integrated Wall-Slide Friction VFX:** Crisp **upward-drifting sandstone/stone scrape dust wisps & tiny bright amber-white friction sparks** rising cleanly along the left bracing palm and left wall-contact boot (staying right/above the contact plane without drawing a brick/stone wall slab and safely inside cell left borders!).

---

## Frame-by-Frame Breakdown (8 Frames, `4 × 2` Grid)

| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms, Coat & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Wall Grab Contact | Torso pressed near imaginary left wall (`slight chest twist right looking outward`), eyes watching down-right | Far (left-wall-side) boot planted flat high/bent on left wall surface; near (outer) leg bent slightly lower bracing/trailing down | Left fingerless glove pressed flat high on left wall (`forearm braced near chest/shoulder`); right arm trails balanced downward-outward; scarf whips upward slightly from drop |
| **02** | `R1C2` | Drag Tension 1 | Subtle upward shoulder brace against friction drag; spiky hair bangs flutter gently up | Wall-braced knee compresses `~2 px` bearing gentle slide friction; outer knee bends slightly upward ready for wall-kick | Bracing palm firmly pressed along left edge (`wrist tense`); outer right fingers open slightly for balance; coat skirt lifts softly upward |
| **03** | `R1C3` | Friction Flutter 1 | Chin stays steady looking down-right; minor chest breath/tension vibration (`1 px` subtle hold) | Wall boot slides steadily downward cleanly (`no hopping`); lower trailing boot hangs lightly tucked | Upper forearm stays locked cleanly flat on left boundary; both tattered crimson scarf tails stream smoothly upward (`~55°`) past outer shoulder |
| **04** | `R1C4` | Slide Wave Peak | Same vertical wall alignment (`zero horizontal wall-penetration drift`) | Both boots keep crisp bent stagger (`one braced on wall, one tucked lower out`) | Tunic hem flutters up softly in upward rushing air; S-wave crests cleanly along upward-trailing crimson scarf tails |
| **05** | `R2C1` | Sustained Drag 1 | Determined focused brow facing outward-right ready to jump | Wall knee flexes `~1 px` absorbing wall micro-bump smoothly; outer boot steadies cleanly | Left glove maintains flat steady palm contact along imaginary left wall plane; scarf curve dips subtly then lifts |
| **06** | `R2C2` | Friction Flutter 2 | Torso upright along wall plane (`subtle back-brace lean right ~8°`) | Strong readable silhouette separating wall leg & outer leg (`boot cuffs & straps clear`) | Right outer arm swings `~2 px` softly balancing slide tension; wind ripple reaches frayed scarf tips |
| **07** | `R2C3` | Pre-Loop Settle | Hair tufts flutter upward cleanly while body holds exact left wall alignment | Wall-side boot braced cleanly flat against imaginary vertical wall line | Coat skirt billows softly upward; second light upward breeze catches crimson scarf near collar |
| **08** | `R2C4` | Loop Bridge | Alignment, wall contact line, head angle, and limb tension match Frame 01 seamlessly | Smooth continuous match into Frame 01 wall brace & outer leg position | Tails sweep smoothly back into Frame 01 upward-billow angle |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (using Front/3-Quarter/Side Left/Back views for clean wall brace anatomy).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: continuous friction wall-slide brace on invisible left wall with rising scrape dust and sparks, 8 frames, played left to right (top to bottom if multi-row):
  1–4 Wall Friction Drag: every frame braces left fingerless palm near shoulder height and bent boot sole flat along one shared vertical line near the inner LEFT boundary (NO stone wall drawn!), torso angled outward-right with crisp rising sandstone scrape dust wisps & 1–2 tiny amber sparks beside contact glove and boot, while rushing wind lifts two tattered crimson scarf tails and flared navy tunic skirt upward-right inside top padding.
  5–8 Sustained Flutter Loop: steady upright tension with subtle 1–2 px wind ripple along hair/outfit and upward friction dust returning cleanly Frame 8 -> Frame 1.

LAYOUT (strict):
- Canvas 1024x512 px, divided into an exact grid of 4 columns x 2 rows.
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
- Use the same pivot in every frame. Keep the bracing palm & wall boot sole aligned vertically along X = 30% from left edge (with 15%+ empty left padding) and body Y center fixed at 50%.
- Keep the same character scale in every frame, with no zooming or perspective changes.
- Only the pose changes between frames, never the position of the character in the cell.
- Torso/limbs turned ~3/4 right away from the invisible left wall, head looking down-right consistently in every frame.

BACKGROUND:
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, drawn stone bricks, brick wall backdrop.
```

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right outer hand (on the right side away from the wall) grips the steel sword braced outward-downward clear of the body while left gloved hand presses firmly against the invisible left wall."`

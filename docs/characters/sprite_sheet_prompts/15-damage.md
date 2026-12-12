# 15 — Damage / Hit Recoil Animation (`damage`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(engine key `damage` currently uses `4` frames in [player-animations.js](../../../src/player-animations.js#L72); triggered on `hurt` when `health > 0`)* |
| **Frames / Grid** | `8` frames (`4 columns × 2 rows`), uniform `256 × 256 px` cells (`1024 × 512 px`) |
| **Playback** | `16 fps` (`0.50 s` instant knockback flinch & fast battle recovery), Loop: `No` *(one-shot)* |
| **Facing / Form** | Facing right (`hit landing from front-right knocking chest backward-left`), **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [idle.png](../../../assets/sprites/player/idle.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Crisp instant-read hit reaction (`Frame 01` immediate shock-recoil — **zero** slow anticipation frames so gameplay feels reactive on frame 1 of damage!): chest jolts backward-left with eyes squeezed shut in pain, arms fly outward defensively, scarf whips upward-right briefly before trailing backward-left as he plants his back foot and snaps fiercely back into guard (`Frames 05–08`).
- **Integrated Hit Impact VFX:** Frame 01 features a sharp radial **hand-drawn ivory-gold starburst hit-spark flash & jagged impact ring shards** right at front-chest height (point of impact) plus quick **heel skid dust** under sliding boots (`Frames 02–03`) that dissipates cleanly (`Frames 04–08`) — **never** paint solid red tint boxes over his face or floating UI damage numbers (`Renderer.js` still applies runtime hurt tint!).

---

## Frame-by-Frame Breakdown (8 Frames, `4 × 2` Grid)

| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Impact Hit Snap | Sudden instant backward snap! Upper torso arches sharply back-left (`~20°`), head snapped slightly back/chin lifted with **tight wincing shut eyes & gritted teeth** | Front near foot pops slightly forward/up on heel from impact shock; back leg bends catching rapid backward weight transfer | Both arms fling sharply outward-wide defensively in shock; coat skirt flies forward/left; crimson scarf snaps forward-up toward neck from sudden halt |
| **02** | `R1C2` | Peak Knockback Recoil | Maximum backward arch recoil (`torso ~25°` tilted back), messy hair spikes flared slightly outward from jolt | Near front boot skids/lifts toe cleanly (`weight heavy on crouched rear leg`), rear boot plants solidly bracing against knockback | Left & right hands open tense mid-air shoulder-wide (`protecting face/ribs`); tattered scarf tails whip wildly upward-left (`~40°` high arc) |
| **03** | `R1C3` | Recoil Arrest | Chest catches at furthest stagger lean (`back holds steady at bent angle`), brow tightens fiercely reopening half-squinted eyes | Front boot slams back down stabilizing wide stagger stance; trailing knee absorbs deep brace shock (`grounded`) | Arms tighten subtly downward guarding torso center; coat hem ripples back behind hip; frayed red scarf trails peak extension backward-left |
| **04** | `R1C4` | Stagger Hold / Catch | Head snaps eyes locked forward-right through pain (`determined recovery glare`), torso starts bracing forward | Wide grounded stagger footprint (`both boots planted firmly stopping slide`) | Left arm draws closer across belt line, right hand clenches firmly back into readiness; scarf drops smoothly downward past shoulder |
| **05** | `R2C1` | Recover Forward 1 | Chest drives strongly back upright out of backward lean (`~10°` stagger left) | Front bent knee pushes up cleanly bringing weight forward back between boots | Arms pull cleanly down beside hips; coat skirt settles cleanly down thighs; crimson tails drop behind shoulders (`~35°`) |
| **06** | `R2C2` | Recover Forward 2 | Nearly upright athletic build restored (`chin level, fierce focused eyes right`) | Back boot steps subtly forward closing excessive wide stagger back to shoulder-width stance | Hands drop calmly to balanced readiness at sides; scarf billows gently backward settling from stagger |
| **07** | `R2C3` | Stance Ease | Full upright alert ~4.2-head height restored facing three-quarter right | Grounded symmetrical standing boots aligned cleanly on ground line | Shoulders relax neatly back down to neutral height; scarf ripple fades softly down tails |
| **08** | `R2C4` | Return Ready (`Idle Match`) | Upright calm battle-ready stance aligned seamlessly back to `idle` Frame 01 | Planted steady boots | Balanced relaxed arms; crimson tattered tails rest at familiar `~45°` down-left angle |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: instant hit impact recoil with radial hit-spark burst and rapid recovery, 8 frames, played left to right (top to bottom if multi-row):
  1 Impact Snap: immediate backward-left ~20° chest arch jolt with squeezed-shut eyes and flared defensive arms — sharp hand-drawn white-amber starburst hit flash + shock shards bursting cleanly ahead of chest inside cell bounds!
  2–3 Knockback Skid: max ~25° arch recoil bracing rear boot kicking small sandstone skid dust as shock shards fade.
  4–8 Fierce Recovery: eyes glare forward-right -> drives upright back onto shoulder-width stance matching Idle alignment.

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

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, red flash rectangle tint, floating damage numbers, blood, gore.
```

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand retains tight grip on the steel sword flung outward-downward defensively during recoil (Frames 1–3) before lowering back smoothly into down-right guard (Frames 6–8 matching idle.png)."`

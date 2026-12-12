# 13 — Crouch Transition Animation (`crouch`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(planned traversal state: standing `idle` down into `14-crouch-idle`)* |
| **Frames / Grid** | `6` frames (`3 columns × 2 rows`), uniform `256 × 256 px` cells (`768 × 512 px`) |
| **Playback** | `18 fps` (`0.33 s` snappy duck), Loop: `No` *(one-shot transition into `14-crouch-idle`)* |
| **Facing / Form** | Three-quarter front-right facing right (matching live `idle.png`), **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [idle.png](../../../assets/sprites/player/idle.png) |

---

## Motion Arc & Quality Goals
- **Core Action:** Snappy tactical drop from upright `idle` stance down into a compact combat-ready low crouch (`~60%` of standing height — keeping Player Zero clearly inside the lower half of the hitbox!), with boots rooted firmly on the exact same floor baseline (`no sliding feet`) and crimson scarf swirling subtly from the sudden drop.

---

## Frame-by-Frame Breakdown (6 Frames, `3 × 2` Grid)

| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Stand Start (`Idle Match`) | Upright alert 3/4 stance matching `idle` alignment; alert eyes focused right | Both boots firmly grounded shoulder-width apart (`floor baseline locked`) | Hands poised casually at waist; flared navy tunic vertical; crimson tails resting at `~45°` |
| **02** | `R1C2` | Early Unlock | Pelvis & ribcage drop swiftly (`~10%` lower); chest pitches slightly `~8°` forward | Both knees unlock bending forward smoothly; heels hold flat on floor line | Arms lift slightly outward from hips for quick balance; scarf collar lifts subtly as air catches tails from under |
| **03** | `R1C3` | Mid Descent | Rapid drop (`~25%` shorter overall silhouette); chin lowers level keeping eyes locked ahead | Front near knee bends strongly forward (`thigh approaching horizontal`), back boot angles low (`heel rising off floor slightly`) | Near arm pulls close beside torso; far hand shifts smoothly forward-down near knee level; red scarf tails float horizontally backward behind shoulder |
| **04** | `R2C1` | Deep Drop Squash | Lowest compression point (`~45%` shorter height — brief subtle overshoot below final crouch rest!) | Near boot planted flat under bent knee; back knee tucked low hovering cleanly above floor (`back toe planted firmly`) | One hand touches lightly near forward knee/thigh for low poise, other braces cleanly back behind hip; coat skirt spreads neatly around bent legs; scarf whips slightly above crown/neck height |
| **05** | `R2C2` | Recoil Settle Up | Chest & head ease up `~3–4 px` softly from bottom overshoot into poised athletic crouch | Low combat crouch stance solidly settled on planted front boot & braced rear toe/ball | Shoulders relax slightly; elbows tucked close & alert; flared crimson tails fall back cleanly down behind crouched torso |
| **06** | `R2C3` | Enter Crouch Idle | Compact, low-profile crouched guard (`~60%` standing height), bridging cleanly into `14-crouch-idle` Frame 01 | Grounded low lunge/kneel stance (`boots aligned identically to crouch-idle Frame 01`) | Arms poised low beside knees/waist; tattered crimson scarf settles nicely along lower back (`~35°–40°` curve) |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (and `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: snappy upright standing duck into compact low crouch with drop wisps, 6 frames, played left to right (top to bottom if multi-row):
  1 Stand Match: upright alert stance aligned cleanly on ground line.
  2–3 Rapid Drop: knees bend swiftly dropping hips ~10% -> ~25% lower beside faint downward shoulder wind wisps as two tattered crimson scarf tails and flared navy tunic skirt float lightly up.
  4 Bottom Squash: lowest compact overshoot (~45% height) bracing hands near knees with a tiny subtle boot dust puff.
  5–6 Low Crouch Settle: rises softly ~3 px into balanced ~60% low crouch ready for Crouch Idle.

LAYOUT (strict):
- Canvas 768x512 px, divided into an exact grid of 3 columns x 2 rows.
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

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand maintains grip on the steel sword angled backward-horizontally clear of the ground as he ducks down (`never letting the blade tip poke below the boot sole line!`)."`

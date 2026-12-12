# Player Zero: Art Style

Master visual specification for character animation production. Every character animation frame and VFX sheet follows these rules so the entire game reads with a cohesive hand-drawn 2D silhouette inspired by *Hollow Knight* and *Silksong*.

## The Look
- **Lines:** Clean, crisp dark charcoal-black ink outlines (`#191416`–`#211B1E`), tapering naturally around hair tips, scarf folds, and tunic seams. Thickness is approximately 1/40 of the head width (~4–5 px at reference `851x1024` scale, scaling cleanly to ~2 px at 220 px game height).
- **Shading:** Clean 2-tone cel shading (base flat fill + crisp cast shadow tone + subtle rim/fold accent along hair, boots, and blade). Top-front light direction (slightly above and in front of the character's facing).
- **Colours:** Grounded dark adventurer palette anchored by the crimson scarf:
  - Hair: Warm dark brown (`#3A2D2C`), subtle highlight (`#59433D`), shadow (`#2D2223`)
  - Skin: Warm peach (`#F8BD9E`), soft shadow (`#D4967B`)
  - Scarf: Rich crimson red (`#B92E35` / `#AD2D33`), deep fold shadow (`#86242B`)
  - Tunic / Coat: Dark slate-navy (`#32323F` / `#2D2B36`), shadow (`#27232B`)
  - Belt & Bracers & Boots: Warm leather brown (`#492C23` / `#543428`), deep shadow (`#3A221D`)
  - Belt Buckle & Combat Hilt: Antique gold (`#C99A3B` / `#D9A441`)
  - Trousers & Gloves & Boot Toe Caps: Deep charcoal (`#2C2424` / `#3D3D3F`)
  - Avoid neon cyan, bright green, or magenta `#FF00FF` on the character body so gameplay UI/VFX remain cleanly separated.
- **Proportions:** Stylized 4-head-tall heroic 2D platformer build (`~1 : 4.0` head-to-height ratio in `01_master_reference_sword.png`, drawn height `976 px` on `851x1024`). Expressive anime-style face in profile/three-quarter side view, fitted tunic, sturdy cuffed leather boots.
- **View:** Side-profile / slight three-quarter view facing **right**. All animations are authored facing right; the engine flips horizontally for left facing.
- **Detail:** Readable at actual game display height (~220 px tall on screen at 1920x1080 logical resolution). Keep boot straps, belt buckle, and scarf tails legible without tiny high-frequency noise.

## The Pictures
- **Background & Baked Action VFX:** True transparent PNG (`RGBA`). Fallback if needed: plain solid white `#FFFFFF` (never a checkerboard pattern, never black or grey). Crisp hand-drawn 2D cel-shaded action VFX (sprint dust puffs & speed lines, dash wind cones/after-streaks & skid dust, sweeping sword slash crescent arcs, jump/landing impact dust, wall-slide friction sparks, hit bursts, and death dissolve motes) are drawn **directly inside the animation frames** in clean vector-ink shapes (no blurry airbrush haze, no ground drop shadows, and kept cleanly within cell margins). Optional standalone VFX overlays (amber/magenta dust or additive `#000000` particles) can still supplement gameplay separately.
- **Canvas shape:** Matched to the pose — `SQUARE (1:1)` for upright idle/jump/crouch/hurt; `WIDE (3:2)` for walk/run/dash/attack/defeated; `TALL (2:3)` for wall-slide/wall-climb/tall leaps.

## The Style Block
```text
Clean crisp dark ink outlines matching the exact thin line weight of the attached reference images. Soft 2-tone hand-drawn cel shading with top-front lighting, matching the exact proportions, hair spikes, crimson frayed scarf, dark navy tunic, brown leather belt with gold buckle, leather bracers, dark fingerless gloves, charcoal trousers, and laced brown boots.
```

## Style References
- `character_raw_art/player/player_reference/01_master_reference_sword.png` — Master character identity & armed silhouette.
- `character_raw_art/player/player_reference/02_master_reference_unarmed.png` — Clean unarmed rest pose for non-combat locomotion & idle frames.
- *(Updated once Pilot `idle` is approved.)*

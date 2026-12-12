# Player Zero — Sprite Sheet Prompts

Directory of self-contained **sprite sheet generation prompts** and **frame-by-frame pose breakdowns** for all **20 Player Zero character animations**, built from the approved [character-design.png](../../../assets/characters/player/reference/character-design.png) turnaround, [character-design-spec.md](../../../assets/characters/player/reference/character-design-spec.md), and [art_style.md](../../art_style.md).

---

## Shared Character & Art Locks (Every Sheet)

- **Proportions:** Youthful male adventurer, `~4.2` head heights tall, agile slender build, facing **right** (three-quarter front-right / side-right; the engine mirrors horizontally for left movement).
- **Fixed Outfit & Silhouette:**
  - **Hair:** Messy spiky dark brown hair (`#3A2D2C` base, `#59433D` highlight, `#2D2223` shadow) with forward bangs and backward nape spikes.
  - **Face:** Warm peach skin (`#F8BEA0` / `#D4967B` shadow), determined dark brow, large expressive dark eye with crisp catchlight.
  - **Scarf:** Thick layered crimson red scarf (`#AF2D33` / `#B92E35` base, `#86242B` shadow) with **two long tattered/frayed tails** trailing behind — primary secondary-motion indicator of speed, wind, and gravity.
  - **Clothing:** High-collared dark slate-navy flared mid-thigh tunic (`#32323F` / `#2D2B36` base, `#27232B` fold shadow) with rolled-up sleeves, brown leather belt (`#492C23`) + rectangular gold buckle (`#BB804F`), brown leather forearm bracers, dark charcoal fingerless gloves (`#2C2424`), dark trousers, tall cuffed laced brown boots (`#543428` / `#492C23`) with dark toe caps.
  - **Linework & Shading:** Crisp dark charcoal ink outlines (`#191416`, consistent medium-thin line weight), controlled 2-tone cel shading + subtle painterly fold highlights, top-front light source.
- **Weapon / Form Rule (`Unarmed` vs. `Armed`):**
  - **Spec Rule (`character-design-spec.md`):** Non-combat animations use **Form A (Unarmed — empty hands)**, while `attack` and `victory` use **Form B (Armed — steel sword with gold crossguard `#BB804F` & diamond pommel, `#B7B5B5` blade, `#37373E` fuller)**.
  - **Installed Sheet Consistency Note:** Live `idle.png` (`24` frames) and `walk.png` (`21` frames) were installed **holding the sword** in the right hand in three-quarter front-right view. Each non-combat file below gives the canonical **Unarmed** prompt first plus a drop-in **Armed Swap Line** if you want the rest of the sheet set to match the armed `idle` / `walk` look continuously.
- **Technical Sheet Rules:**
  - Equal uniform grid cells (`256 × 256 px` target per cell when packed, character standing `~200–210 px` tall anchored on a consistent bottom ground line across every cell).
  - Genuine transparent PNG (`RGBA`), or pure solid white `#FFFFFF` for deterministic matting — **never** grey `#818181`, **never** checkerboard squares, **never** JPEG.
  - **Integrated Action VFX (Hand-Drawn 2D Cel Style):** Action sheets include crisp hand-drawn 2D VFX directly inside the frames (*Hollow Knight / Silksong* clarity): sandstone-ivory cel-shaded dust puffs (`#E8DCC3`/`#C8B496`) for sprints/landings/wall friction, crisp tapering white-ivory (`#FFF8E7`) & pale-turquoise (`#36C5C0`) wind slipstreams/cones for dashes & aerial movement, bold sweeping turquoise-edged white/gold sword slash arcs (`#FFF8E7`/`#36C5C0`/`#E3B46F`) for attacks/victory glints, and sharp hit sparks/soul dissolve wisps for damage/defeat. Keep all VFX crisp with clean edges (zero fuzzy Gaussian blur, zero floor drop shadows, zero cell borders/numbers) and safely padded inside each cell so effects never cross cell boundaries.

---

## Animation Index (20 Sheets)

| # | Prompt File | Engine Key (`Player.js` / `player-animations.js`) | Frames | Grid | FPS | Loop | Form | Status |
|---:|---|---|---:|---|---:|---|---|---|
| 1 | [01-idle.md](./01-idle.md) | `idle` | 24 | `6 × 4` | 8 | Yes | Form B (3/4 Armed) | **Installed** ([idle.png](../../../assets/sprites/player/idle.png)) |
| 2 | [02-walk.md](./02-walk.md) | `walk` | 21 | `7 × 3` | 12 | Yes | Form B (3/4 Armed) | **Installed** ([walk.png](../../../assets/sprites/player/walk.png)) |
| 3 | [03-run.md](./03-run.md) | `run` | 12 | `6 × 2` | 15 | Yes | Form A (Unarmed) | **Installed** ([run.png](../../../assets/sprites/player/run.png)) |
| 4 | [04-jump-anticipation.md](./04-jump-anticipation.md) | `jump` (takeoff) | 6 | `3 × 2` | 24 | No | Form A (or B toggle) | Ready |
| 5 | [05-jump-ascent.md](./05-jump-ascent.md) | `jump` (rise) | 10 | `5 × 2` | 14 | No | Form A (or B toggle) | Ready |
| 6 | [06-jump-loop.md](./06-jump-loop.md) | `jump` (apex hold) | 8 | `4 × 2` | 12 | Yes | Form A (or B toggle) | Ready |
| 7 | [07-falling.md](./07-falling.md) | `fall` | 10 | `5 × 2` | 12 | Yes | Form A (or B toggle) | Ready |
| 8 | [08-landing.md](./08-landing.md) | `land` | 8 | `4 × 2` | 20 | No | Form A (or B toggle) | Ready |
| 9 | [09-dash.md](./09-dash.md) | `dash` | 12 | `6 × 2` | 24 | No | Form A (or B toggle) | Ready (Pilot) |
| 10 | [10-attack.md](./10-attack.md) | `attack` | 10 | `5 × 2` | 20 | No | Form B (Armed) | Ready |
| 11 | [11-wall-slide.md](./11-wall-slide.md) | `wall-slide` *(planned)* | 8 | `4 × 2` | 12 | Yes | Form A (or B toggle) | Ready |
| 12 | [12-wall-climb.md](./12-wall-climb.md) | `climb` / `climbDown` | 12 | `6 × 2` | 12 | Yes | Form A (or B toggle) | Ready |
| 13 | [13-crouch.md](./13-crouch.md) | `crouch` *(planned)* | 6 | `3 × 2` | 18 | No | Form A (or B toggle) | Ready |
| 14 | [14-crouch-idle.md](./14-crouch-idle.md) | `crouch-idle` *(planned)* | 10 | `5 × 2` | 8 | Yes | Form A (or B toggle) | Ready |
| 15 | [15-damage.md](./15-damage.md) | `damage` (`hurt`, hp > 0) | 8 | `4 × 2` | 16 | No | Form A (or B toggle) | Ready |
| 16 | [16-defeated.md](./16-defeated.md) | `death` (`hurt`, hp = 0) | 16 | `4 × 4` | 12 | No | Form A (or B toggle) | Ready |
| 17 | [17-victory.md](./17-victory.md) | `victory` *(planned)* | 14 | `7 × 2` | 12 | No | Form B (Armed) | Ready |
| 18 | [18-heal.md](./18-heal.md) | `heal` *(planned)* | 16 | `4 × 4` | 16 | No | Form A (or B toggle) | Ready |
| 19 | [19-midair.md](./19-midair.md) | `midair` | 10 | `5 × 2` | 12 | Yes | Form A (or B toggle) | Ready *(currently placeholder copy of Fall)* |
| 20 | [20-down-attack.md](./20-down-attack.md) | `downAttack` | 10 | `5 × 2` | 20 | No | Form B (Armed) | Ready *(currently placeholder copy of Attack)* |

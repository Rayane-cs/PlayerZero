# Player Character Specification

## Identity
- **Role:** Player Zero protagonist (nimble 2D platformer adventurer, Hollow Knight / Silksong-inspired fluidity).
- **Display Name / Config ID:** `character-one` (customizable player name in studio; current slot label `Niro`).
- **Logical Gameplay Size:** Collision box `100 x 200` (`PLAYER_WIDTH = 100`, `PLAYER_HEIGHT = 200`), rendered height `220 px` (`PLAYER_RENDER_SCALE = 1.1`), bottom-center origin at feet.

## Reference Pictures
| File | What it shows | Use |
|---|---|---|
| `01_master_reference_sword.png` | Full-body right-facing character holding gold-hilted steel straight sword (`851x1024`, RGBA) | Master design truth; attached for **Combat / Armed** states (`attack`, `victory` sword flourish) |
| `02_master_reference_unarmed.png` | Same character in exact rest pose with hands empty (no sword) | Attached for **Non-Combat Movement** states (`walk`, `run`, `jump_*`, `fall`, `land`, `dash`, `wall_*`, `crouch*`, `damage`, `defeated`) |
| `03_idle_sheet_uploaded_raw.png` | User-supplied 24-frame armed 3/4 idle sheet (`1024x576`, 6x4) | Approved source for live `idle` animation (`1536x1024` aligned sheet in `/assets/sprites/player-zero-idle-1536x1024.png`) |
| `04_walk_sheet_uploaded_raw.png` | User-supplied 24-frame armed 3/4 walk PNG (`1024x576`, 6x4) | Approved source for live `walk` animation (21 upright frames, `1792x768` aligned sheet in `/assets/sprites/player-zero-walk-1792x768.png`) |
| `05_run_sheet_uploaded_raw.png` | User-supplied 12-frame unarmed sprint PNG (`1024x576`, 6x2) | Approved source for live `run` animation (`1536x512` aligned sheet in `/assets/sprites/player-zero-run-1536x512.png`) |

## Outfit & Proportions ("His Look")
- **Build:** Youthful, agile stylized 4-head-tall silhouette (`~241 px` head vs `976 px` total height in reference). Slender arms and waist, flared tunic skirt to mid-thigh, sturdy calf-high boots grounding his silhouette cleanly.
- **Head & Hair:** Messy spiky dark brown hair (`#3A2D2C`, highlight `#59433D`), layered locks framing the forehead and swept back at the nape; warm peach skin (`#F8BD9E`), determined dark brow and clear white/dark eye facing right.
- **Scarf:** Thick layered crimson red scarf (`#B92E35`) wrapped snug around the neck, with **two tattered/frayed tails** flowing backward (~45° down-left at rest). The scarf is a key secondary-motion indicator of momentum, gravity, and wind!
- **Body & Limbs:** High-collared dark slate-navy long tunic (`#32323F`) with sleeves rolled to mid-forearm; warm brown leather waist belt (`#492C23`) with rectangular antique gold buckle; brown leather forearm bracers (`#492C23`) over dark charcoal fingerless gloves (`#2A2327`).
- **Legs & Footwear:** Dark charcoal tapered trousers (`#2C2424`) tucked into tall laced brown leather boots (`#543428`) with rolled leather cuffs, twin ankle buckle straps, dark toe caps, and dark soles.
- **Forms:**
  - **Form A (Unarmed):** Both hands free (no sword, no scabbard clutter); used across all exploration, movement, climbing, crouching, and hurt/defeat states.
  - **Form B (Armed — Combat):** Straight double-edged steel sword with antique gold diamond pommel and crossguard gripped in the near hand; used in `attack` and `victory`.

## Gameplay State Mapping
| Gameplay State (`Player.js` / Phaser) | Animation Key | Form |
|---|---|---|
| `idle` | `idle` | Armed (B) — Installed (`24` frames, 8 fps) |
| `walk` | `walk` | Armed (B) — Installed (`21` frames, 12 fps) |
| `run` | `run` | Unarmed (A) — Installed (`12` frames, 15 fps) |
| Jump start / rise / apex (`jump`) | `jump_anticipation`, `jump_ascent`, `jump_loop` | Unarmed (A) |
| `fall` | `fall` | Unarmed (A) |
| `land` | `land` | Unarmed (A) |
| `dash` | `dash` | Unarmed (A) |
| `attack` | `attack` | Armed (B) |
| `downAttack` | `downAttack` | Armed (B) *(vertical aerial pogo slash)* |
| `midair` | `midair` | Unarmed (A) *(apex hang near zero Y-velocity)* |
| `climb` / `climbDown` | `wall_climb` (or dedicated `climb`) | Unarmed (A) |
| `wall-slide` *(planned)* | `wall_slide` | Unarmed (A) |
| `wall-climb` *(planned)* | `wall_climb` | Unarmed (A) |
| `crouch` / `crouch-idle` *(planned)* | `crouch`, `crouch_idle` | Unarmed (A) |
| `hurt` (health > 0) | `damage` | Unarmed (A) |
| `hurt` (health === 0) | `defeated` | Unarmed (A) |
| `victory` *(planned)* | `victory` | Armed (B) |
| `heal` *(planned)* | `heal` | Form A (or Armed B toggle) |

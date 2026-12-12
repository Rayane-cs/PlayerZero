# World 01 Boss — The Guardian (`Mataha / Room 3`) Sprite Sheet Prompts

Directory of self-contained sprite sheet prompts and frame breakdowns for **The Guardian**, the World 01 (*Mataha*) Room 3 boss encounter configured in [Room3BossEncounter.js](../../../../src/engine/Room3BossEncounter.js) and [Renderer.js](../../../../src/engine/Renderer.js).

---

## Boss Character & Visual Locks
- **Archetype:** Towering ancient pyramid sandstone-and-bronze sentinel colossus (`rendered at 360 px height` in `Renderer.js`, roughly `~1.6×` Player Zero's height — heavy, monumental, implacable proportions).
- **Primary Reference:** [character_sheet.jpg](../../../../src/scenes/worlds/world-1/boss/character_sheet.jpg)
- **Armor & Silhouette Details:**
  - **Helmet:** Carved sandstone-bronze war helm with sweeping geometric meander crest fins, turquoise forehead diamond gem (`#69F4ED`), carved faceplate cheekbones/nose guard, and intensely glowing **turquoise slit eyes** (`#36C5C0` / `#69F4ED`).
  - **Chest Core & Cracks:** Massive segmented sandstone-bronze breastplate (`#B89868` warm sandstone highlight, `#7D6242` weathered bronze midtone, `#3F392F` dark stone recess) housing a **large faceted octagonal glowing turquoise crystal core** surrounded by luminous branching mana veins creeping across chest, shoulders, waist, and shins.
  - **Pauldrons, Skirt & Limbs:** Large rounded stone-carved shoulder pauldrons with maze spiral reliefs, heavy layered forearm gauntlets, wide meander-patterned waist belt with center turquoise gem buckle, tattered dusty beige-grey cloth war skirt beneath bronze hip tassets, and armored greaves with glowing turquoise knee/shin seams.
  - **Weapon:** Massive two-handed **ancient sandstone-bronze battleaxe / halberd** with long wrapped metal-and-wood shaft, pointed top spear spike, glowing diamond turquoise crystal embedded in the axe socket, and rune-etched glowing turquoise inscription down the curved single-edged blade face.
- **Technical Layout (`Renderer.js` Convention):**
  - **Strict Single Horizontal Row Grid:** `N` columns × `1` row with exact `320×384 px` upright slots (`idle`, `activation`, `damage`) or `384×384 px` wide cleave/collapse slots (`attack1`, `attack2`, `attack3`, `defeat`), `>= 15%` padding on all 4 sides (`middle 70%`), feet baseline fixed at `80%` down each cell, facing **right** (`engine flips via scale(boss.direction, 1)`).
  - Transparent `RGBA` PNG (or plain `#FFFFFF`), crisp dark charcoal ink outlines (`#191416`), controlled painterly-cel shading, sharp turquoise mana VFX (`#69F4ED` / `#36C5C0` / `#FFF8E7`) and warm sandstone dust (`#E8DCC3` / `#C8B496`) kept strictly within each cell's horizontal slice (`x = [i*W, (i+1)*W)` so `floor(x / frameWidth)` never bleeds into adjacent frames!).

---

## Boss Animation Index (`Room3BossEncounter.js`)

| # | Prompt File | State Key | Frames | Layout | FPS | Loop | Asset Path (`src/scenes/worlds/world-1/boss/`) |
|---:|---|---|---:|---|---:|---|---|
| 1 | [01-idle.md](./01-idle.md) | `idle` | 8 | `8 × 1` horizontal | 8 | Yes | [idle.png](../../../../src/scenes/worlds/world-1/boss/idle.png) |
| 2 | [02-activation.md](./02-activation.md) | `activation` | 13 | `13 × 1` horizontal | 8 | No | [activation.png](../../../../src/scenes/worlds/world-1/boss/activation.png) |
| 3 | [03-attack1.md](./03-attack1.md) | `attack1` | 8 | `8 × 1` horizontal | 12 | No | [attack1.png](../../../../src/scenes/worlds/world-1/boss/attack1.png) |
| 4 | [04-attack2.md](./04-attack2.md) | `attack2` | 13 | `13 × 1` horizontal | 12 | No | [attack2.png](../../../../src/scenes/worlds/world-1/boss/attack2.png) |
| 5 | [05-attack3.md](./05-attack3.md) | `attack3` | 16 | `16 × 1` horizontal | 12 | No | [attack3.png](../../../../src/scenes/worlds/world-1/boss/attack3.png) |
| 6 | [06-damage.md](./06-damage.md) | `damage` | 5 | `5 × 1` horizontal | 12 | No | [damage.png](../../../../src/scenes/worlds/world-1/boss/damage.png) |
| 7 | [07-defeat.md](./07-defeat.md) | `defeat` | 12 | `12 × 1` horizontal | 10 | No | [defeat.png](../../../../src/scenes/worlds/world-1/boss/defeat.png) |

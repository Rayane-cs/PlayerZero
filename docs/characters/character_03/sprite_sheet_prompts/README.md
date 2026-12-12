# Character 03 — Chaima Meddah — Sprite Sheet Prompts

Directory of self-contained **sprite sheet generation prompts** and frame-by-frame specifications for all **20 animations** matching Niro (`character_01`), tailored specifically to **Character 03 — Chaima Meddah** ([catalog](../../../../assets/character_03/character03_catalog.md)).

---

## Shared Character & Art Locks (Every Sheet)

- **Reference Image:** [character_03_chaima_sheet.jpg](../../../../assets/character_03/reference/character_03_chaima_sheet.jpg)
- **Character Design:** Chaima Meddah (Age 20, Student / Explorer, Informatics), ~4.2 head heights tall matching Player Zero: lush voluminous wavy dark espresso-brown hair (#2E221E/#4A3731) tied half-up in back with a dark brown ribbon bow and decorated with metallic pale-gold 5-point star hairclips in front bangs; expressive dark brown eyes (#3B2820), warm tan-peach skin, tiny gold crescent-moon necklace over fitted sleeveless black ribbed crop top, oversized off-shoulder bone-beige & dark chocolate cropped utility bomber jacket with heavy sleeves/cuffs, dark charcoal baggy cargo pants (#232022) with belt, metallic silver hip chain + cute cream cat-face keychain charm, dangling vertical black cargo straps, chunky laced combat boots, and matching cat-charm backpack.
- **Facing Convention:** FACE RIGHT: Author every frame facing RIGHT in side-three-quarter view (mirroring the left-facing side profile of the attached sheet cleanly to face right; draw ONLY full-body animation sprites — IGNORE all bio text, expression headboxes, and loose prop diagrams on the sheet!).
- **VFX Direction:** Crisp hand-drawn 2D cel-shaded action VFX baked cleanly inside frames (Moonlit Ivory (#FFF8E7), Starlight Pale-Gold (#F4D37B), System Turquoise-Cyan (#36C5C0 / #69F4ED), and crisp Dusty Grey/Ivory dust (#E8DCC3)) — razor sharp, zero blurry Gaussian smudges, zero floor drop shadows, and safely padded inside cell borders.

---

## Animation Index (20 Sheets — Matching Niro)

| # | Prompt File | Engine Key (`player-animations.js`) | Frames | Grid | FPS | Loop | Status |
|---:|---|---|---:|---|---:|---|---|
| 1 | [01-idle.md](./01-idle.md) | `idle` | 24 | `6 × 4` | 8 | Yes | Ready |
| 2 | [02-walk.md](./02-walk.md) | `walk` | 12 | `6 × 2` | 12 | Yes | Ready |
| 3 | [03-run.md](./03-run.md) | `run` | 12 | `6 × 2` | 15 | Yes | Ready |
| 4 | [04-jump-anticipation.md](./04-jump-anticipation.md) | `jump` | 6 | `3 × 2` | 24 | No | Ready |
| 5 | [05-jump-ascent.md](./05-jump-ascent.md) | `jump` | 10 | `5 × 2` | 14 | No | Ready |
| 6 | [06-jump-loop.md](./06-jump-loop.md) | `jump` | 8 | `4 × 2` | 12 | Yes | Ready |
| 7 | [07-falling.md](./07-falling.md) | `fall` | 10 | `5 × 2` | 12 | Yes | Ready |
| 8 | [08-landing.md](./08-landing.md) | `land` | 8 | `4 × 2` | 20 | No | Ready |
| 9 | [09-dash.md](./09-dash.md) | `dash` | 12 | `6 × 2` | 24 | No | Ready |
| 10 | [10-attack.md](./10-attack.md) | `attack` | 10 | `5 × 2` | 20 | No | Ready |
| 11 | [11-wall-slide.md](./11-wall-slide.md) | `wall-slide` | 8 | `4 × 2` | 12 | Yes | Ready |
| 12 | [12-wall-climb.md](./12-wall-climb.md) | `climb` | 12 | `6 × 2` | 12 | Yes | Ready |
| 13 | [13-crouch.md](./13-crouch.md) | `crouch` | 6 | `3 × 2` | 18 | No | Ready |
| 14 | [14-crouch-idle.md](./14-crouch-idle.md) | `crouch-idle` | 10 | `5 × 2` | 8 | Yes | Ready |
| 15 | [15-damage.md](./15-damage.md) | `damage` | 8 | `4 × 2` | 16 | No | Ready |
| 16 | [16-defeated.md](./16-defeated.md) | `death` | 16 | `4 × 4` | 12 | No | Ready |
| 17 | [17-victory.md](./17-victory.md) | `victory` | 14 | `7 × 2` | 12 | No | Ready |
| 18 | [18-heal.md](./18-heal.md) | `heal` | 16 | `4 × 4` | 16 | No | Ready |
| 19 | [19-midair.md](./19-midair.md) | `midair` | 10 | `5 × 2` | 12 | Yes | Ready |
| 20 | [20-down-attack.md](./20-down-attack.md) | `downAttack` | 10 | `5 × 2` | 20 | No | Ready |

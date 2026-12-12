# Character 02 — Blonde Desert Explorer — Sprite Sheet Prompts

Directory of self-contained **sprite sheet generation prompts** and frame-by-frame specifications for all **20 animations** matching Niro (`character_01`), tailored specifically to **Character 02 — Blonde Desert Explorer** ([catalog](../../../../assets/character_02/character02_catalog.md)).

---

## Shared Character & Art Locks (Every Sheet)

- **Reference Image:** [character_02_turnaround.jpg](../../../../assets/character_02/reference/character_02_turnaround.jpg)
- **Character Design:** Youthful nimble female adventurer (~4.2 head heights tall) matching Player Zero proportions: voluminous long golden-blonde wavy hair (#E5C185/#C79E63) flowing down past upper back with messy bangs, warm tan-peach skin (#D8AC94/#B98870), expressive amber-brown eyes (#4A2E20), dark brown draped neck cowl (#3B2920), beige rolled undershirt sleeves (#C4B299), fitted dark umber sleeveless vest with crossed chest harness & buckles (#4A3528/#B4A490), layered belt with waist pouches & thigh strap pouch, asymmetrical split brown adventure coat tassets, brown wrist bracers with dark fingerless gloves (#2C2424), dark brown tapered trousers (#3A2B24), and dual-buckle brown leather boots.
- **Facing Convention:** FACE RIGHT: Author every frame facing RIGHT in side-three-quarter view (mirroring the left-facing side profile of the attached reference cleanly to face right; ignore any vest inset diagrams or checkerboard pattern in the reference!).
- **VFX Direction:** Crisp hand-drawn 2D cel-shaded action VFX baked cleanly inside frames (Sandstone Gold (#E8B954 / #FFE6A3), Warm Ivory (#FFF8E7), Sandstone Dust (#E8DCC3 / #C8B496), and Turquoise accents (#36C5C0) on magic/focus) — razor sharp, zero blurry Gaussian smudges, zero floor drop shadows, and safely padded inside cell borders.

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

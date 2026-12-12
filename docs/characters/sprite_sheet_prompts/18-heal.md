# 18 — Healing / Focus Channel Animation (`heal`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(planned restoration / Focus channel animation)* |
| **Frames / Grid** | `16` frames (`4 columns × 4 rows`), uniform `256 × 256 px` cells (`1024 × 1024 px`) *(or `384 × 384 px` expanded VFX cells `[1536 × 1536 px]` if rendering wide overhead pillars)* |
| **Playback** | `16 fps` (`1.00 s` Focus gather → radiant burst → peaceful absorption), Loop: `No` *(one-shot)* |
| **Facing / Form** | Three-quarter front-right facing right (matching live `idle.png`), **Form A (Unarmed)** *(see Armed Match Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [idle.png](../../../assets/sprites/player/idle.png) |

---

## Motion Arc & Extraordinary VFX Direction ("Hollow Knight Focus × System Magic")
- **Core Action:** Player Zero anchors firmly into the ground, pulls his hands inward to gather vital soul energy at his heart (`Frames 01–06`), unleashes a **radiant turquoise-and-gold restoration burst that lifts his scarf and hair weightlessly upward** (`Frames 07–10`), and gracefully absorbs the shimmering energy as he settles back upright (`Frames 11–16`).
- **Heroic Color Harmony (Fits Player Zero & Mataha UI):**
  - **Core Soul Glow:** Luminous pure warm ivory (`#FFF8E7`)
  - **Primary Energy / Magic:** Radiant System Turquoise (`#36C5C0`)
  - **Sacred Rune / Spark Accents:** Sandstone Antique Gold (`#D9A441` / `#FFE6A3`)
- **Crisp Open-Core VFX Discipline (Never Hide the Character!):** Render all healing rings, spiral helices, rune glyphs, shockwaves, and star sparkles as **razor-sharp, crisp hand-drawn 2D cel/vector shapes with open negative space** framing Player Zero's silhouette — **never** cover his face, eyes, or torso with muddy opaque white/cyan cloud smudges! Keep him standing `~200–208 px` tall in every frame matching `idle.png`, giving the VFX generous space all the way out to the inner cell borders (`±110 px` left/right aura, `25 px` overhead flame/pillar clearance, grounded rune disc flat across bottom floor plane).

---

## Frame-by-Frame Breakdown (16 Frames, `4 × 4` Grid)

### Row 1 (`R1C1`–`R1C4`: Ground Anchor → Rune Circle Activation & Energy Gather)
| Frame | Cell | Phase | Body, Pose & Scarf | Extraordinary Baked VFX (`#36C5C0` Turquoise · `#D9A441` Gold · `#FFF8E7` Ivory) |
|---:|---|---|---|---|
| **01** | `R1C1` | Focus Start | Braced calm 3/4 stance (`~3 px` slight knee settle, boots planted symmetrically), **eyes closing peacefully in focus** | Crisp **geometric turquoise & gold ground rune circle** snaps faintly flat under his boots; 3–4 tiny spiraling turquoise wisps peel inward from floor corners |
| **02** | `R1C2` | Hand Cupping | Both elbows draw smoothly inward bringing open fingerless-gloved hands together just ahead of sternum/solar plexus; chin tilts down calmly | Ground rune ring illuminates sharply with **glowing antique-gold (`#D9A441`) perimeter tick notches**; two curling turquoise ribbon trails begin twisting upward past boots |
| **03** | `R1C3` | Spiral Channel 1 | Chest expands steadily; **hair crown & two frayed crimson scarf tails begin lifting softly upward** from rising energy draft | **Twin counter-rotating cel-ink energy helices (`1 vibrant turquoise #36C5C0, 1 warm gold #D9A441`)** coil swiftly upward past shins/knees; first glowing ivory-white core orb (`~10 px`) sparks inside cupped hands! |
| **04** | `R1C4` | Spiral Channel 2 | Shoulders pull taut; tunic skirt flares outward symmetrically as upward mana pressure builds | Counter-rotating double helices wrap smoothly up past belt/hips, shedding sharp tiny **4-point diamond heal sparkles & floating orbs**; chest energy orb swells brighter (`#FFF8E7` core + `#36C5C0` halo) |

### Row 2 (`R2C1`–`R2C4`: Rising Levitation Aura → **Heartburst Climax!**)
| Frame | Cell | Phase | Body, Pose & Scarf | Extraordinary Baked VFX (`#36C5C0` Turquoise · `#D9A441` Gold · `#FFF8E7` Ivory) |
|---:|---|---|---|---|
| **05** | `R2C1` | Surge Build | Torso arches back slightly (`~5°` proud intake), hair spikes lift higher, crimson tails float out `~25°` upward-left | Ground rune disc spins into crisp layered **concentric magic rings + glowing triangular glyph ticks**; spiral energy ribbons climb past chest framing his outstretched scarf and wrists tightly |
| **06** | `R2C2` | Critical Charge | Tense compressed climax! Knees bent lightly coiled, cupped hands trembling softly over blinding heart orb, coat tails floating buoyant | Heart core orb compresses fiercely (`bright starburst spikes radiating from between hands`), while an **inner cyan focus diamond halo** aligns behind his chest (`never obscuring face`) |
| **07** | `R2C3` | Release Snap | **Eyes snap wide open flashing luminous pale-turquoise!** Hands fling cleanly outward-wide at hip/chest level (`arms thrown heroically open!`), chin lifting | Initial **explosion flash**: concentric white-gold ring bursts cleanly around hands & ribs while the floor rune circle radiates jagged vertical upward energy spears around his boots |
| **08** | `R2C4` | **PEAK RESTORATION BURST!** | **Heroic climax pose:** proud open chest (`~10°` triumphant lift), arms spread gracefully wide, **hair & two crimson scarf tails billowing high in full radiant updraft!** | **SHOWSTOPPER FRAME:** Bold, razor-sharp **expanding crystalline starburst + double turquoise/ivory shockwave arc** erupting radially around torso, **luminous translucent vertical soul pillar ribbons** surging cleanly upward from glowing floor runes past crown spikes, bursting **gold & turquoise 4-point sparkles, rising healing orbs, and shimmering energy shards** filling the frame around him! |

### Row 3 (`R3C1`–`R3C4`: Swirling Ascending Cascade → Harmonious Glow)
| Frame | Cell | Phase | Body, Pose & Scarf | Extraordinary Baked VFX (`#36C5C0` Turquoise · `#D9A441` Gold · `#FFF8E7` Ivory) |
|---:|---|---|---|---|
| **09** | `R3C1` | Cascade Peak | Holds open uplifted posture calmly while fierce burst turns serene; bright hopeful eyes (`restored vigor`) | Vertical pillar splits into **sweeping soaring turquoise & gold spiral flame ribbons** dancing upward beside shoulders & above scarf, surrounded by abundant sparkling floating heal motes & rising diamond shards |
| **10** | `R3C2` | Orbiting Petals | Arms ease halfway inward smoothly, tunic hem settling cleanly from peak updraft | Expanding shockwave ring dissipates crisply near outer aura edge; **glowing rune glyphs / lotus-like gold energy petals & rising turquoise orbs** spiral elegantly higher above head and chest |
| **11** | `R3C3` | Warm Absorption 1 | Hands return relaxed toward waist sides; shoulders drop comfortably into healed calm poise (`soft confident half-smile`) | Upper rising turquoise flame ribbons shrink gracefully into delicate twinkling vertical spark trails; ground rune circle begins breaking into clean floating dotted gold rune segments |
| **12** | `R3C4` | Warm Absorption 2 | Standing tall and refreshed (`~4.2`-head height aligned cleanly on ground line); crimson scarf tails float gently back downward | Only **luminous ascending turquoise/ivory spark motes, faint gold stardust sparkles**, and thinning soft ring fragments along boot line remain |

### Row 4 (`R4C1`–`R4C4`: Residual Shimmer Dissolve → Clean Idle Return)
| Frame | Cell | Phase | Body, Pose & Scarf | Residual VFX Cleanup |
|---:|---|---|---|---|
| **13** | `R4C1` | Shimmer Fade 1 | Boots planted seamlessly on ground line; calm upright alert posture matching `idle` stance | Ground ring fully faded; ~6–8 crisp tiny floating turquoise & gold star-motes drifting softly upward around torso and scarf |
| **14** | `R4C2` | Shimmer Fade 2 | Subtle calm inhale (`chest settled cleanly`), scarf trailing near `~40°` down-left | ~3–4 tiny upper-air turquoise sparkle motes lifting clear near shoulders & crown |
| **15** | `R4C3` | Cool-Down Ease | Head, knees, tunic folds, and relaxed left arm match `idle` Frame 01 alignment | Single final faint ivory-turquoise star glint dissolving near upper scarf/crown |
| **16** | `R4C4` | Idle Seamless Ready | 100% crisp, energized, VFX-free ready rest stance bridging invisibly into `idle` Frame 01 | **Completely clear transparent air** (`zero lingering sparks`) |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` and `assets/sprites/player/idle.png`.*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; gripping straight double-edged steel sword (#B7B5B5 blade, #37373E fuller, antique gold crossguard & diamond pommel #BB804F) in his right hand
ANIMATION: mystical Focus healing ritual (floor rune gather -> twin energy helices -> radiant heartburst -> clean settle), 16 frames, played left to right (top to bottom if multi-row):
- Row 1 (1–4 Focus Gather): 1 calm braced stance closing eyes as glowing System Turquoise (#36C5C0) & Antique Gold (#D9A441) geometric floor rune circle, twin rising turquoise-gold soul helices, radial ivory-turquoise heartburst, and crisp star sparkles ignites flat beneath boots -> 2 hands cup at chest -> 3–4 twin turquoise & gold spirals climb up legs around glowing white heart orb as two tattered crimson scarf tails and flared navy tunic skirt lift gently.
- Row 2 (5–8 Critical Burst Climax): 5–6 concentric halos spin tightly behind torso above chest orb -> 7 eyes glow pale-turquoise throwing arms cleanly open -> 8 PEAK BURST: double radial turquoise-ivory shockwave ring, crisp rising vertical soul pillar ribbons, and 4-point star sparkles (scale whole hero + rings/pillar neatly into middle 70% of cell so ZERO aura touches cell borders!).
- Row 3 (9–12 Cascade Absorption): soaring double-helix ribbons & glowing gold petals swirl softly -> relax happily into peaceful absorption as rings fade into ascending motes.
- Row 4 (13–16 Shimmer Cool-Down): 13–15 delicate rising turquoise-gold star motes fade clear -> 16 crisp VFX-free resting pose.

LAYOUT (strict):
- Canvas 1024x1024 px, divided into an exact grid of 4 columns x 4 rows.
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
- Keep character face/eyes completely clear inside open crisp vector-style VFX rings — never cover body with milky white fog blobs.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism.
```

> **Armed Match Swap Line (Recommended if matching installed `idle.png` & `walk.png`):** Replace `FORM A (UNARMED)` with: `"FORM B (ARMED — KNIGHTLY FOCUS): Right hand holds the steel sword vertically centered or braced proudly across sternum/forearm (#B7B5B5 blade catching golden-turquoise magic sheen, antique gold guard at heart level during Frames 2–6, swinging open smoothly outward-right clear of torso during the Peak Burst Frames 7–9, and settling cleanly down-right by Frames 13–16 matching idle.png!), while left fingerless-gloved hand channels the glowing heart orb at chest."`

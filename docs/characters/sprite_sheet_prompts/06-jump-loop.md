# 06 — Jump Loop / Apex Hold (`jump-loop`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(buoyant mid-air hold/hang at jump apex or double-jump transition)* |
| **Frames / Grid** | `8` frames (`4 columns × 2 rows`), uniform `256 × 256 px` cells (`1024 × 512 px`) |
| **Playback** | `12 fps`, Loop: `Yes` |
| **Facing / Form** | Three-quarter / side-right facing right, **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png), [05-jump-ascent.md](./05-jump-ascent.md) Frame 10 |

---

## Motion Arc & Quality Goals
- **Core Action:** Weightless mid-air hang/turnover around the jump peak (`~0` vertical gravity moment): torso hovers evenly centered in the cell with subtle `1–2 px` gentle hang float, staggered bent knees shifting subtly for lifelike responsiveness, flared coat hem gently waving, and both crimson scarf tails cycling smoothly in an undulating horizontal wave.

---

## Frame-by-Frame Breakdown (8 Frames, `4 × 2` Grid)

| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Apex Hover 1 | Upright centered aerial torso facing right; alert determined eyes looking ahead | Lead knee bent forward at `~40°`, trailing leg bent relaxed slightly lower behind | Arms held out at comfortable `~25°` mid-air balance; scarf base billows near horizontal (`tails separated clearly`) |
| **02** | `R1C2` | Scarf Crest Wave 1 | Torso holds buoyant elevation (`1 px` subtle lift); hair bangs lightly lifted | Front boot shifts subtly down; rear knee keeps compact tucked angle | Both arms float gently slightly higher at shoulders; first traveling S-wave lifts scarf mid-section |
| **03** | `R1C3` | Crest Peak Hold | Head & chest poised lightly at top of float; tunic hem lifts slightly | Front foot dips gently while trailing leg tucks cleanly slightly behind | Left & right hands open lightly in poised balance; horizontal wind ripple reaches tattered ends |
| **04** | `R1C4` | Turnover Begin | Faint natural apex tilt (`2°` forward anticipation toward descent) | Both knees stay bent & tucked neatly in staggered aerial read | Arms lower slightly toward ribs; scarf tails tip subtly upward (`~10°` above collar) as gravity begins catching |
| **05** | `R2C1` | Buoyant Drift 1 | Torso relaxes down `1–2 px` softly (`no ground snap`); chin level | Staggered legs subtly scissor-adjust (`front thigh eases lower`) | Wrists soften gracefully beside waist; second continuous wave swells at scarf neck wrap |
| **06** | `R2C2` | Buoyant Drift 2 | Calm mid-air hang; hair crown settles subtly from lift | Boots hang comfortably angled down; crisp ankle & cuff silhouette | Tunic skirt edges ripple backward; upper crimson tail crests gently while lower tail dips |
| **07** | `R2C3` | Mid-Wave Return | Torso recovers upward `1 px` cleanly to maintain loop height stability | Lead knee raises slightly back toward Frame 01 stagger | Arms re-lift smoothly to balanced aerial readiness; mid-scarf wave reaches trailing tips |
| **08** | `R2C4` | Loop Bridge | Identical height, posture, and shoulder balance returning smoothly to Frame 01 | Matching Frame 01 knee bend & boot spacing | Scarf tails sweep smoothly back to Frame 01 horizontal entry |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (plus `02_master_reference_unarmed.png`).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: weightless zero-gravity mid-air apex hang loop with subtle breeze wisps, 8 frames, played left to right (top to bottom if multi-row):
  1–4 Apex Hover Rise: centered upright aerial poise (lead knee ~40° forward, back knee relaxed slightly lower, arms spread comfortably for balance), two tattered crimson scarf tails and flared navy tunic skirt billowing smoothly near horizontal beside thin delicate curving ivory-turquoise breeze ribbons inside cell bounds.
  5–8 Buoyant Hang Drift: gentle ~1–2 px hang float -> secondary wave rippling evenly along trailing hair/straps -> smooth return matching Frame 1 seamlessly.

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
- Use the same pivot in every frame. Anchor body center consistently at cell center (X center, Y center) across every frame inside middle 70% padding.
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

> **Armed Match Swap Line:** Replace `FORM A (UNARMED)` with `"FORM B (ARMED): Right hand holds the steel sword angled cleanly down-right clear of legs throughout every floating frame while left arm balances freely."`

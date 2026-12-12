# 12 — Wall Climb / Ladder Climb (`wall-climb` / `climb`)

| Property | Value |
|---|---|
| **Status** | Ready to generate *(maps to `climb` / `climbDown` in [player-animations.js](../../../src/player-animations.js#L71) and planned wall-climb traversal)* |
| **Frames / Grid** | `12` frames (`6 columns × 2 rows`), uniform `256 × 256 px` cells (`1536 × 512 px`) |
| **Playback** | `12 fps`, Loop: `Yes` *(seamless vertical hand-over-hand climb loop)* |
| **Facing / Form** | **3/4 back-side climbing an invisible vertical surface / ladder** (clean Back & Side turnaround visibility, or left-edge wall climb), **Form A (Unarmed)** *(see Armed Swap Line below)* |
| **Primary References** | [character-design.png](../../../assets/characters/player/reference/character-design.png) (Back view #5 & 3/4 view #2) |

---

## Motion Arc & Quality Goals
- **Core Action:** Clear alternating limb-by-limb upward climb (`right hand + left knee reach high` → `pull body up` → `left hand + right knee reach high` → `pull body up`), showing continuous weight shift in shoulders, hips, belt buckle/strap, and swinging crimson scarf tails behind the back.
- **Engine Climb Usage:** Note [Player.js](../../../src/Player.js) also uses `climbDown` which reverses or reuses `climb` (`getPlayerAnimationName("climbDown") -> "climb"`). Keeping the vertical torso centered cleanly in the `256 × 256` cell makes looping upward and downward super readable!

---

## Frame-by-Frame Breakdown (12 Frames, `6 × 2` Grid)

### Row 1 (`R1C1`–`R1C6`: Half-Cycle A — Right Arm Reach & Pull Up)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **01** | `R1C1` | Reach Start A | 3/4 back-right climb posture (`chest near vertical climb plane`), head angled slightly up watching upper grip | Right knee tucked comfortably up stepping onto invisible rung/hold; left leg stretched lower supporting weight | Right fingerless glove reaches high above head grasping upper hold; left glove holds waist/chest hold; crimson tails hang down-left |
| **02** | `R1C2` | Mid Pull A | Shoulders tilt gently left-up as torso pulls steadily upward past grip | Right leg straightens smoothly pressing down to lift hips; left knee begins lifting upward | Right elbow bends pulling downward toward shoulder level; left arm steadies chest hold (`ready to release`); scarf swings left cleanly |
| **03** | `R1C3` | Peak Pull / Pass A | Torso centered cleanly at mid-pull (`belt level steady`) | Both knees momentarily staggered around hip/mid-thigh level (`weight transferring onto right boot`) | Right forearm tucked tight beside cheek/shoulder gripping chest hold; left hand opens releasing lower hold to reach up; tails ripple down-right |
| **04** | `R1C4` | Hand Release A | Head turns subtly slightly up-left/right tracking rising left hand; shoulders pivot naturally | Right leg planted straight below hip supporting; left knee bends high upward (`shin raised`) | Left glove shoots upward smoothly past ear/shoulder reaching for next high grip; right hand braces lower at chest; scarf sways gently |
| **05** | `R1C5` | High Reach A | Slight upward shoulder reach tilt (`spine extends smoothly up`) | Left knee reaches peak high step (`foot poised to plant on high step`); right leg extended cleanly straight below | Left hand locks near full upward reach overhead; right forearm holds near belt/chest; coat skirt drapes cleanly back |
| **06** | `R1C6` | Grip Set A | Stable poised transition pause right as left hand & left boot catch the upper holds | Left boot plants firmly on upper rung/hold (`knee bent`); right toe finishes bottom push | Left hand firmly anchored overhead, right glove preparing to push past chest; red scarf tails settle gently downward toward left |

### Row 2 (`R2C1`–`R2C6`: Half-Cycle B — Left Arm Pull & Right Reach Back to Frame 01)
| Frame | Cell | Phase | Body & Head | Legs & Boots | Arms & Scarf |
|---:|---|---|---|---|---|
| **07** | `R2C1` | Mid Pull B (Mirror 2) | Mirror of Frame 02: torso pivots cleanly upward-right pulling weight under left hand | Left leg pushes down straightening hips cleanly; right knee unlocks beginning upward knee drive | Left elbow bends downward toward left shoulder/ear pulling body up; right hand steadies at chest; crimson tails swing gently right |
| **08** | `R2C2` | Passing B (Mirror 3) | Balanced vertical torso directly centered (`clean nape hair & scarf collar visible`) | Both boots pass symmetrically mid-height as weight locks onto left boot | Left arm tucked securely holding chest rung; right fingerless glove releases lower hold swinging out slightly to climb; tails ripple |
| **09** | `R2C3` | Reach Climb B (Mirror 4) | Chin lifts softly upward-right tracking right glove climbing overhead | Left boot straight beneath hip supporting cleanly; right knee bends higher toward waist | Right arm reaches decisively upward past chin/shoulder toward top grip; left hand braces firmly at mid-chest; scarf sways smoothly left |
| **10** | `R2C4` | High Reach B (Mirror 5) | Right shoulder lifts neatly extending reach (`matches Frame 05 mirror`) | Right knee peaks up forward (`boot ready to step onto hold`); left leg extends straight below | Right glove reaches full height overhead (`fingers gripping cleanly`); left hand holds tight at chest; tunic skirt hangs cleanly down |
| **11** | `R2C5` | Grip Lock B (Mirror 6) | Upper body poised right as right hand catches top hold cleanly | Right boot plants firmly on high foothold (`knee bent`); left leg fully extended below | Right arm taut high above head, left arm lowered toward waist height; frayed red scarf drops cleanly back down-left |
| **12** | `R2C6` | Loop Bridge | Smooth downward settle into exact grip spacing & scarf swing matching Frame 01 | Right knee bent high supporting, left boot poised low behind (`matches Frame 01 stance`) | Right arm overhead grip, left arm mid-chest grip; crimson scarf returns identically into Frame 01 sway |

---

## Copy-Paste Sprite Sheet Generation Prompt

*Attach `assets/characters/player/reference/character-design.png` (specifically referencing the Back view & 3/4 view for spiky nape hair, back crimson scarf wrap, and back tunic silhouette).*

```text
Create a 2D sprite sheet in a hand-drawn style.

SUBJECT: Nimble youthful male adventurer (Player Zero / Niro from attached reference): ~4.2 head heights tall, messy spiky dark-brown hair (#3A2D2C/#59433D), warm peach skin (#F8BEA0/#D4967B), large determined dark eye, thick layered crimson red neck scarf with two long tattered/frayed trailing tails (#B92E35/#86242B), high-collared dark slate-navy flared tunic (#32323F) with rolled sleeves, brown leather belt with rectangular antique gold buckle (#BB804F), brown forearm bracers, dark charcoal fingerless gloves (#2C2424), dark tapered trousers, tall cuffed laced brown leather boots (#543428) with dark toe caps; BOTH hands completely empty (NO sword, NO hilt, NO scabbard anywhere)
ANIMATION: alternating hand-over-hand vertical climb on invisible rungs with subtle grip dust motes, 12 frames, played left to right (top to bottom if multi-row):
  1–6 Half-Cycle A: 1 right glove high overhead & right knee bent up, left glove at chest -> 2 right arm pulls torso up kicking tiny subtle toe dust wisp -> 3 shifts weight centered -> 4–5 left arm shoots up past ear as left knee drives high -> 6 left grip locks upper hold with faint chalk dust pinch.
  7–12 Half-Cycle B (Mirror A): 7 left pulls up kicking tiny toe dust -> 8 right unlocks lower hold -> 9–10 right arm reaches overhead with right knee up -> 11 right sets upper hold -> 12 smooth rhythmic bridge back to Frame 1 (NO ladder rungs or stone wall drawn!).

LAYOUT (strict):
- Canvas 1536x512 px, divided into an exact grid of 6 columns x 2 rows.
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
- Use the same pivot in every frame. Center body torso horizontally at X = cell center and vertically at Y = 50% so reaching overhead hands stay inside 15% top cell padding.
- Keep the same character scale in every frame, with no zooming or perspective changes.
- Only the pose changes between frames, never the position of the character in the cell.
- Consistent 3/4 back-right view climbing upward in every frame.

BACKGROUND:
- Flat solid pure white #FFFFFF background (or #FF00FF magenta if preferred for light highlights), identical in every cell, with no gradient, texture, scenery, ground line, or cast shadow.
- Do not use that background color anywhere on the character.

STYLE:
- Hand-drawn 2D look: ink outlines with consistent line weight (#191416), slightly imperfect lines, flat colors with simple cel or painterly shading.
- Same palette, proportions, outfit, and design across all frames.
- Keep baked action/combat VFX (dust wisps, wind streaks, crescent slash arcs, heal runes) strictly inside each pose's own cell padding — no motion blur, speed lines, glow, or particles that cross into a neighboring cell.

NEGATIVE (avoid): overlapping frames, touching frames, cropped limbs, uneven grid, different frame sizes, drifting character position, extra characters, text, watermarks, 3D rendering, photorealism, wooden ladder rungs, rock cliff, stone bricks.
```

> **Armed Match Swap Line (if keeping sword across climb):** Add `"Keep the sheathed/holstered or diagonally slung steel sword across his back OR carried clipped behind waist clear of hands so both fingerless-gloved hands remain completely free to grip overhead."`

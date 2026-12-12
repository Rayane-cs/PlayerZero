---
name: 2d-art-direction
description: >
  Plan, create, or review consistent 2D platformer art for characters,
  environments, props, enemies, and effects. Use for visual language, palette,
  lighting, silhouette readability, asset consistency, and production quality.
---

# 2D art direction for platformers

Define a cohesive visual language for characters, environments, enemies, props,
effects, and world-specific content. Art must support movement and combat
readability at real gameplay scale, not just look polished in isolation.

## Production workflow

1. **Audit the game.** Inspect player and enemy sprites, backgrounds, tilesets,
   UI, camera zoom, render scale, display filtering, and target viewport sizes.
   Mark assets approved, placeholder, or inconsistent.
2. **Write a compact art brief.** Specify world mood, influences, shape
   language, materials, lighting direction, perspective, outline treatment,
   and emotional contrast. Describe what should remain original rather than
   copying a reference literally.
3. **Create palette roles.** Define named colors for world base, shadow,
   highlight, player, enemies, interactables, hazards, feedback, and text.
   Record exact values and uses. Keep gameplay accents distinct from
   decoration.
4. **Define scale and hierarchy.** Set expected player size, prop scale,
   terrain detail, foreground separation, and minimum size for critical cues.
5. **Establish consistency rules.** Specify light direction, shadow softness,
   edge contrast, perspective, texture density, material response, and how
   characters relate to the world's architecture.
6. **Create and review in context.** Compare related assets side by side, then
   render them in the actual level at normal camera scale and during motion.
   Update the brief for intentional exceptions.

## Character and environment standards

- Keep character proportions, facial features, costume details, line weight,
  palette, lighting, and materials consistent across idle, locomotion, jump,
  attack, damage, and interaction art.
- Characters need distinctive silhouettes and readable facing direction.
  Avoid tangencies where weapons, hair, limbs, or effects merge with the body.
- Separate the playable floor from distant architecture through value,
  contrast, edge treatment, and depth; do not rely on hue alone.
- Give foreground, gameplay plane, midground, and background different
  contrast and detail budgets. Parallax should reinforce depth, not compete
  with the player.
- Apply material cues consistently: stone wear, metal highlights, fabric
  folds, foliage edges, and magical light should obey shared rules.
- Never let decoration imply a safe ledge, opening, pickup, or collision edge
  that gameplay does not provide.
- Reserve the strongest contrast and animation for player-critical cues such
  as hazards, rewards, damage, and interactable objects.
- Preserve true alpha for layered sprites. Inspect stray pixels and alpha
  fringes against both light and dark scenes.
- Check assets flipped, cropped, scaled, and filtered as the runtime displays
  them. Avoid details that vanish or become noise at normal play zoom.

## Palette and lighting checklist

- [ ] Palette has named roles, exact values, and light/dark usage.
- [ ] Player and critical objects contrast against relevant backgrounds.
- [ ] Grayscale view preserves silhouettes and gameplay priority.
- [ ] Light direction, bounce light, and shadow softness agree across a scene.
- [ ] Materials are distinct without changing rendering rules between
  neighboring assets.
- [ ] UI, particles, and level art share accent meanings without competing.
- [ ] Critical states are also distinguished by shape, icon, or motion, not
  color alone.

## Example: preserve a world-specific palette

For the established Mataha world, use its existing palette roles instead of
inventing a conflicting one:

| Role | Color | Example use |
|---|---|---|
| Sandstone accent | `#D9A441` | Rewards and selected details |
| Turquoise | `#36C5C0` | Magical energy and secondary interaction |
| Deep background | `#11100D` | Dark recesses and interface surfaces |
| Dark brown | `#21190F` | Stone shadow and warm materials |
| Antique gold | `#8C6A2D` | Aged metal and subdued engraving |
| Warm ivory | `#E8DCC3` | Readable text and bright stone |

Pair sandstone architecture with restrained turquoise energy and ancient
geometric motifs. Keep the player and collectibles clearer than carved
background ornament. This is world-specific, not a global palette.

## Common mistakes

- Approving art only on a flat preview background instead of in the level.
- Adding detail before silhouette, value hierarchy, and route readability work.
- Using one saturated accent for scenery, enemies, hazards, and rewards.
- Mixing pixel art, painted art, and clean vector shapes without a unifying
  treatment.
- Changing character proportions, foot position, or outline weight between
  animation states.
- Letting decoration resemble a platform or interaction target.
- Guessing missing palette, lighting, or asset specifications.

## Delivery checklist

- [ ] State the visual rules and deliberate exceptions.
- [ ] Reuse or revise existing assets before introducing duplicates.
- [ ] Compare character and environment consistency in the target scene.
- [ ] Review at native gameplay size, thumbnail size, and grayscale.
- [ ] Report missing references, source art, or uncertain dimensions.

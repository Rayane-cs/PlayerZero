---
name: tileset-design
description: >
  Design, extend, or validate 2D platformer tilesets and Tiled integration.
  Use for tile grids, seamless edges, terrain transitions, collision shapes,
  Tiled metadata, or Phaser 4 Tilemap implementation.
---

# Tileset design for Tiled platformers

Design tilesets as visual building blocks and reliable level-authoring tools.
Tile metadata, artwork, terrain transitions, and collision must agree with the
coordinate system and runtime loader.

## Workflow

1. **Inspect the project.** Confirm Tiled version/export format, map
   orientation, tile size, tileset source, offsets, layer order, render scale,
   collision rules, and Phaser version. Do not change grid size without
   measuring existing maps and assets.
2. **Audit the source image.** Record image width/height, tile width/height,
   rows, columns, margin, spacing, scale, and transparent padding. Confirm
   every tile index maps to its expected artwork.
3. **Plan terrain families.** Specify fill, top/bottom edges, left/right ends,
   inner and outer corners, cliffs, slopes, ledges, transitions, and
   decorative variants before producing isolated tiles.
4. **Separate art from collision.** Define which cells or object shapes are
   solid, one-way, climbable, damaging, or visual only. Keep the project's
   existing layer and property conventions.
5. **Build seam test maps.** Assemble long horizontal runs, vertical joins,
   corners, slopes, mixed terrain, and chunk boundaries. Inspect at native
   resolution and in-game camera scale.
6. **Validate in Tiled and Phaser.** Reopen and save through Tiled, then load
   the exported map in runtime. Check rendering, tile IDs, offsets, collision,
   camera movement, and unsupported features.

## Grid and art standards

- Tile origins align to a single declared grid. Store margins, spacing, and
  offsets in TSX or embedded map metadata rather than compensating in code.
- Use consistent pixel density, perspective, lighting direction, edge
  treatment, and material scale within a terrain family.
- Keep art within cell bounds unless overhang is deliberate and renderer layer
  ordering supports it.
- Include enough variants to construct every required edge and corner without
  stretching or reusing an incorrect transition.
- Avoid obvious periodic patterns in long ground runs; use authored variants
  without changing collision.
- Keep fill tiles visually quiet and terrain-defining edges clear at play zoom.
- Verify tile count and columns after export. A wrong count can remap IDs and
  break existing levels.

## Collision design

- Collision follows the playable surface, not the full bounding box of
  decorative art.
- Use simple shapes and few segments. Use polygons only when movement
  genuinely requires a slope or irregular boundary.
- Use one-way platforms only where landing from above and passing through from
  below are both intentional and supported by the game physics.
- Keep climb zones, damage zones, checkpoints, and interaction triggers on
  clearly named object layers, separate from solid collision.
- Match collision seams exactly across adjacent tiles and slope joins.
- Test moving platforms, dropped objects, and player hitboxes against
  representative edges, not just a flat floor.
- Do not assume Phaser automatically interprets every Tiled collision shape
  or tileset object property; check the supported parser and runtime setup.

## Phaser 4 and Tiled integration

For a supported Tiled JSON map, load the map and tileset image in `preload()`,
then link the image to the exact tileset name exported by Tiled:

```js
preload() {
  this.load.tilemapTiledJSON("level", "/assets/level.json");
  this.load.image("terrain-image", "/assets/terrain.png");
}

create() {
  const map = this.add.tilemap("level");
  const terrain = map.addTilesetImage("terrain", "terrain-image");
  if (!terrain) throw new Error("Tiled tileset name did not match.");

  const ground = map.createLayer("Ground", terrain);
  ground.setCollisionByProperty({ collides: true });
  this.physics.add.collider(this.player, ground);
}
```

Use exact Tiled layer/tileset names. `overlap` is for triggers that must not
separate bodies; use `collider` for solid platforms. Tiled object layers can
hold custom triggers and entities; validate object origins and properties
against runtime. Phaser's Tiled parser does not support collection-of-images
tilesets; use a supported single-image tileset or the project's own loader.

For large orthogonal single-tileset layers, consider `TilemapGPULayer` only
after profiling and checking constraints: WebGL only, 4096 by 4096 tile limit,
one tileset per layer, and explicit data-texture regeneration after runtime
edits. Use CPU `TilemapLayer` when broader map support or editing behavior is
needed.

## Common mistakes

- Exporting map dimensions that differ from the actual image grid.
- Adding a tile in the middle of a tileset and shifting IDs used by existing
  maps.
- Testing adjacent tile pairs but missing outer corners or long-run repetition.
- Using the art silhouette as an oversized collision box.
- Marking hazards as solid or letting decorative tiles acquire collision.
- Assuming a Tiled layer name, tileset name, or shape is supported without
  checking the Phaser parser and game loader.

## Validation checklist

- [ ] Tile size, rows, columns, count, margins, and spacing match the source.
- [ ] Terrain edges, corners, slopes, and transitions join seamlessly.
- [ ] No seams appear at camera scale or map chunk boundaries.
- [ ] Collision matches the actual surface and is separate from decoration.
- [ ] Tiled names, properties, and layer order match runtime expectations.
- [ ] A representative exported map loads and collides correctly in Phaser 4.

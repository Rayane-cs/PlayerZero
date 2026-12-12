---
name: sprite-sheet-animation
description: >
  Create, integrate, or debug 2D game sprite sheets and animations. Use for
  frame dimensions, alignment, pivots, state timing, frame ordering, Phaser 4
  spritesheet loading, animation playback, or hitbox alignment.
---

# Sprite sheet animation for platformers

Create sprite sheets that crop predictably, preserve character identity, and
communicate movement states at gameplay scale. Use installed Phaser 4 APIs
when implementing in Phaser; inspect an existing project's engine and
conventions before changing code.

## Workflow

1. **Inspect the runtime.** Identify Phaser version, renderer, loader
   lifecycle, animation keys, state machine, scaling, camera, physics bodies,
   input, and object cleanup. Reuse existing helpers.
2. **Measure the image.** Record exact file dimensions, frame width/height,
   count, rows/columns, margins, spacing, alpha, and unused pixels. Determine
   whether it is a fixed grid or named atlas.
3. **Plan states and transitions.** List required states, which loop, which
   play once, interruption rules, and how each transition follows gameplay
   conditions.
4. **Stabilize frame geometry and pivot.** Align feet, base, and pivot across
   frames. Choose frame pivot metadata or an explicit origin; keep visual
   origin independent of physics body size.
5. **Define order and timing.** Set exact frame sequences, frame rates, loop
   counts, one-shot events, and meaningful holds.
6. **Integrate and verify.** Load assets in Scene `preload()`, define shared
   animations once, play on the correct Sprite, and validate transitions in
   motion at actual game scale and camera zoom.

## Frame production standards

- Keep every frame the same canvas size and pixel density. Align ground
  contact, character baseline, center of mass, and root motion consistently.
- Keep proportions, costume, palette, lighting, outline weight, and facing
  consistent across all animation sheets.
- Avoid cropping hands, weapons, effects, hair, or feet. Include enough
  transparent padding for motion without allowing sprites to jump visually.
- Export a real alpha channel; inspect transparent edges over light and dark
  backgrounds for matte fringes and stray pixels.
- For a uniform grid, calculate valid frames from image dimensions, margin,
  and spacing. Confirm the last frame fits; report extra pixels rather than
  silently changing frame width.
- Use an atlas for irregularly packed or named frames. Do not treat an atlas
  as an evenly spaced spritesheet.
- Record measured runtime dimensions and asset paths in one authoritative
  place. Do not rely on nominal brief dimensions when the file differs.

## State and timing guidance

- **Idle:** subtle breathing or motion; loop without a visible hitch.
- **Run:** readable footfalls, anticipation, and recovery; verify loop cadence
  against character speed.
- **Jump/fall/land:** states follow actual takeoff, apex, descent, and grounded
  transitions; avoid switching on a guessed timer alone.
- **Attack:** telegraph, active frames, and recovery match gameplay hit windows.
  Keep hit logic deterministic and separate from cosmetic frames.
- **Damage/death:** show direction or severity clearly; define interruption
  and removal behavior.
- **Pickup/interact:** trigger once, prevent duplicate overlap events, and
  define completion and cancellation paths.
- Use `repeat: -1` for continuous loops and finite repeat counts for one-shots.
  Infinite animations do not emit `animationcomplete`; stop or transition
  explicitly.
- Choose a frame rate appropriate to the action. Do not use fast playback to
  conceal uneven frame spacing.

## Phaser 4 integration example

For a fixed grid, load measured dimensions in `preload()` and define the global
animation once in `create()`:

```js
preload() {
  this.load.spritesheet("hero-run", "/assets/hero-run.png", {
    frameWidth: 64,
    frameHeight: 64,
    margin: 0,
    spacing: 0
  });
}

create() {
  if (!this.anims.exists("hero-run")) {
    this.anims.create({
      key: "hero-run",
      frames: this.anims.generateFrameNumbers("hero-run", {
        start: 0,
        end: 7
      }),
      frameRate: 12,
      repeat: -1
    });
  }

  const hero = this.add.sprite(160, 320, "hero-run")
    .setOrigin(0.5, 1);
  hero.play("hero-run");
}
```

For a foot-anchored character, an explicit origin such as `(0.5, 1)` is often
useful; use `setOriginFromFrame()` when atlas pivot metadata is authoritative.
Arcade hitboxes should be set independently with `body.setSize()` and
`body.setOffset()`; animation frames must not silently resize collision.

For one-shot transitions, listen for a key-specific completion event or check
the completed animation key before starting the next state. Use Phaser 4
`this.load` in `preload()` and `this.anims.generateFrameNumbers()` for
spritesheets; use atlas frame names for packed atlases.

## Common mistakes

- Using a design brief's frame dimensions without measuring the delivered file.
- Mixing uneven cell sizes or transparent margins that shift feet between
  frames.
- Starting an animation over itself each frame and resetting its progress.
- Waiting for completion from an infinite loop.
- Tying physics body size to the current visual frame.
- Defining the same global animation repeatedly in multiple Scenes.
- Treating frame order as obvious without previewing it sequentially.

## Review checklist

- [ ] Every crop is within image bounds and shows the intended frame.
- [ ] Feet, pivots, and proportions remain stable between frames.
- [ ] Transparency is clean and intentional.
- [ ] State transitions reflect gameplay and have explicit fallbacks.
- [ ] Loop cadence and one-shot duration feel correct at game speed.
- [ ] Collision body is independently sized and positioned.
- [ ] Animation keys, asset URLs, and load failure handling are explicit.
- [ ] Sprite is tested at native size, both facings, and in the actual level.

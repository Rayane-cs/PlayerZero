---
name: level-design
description: >
  Plan, build, or review playable 2D platformer levels, including exploration,
  progression, platforming challenges, secrets, puzzles, hazards, enemies,
  checkpoints, boss encounters, and Tiled map authoring.
---

# 2D platformer level design

Design readable, fair, replayable spaces around the player's actual movement
and the game's authored mechanics. A level should teach, test, and reward
without relying on invisible rules or accidental difficulty.

## Workflow

1. **Inspect movement and tools.** Read the player controller, jump and air
   control, dash/climb abilities, hitbox dimensions, camera, death/respawn,
   checkpoints, enemy behavior, and Tiled loader. Measure jump reach and
   airtime in the running game.
2. **Define the level promise.** Write the central objective, new skill or
   story beat, and intended emotional rhythm. Sketch a critical path and
   optional branches.
3. **Block out progression.** Teach a mechanic safely, vary it, combine it
   with known mechanics, and provide a payoff. Place rest and observation
   beats between demanding sequences.
4. **Design navigation and exploration.** Use landmarks, sightlines, lighting,
   silhouettes, environmental changes, rewards, and readable gates to guide
   players. Make secrets discoverable through clues, not pixel hunting.
5. **Author challenges.** Validate jumps, moving platforms, puzzles, hazards,
   enemies, and boss arenas using real player dimensions and movement timing.
6. **Author the map in Tiled.** Use explicit object types, layer names,
   properties, collision shapes, and checkpoint IDs. Keep decoration separate
   from gameplay triggers.
7. **Playtest and revise.** Test first-time navigation, alternate routes,
   failure, recovery, boss retry, checkpoint respawn, camera transitions, and
   accessibility. Fix unfairness and unclear feedback before adding detail.

## Progression and exploration standards

- Introduce unfamiliar mechanics in a low-risk space before combining them
  with enemies or hazards.
- Escalate by changing timing, combinations, route choices, or resource use;
  do not rely only on narrower platforms or higher damage.
- Give the critical path visual direction while allowing curiosity and
  meaningful optional routes.
- Foreshadow secrets using repeated motifs, unusual lighting, environmental
  traces, partial visibility, or diegetic hints. Reward observation and
  experimentation consistently.
- Keep optional rewards proportionate. Do not make required progression depend
  on an obscure hidden object without clear clues.
- Convey world history through architecture, damage, props, enemy placement,
  and material changes; environmental storytelling should support navigation.
- Place checkpoints after meaningful progress or before long difficult
  sequences. Ensure respawn does not create unavoidable damage.
- Avoid off-screen lethal threats unless their presence is signaled and a
  counter is available.

## Platforming, hazards, and puzzles

- Give challenging jumps clear takeoff surfaces and enough landing room.
- Verify maximum gap, head clearance, moving platform timing, and recovery
  options with the real controller.
- Place hazards where boundaries and timing are readable. The visual hazard
  and trigger volume should correspond; do not damage merely because the
  player is nearby.
- Communicate safe routes and danger before the player commits to a jump.
- Teach puzzle rules through consistent visual language and provide feedback
  after each relevant action. Avoid unstated sequences or frame-perfect input
  unless explicitly intended.
- Keep collision, damage, interaction, and checkpoint areas separate and
  inspectable in debug views.
- Support failure recovery without removing all consequence or forcing
  excessive repeated traversal.

## Enemy and boss encounters

- Introduce enemy tells before demanding a response. Give attacks readable
  startup, active, and recovery windows.
- Ensure arena geometry supports enemy movement and player defensive options.
  Keep hazards from masking enemy telegraphs.
- Place ordinary enemies to teach complementary behaviors rather than simply
  stacking damage sources.
- Build bosses from a small set of learnable patterns. Escalate through
  combinations, new positioning demands, or visibly signaled phase changes.
- Show boss vulnerability and phase transitions through animation, effects,
  sound, or UI state; do not rely only on a health bar changing.
- Keep checkpoints and retries fair. Let players reach the boss quickly enough
  to practice patterns.
- Test arena boundaries, escape routes, camera framing, attack reach, damage
  cooldowns, and phase transitions at real speed.

## Tiled workflow and example

Use named layers and typed objects that match the actual loader:

```text
Layer: Hazards
Type: DamageHazard
Name: falling-stone-01
Properties:
  damage: 1
  damageCooldown: 900
  animationKey: warning-stone
```

For Phaser 4, use the project's actual physics model. Arcade `overlap` is for
non-blocking triggers such as pickups or damage zones; `collider` is for
separation. If the level uses Phaser Tilemaps, verify exact Tiled layer and
tileset names and set tile collision before registering Arcade colliders. Do
not assume Phaser Tilemaps are used when the project has a custom map loader.

## Level review checklist

- [ ] Spawn is safe and gives the player a clear first action.
- [ ] Every required jump and route is reachable with current movement values.
- [ ] New mechanics are taught before they are tested under pressure.
- [ ] Critical path, optional routes, and secrets have fair visual clues.
- [ ] Hazards and enemies give readable cues and counterplay.
- [ ] Checkpoints, gates, puzzles, and boss retries work in actual game flow.
- [ ] Boss phases and attack windows are learnable and clearly communicated.
- [ ] Tiled names, properties, bounds, and collision agree with runtime.
- [ ] Decoration does not hide collision, hazards, exits, or important clues.
- [ ] Death, respawn, camera behavior, and alternate routes are playtested.

## Common mistakes

- Designing jumps from a drawing rather than measured movement.
- Placing checkpoints before unavoidable hits or after long empty return trips.
- Hiding a required route or collectible without enough clues.
- Combining multiple new mechanics before teaching any of them.
- Using hazards that damage outside visible bounds or overlap confusingly.
- Creating boss phases that change rules without signaling the change.
- Letting decoration cover interaction cues or falsely imply solid ground.

## Playtest report

Record route completion, missed clues, confusing jumps, damage sources,
checkpoint recovery time, puzzle feedback, boss attempts and phase outcomes,
and any difference between Tiled geometry and runtime behavior.

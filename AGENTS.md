# PLAYER ZERO — AI DEVELOPMENT INSTRUCTIONS

## Project Identity

Player Zero is an original 2D dark-fantasy action-platformer.

The protagonist is transported from the real world into a mysterious game-like universe. He must explore seven worlds and discover seven secrets to find his way home.

World 01: Mataha — an ancient pyramid environment.

First room: Forgotten Entrance.

## Technology

- JavaScript
- Phaser 4.2.1
- HTML5 Canvas
- HTML/CSS/DOM where already used
- Vite/build tooling where configured

IMPORTANT: The project contains custom Canvas/DOM gameplay systems alongside Phaser integrations.

Do not assume the entire game is built using Phaser Scenes or Arcade Physics.

Inspect the actual implementation before deciding which technology should own a feature.

## Architecture Protection

Before modifying code:

1. Inspect the project structure.
2. Read package.json and the installed dependencies.
3. Identify the existing implementation of the requested feature.
4. Read relevant source files and their dependencies.
5. Inspect relevant skills in .agents/skills.
6. Understand existing event flows and state management.
7. Propose a small implementation plan.

Never rewrite a functioning subsystem without a clear technical reason.

Never migrate the project architecture without explicit approval.

Avoid unnecessary folders, dependencies and duplicated systems.

## Character Identity

Preserve the established protagonist design:

- Messy dark brown hair.
- Crimson scarf.
- Dark navy tunic.
- Brown leather belt and accessories.
- Dark trousers and brown boots.

Maintain consistent character proportions, sprite dimensions, animation timing and visual identity.

Do not regenerate or replace existing character assets unless requested.

## Gameplay

The game is a 2D side-scrolling platformer.

Priorities:

- Responsive movement.
- Consistent collision behavior.
- Reliable jumping and landing.
- Smooth acceleration and deceleration.
- Dash and attack responsiveness.
- Proper enemy interactions.
- Clear feedback for player actions.
- Stable room transitions.

## World and Level Design

- Use room-based world layouts.
- Keep collision geometry separate from decorative artwork.
- Respect the original room dimensions and boundaries.
- Preserve background, midground and foreground separation.
- Use parallax only where intended.
- Ensure doors and transitions behave consistently.
- Keep level layouts playable and visually readable.

## Camera

- Smooth player following.
- Moderate zoom.
- Avoid unnecessary vertical camera movement during jumps.
- Avoid camera jitter.
- Preserve room framing.
- Never introduce camera movement that disrupts the menu or gameplay composition.

## Enemies and Bosses

When implementing enemies or bosses:

1. Separate behavior from presentation.
2. Use explicit states.
3. Keep movement and collision predictable.
4. Use reusable behavior where appropriate.
5. Make attacks readable through animation and effects.
6. Handle damage, recovery and defeat states consistently.
7. Avoid tightly coupling AI to rendering.

Do not introduce unnecessary complexity.

## Animation and Assets

- Respect existing sprite-sheet layouts.
- Verify frame dimensions and frame counts.
- Maintain consistent animation timing.
- Preserve transparency.
- Avoid accidental image scaling or distortion.
- Separate visual effects from character animation.
- Verify asset paths and loading behavior.
- Store multi-frame VFX in `public/vfx/<category>/<effect-name>/` as ordered `frame-01.png`,
  `frame-02.png`, etc. Register their paths and frame metadata with the existing renderer
  load/trigger/render flow; follow this pattern for future VFX additions.

## Audio

- Keep sound effects separate from music.
- Avoid overlapping repeated sound effects unnecessarily.
- Provide volume controls where appropriate.
- Keep audio initialization compatible with browser interaction requirements.
- Use reusable audio management rather than scattered playback logic.

## Testing

After every meaningful change:

1. Run the relevant build or validation command.
2. Check for JavaScript errors.
3. Test the affected gameplay behavior.
4. Verify that unrelated systems still work.
5. Report anything that could not be tested.

Never claim a feature is complete without verification.

## Agent Behavior

- Work in small, reviewable steps.
- Explain the files being changed.
- Preserve existing working behavior.
- Ask before destructive changes.
- Do not invent project files, APIs or dependencies.
- Do not silently replace assets.
- Prefer maintainable solutions over unnecessary abstractions.

## Definition of Done

A feature is complete only when:

- Its implementation exists.
- It integrates with the current architecture.
- Relevant tests or manual checks pass.
- Existing functionality remains intact.
- Any limitations are reported. 
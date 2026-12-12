---
name: game-ui-design
description: >
  Design, implement, or review in-game UI for 2D platformers, including HUD,
  menus, health and collectible indicators, feedback, typography, responsive
  layouts, input behavior, and world-themed visual consistency.
---

# 2D platformer game UI design

Design HUDs and interactive screens that communicate state quickly without
covering play. Support active gameplay, pause and menu states, viewport
changes, input modes, accessibility, and the project's actual rendering
architecture.

## Workflow

1. **Inspect the game.** Identify renderer, DOM/canvas ownership, logical game
   size, camera, input bindings, settings persistence, pause flow, world
   themes, fonts, and accessibility requirements.
2. **Prioritize information.** Separate persistent state (health, lives,
   resources, objective) from contextual prompts, collectible feedback,
   menus, and long-form quest or inventory content.
3. **Set hierarchy and safe placement.** Reserve predictable regions for
   essential HUD values and keep them away from player action, hazards,
   subtitles, and touch controls.
4. **Define tokens and states.** Reuse the game's type scale, spacing,
   palette roles, icon style, borders, and motion. Specify normal, focused,
   selected, pressed, disabled, loading, empty, error, and completed states.
5. **Implement behavior before ornament.** Wire buttons, sliders, shortcuts,
   pause, close/back, saving, localization, and focus. Keep gameplay mechanics
   authoritative in game state, not duplicated in presentation.
6. **Test at play speed and viewport sizes.** Verify resizing, narrow screens,
   high-DPI text, keyboard/controller navigation, touch controls where
   supported, reduced motion, and return to gameplay.

## HUD and game feedback

- Show only information that helps players act, learn, or track goals.
- Health must update immediately and be distinguishable by count, icon, shape,
  or animation as well as color. Communicate damage, healing, invulnerability,
  and critical health as different states.
- Use progress bars only for meaningfully continuous progress. For discrete
  collectibles or objectives, use counts, slots, markers, or a clear state
  change.
- Make pickup, quest, checkpoint, damage, boss-phase, and objective feedback
  timely and brief. Important changes must not rely solely on sound.
- Keep icons recognizable at rendered size. Provide labels or accessible
  names for interactive controls.
- Avoid hiding the player, collision cues, hazards, or required landmarks.
  Essential UI must remain visible against the level background.
- Respect safe areas and reserve room for captions, notifications, and
  platform-specific controls.
- Use restrained animation for state changes. Respect reduced-motion and
  existing animation settings.

## Menus and interaction

- Every panel has a clear heading, logical focus order, and a working close or
  back route.
- Escape/back closes the appropriate topmost panel and returns focus to the
  game without leaving movement keys latched.
- Pause, focus loss, and modal windows stop or gate gameplay input consistently.
- Sliders and toggles expose current values and states, support keyboard
  operation, and persist through the existing settings layer.
- Distinguish destructive actions and require confirmation only when it
  prevents meaningful loss.
- Provide visible focus, hover/selected, disabled, and pressed feedback.
- Support the project's controller and keyboard navigation. Do not make a
  mouse-only menu when the game supports other input modes.
- Display actionable errors for failed saves or unavailable features.
- Keep pointer hit areas larger than decorative icon artwork, especially on
  touch screens.

## Typography and visual consistency

- Use the game's established typefaces and scale; distinguish heading, value,
  label, and helper text.
- Maintain readable contrast over transparent panels and changing gameplay
  backgrounds. Do not use color alone to encode state.
- Keep labels concise and use consistent units, capitalization, icon
  treatment, and spacing.
- Reuse a design system for buttons, slots, bars, tooltips, and panels. World
  themes can change tokens and ornament without changing behavior.
- Avoid frames, glow, motion, and texture that compete with text or obscure
  focus states.
- Use localization-aware layouts. Allow labels to expand and test long strings,
  number formats, and right-to-left languages when required.

## Responsive layout and Phaser 4

Choose a Phaser 4 Scale Manager mode intentionally. `FIT` preserves the
configured game aspect ratio; `RESIZE` changes game dimensions to fit the
parent and requires repositioning responsive UI. Do not mix canvas CSS
resizing with Scale Manager ownership.

```js
const config = {
  scale: {
    parent: "game-container",
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720
  },
  scene: [GameScene]
};
```

For a Phaser Game Object that stays fixed while the world camera moves, use the
project's camera-space approach (typically `setScrollFactor(0)`). Reposition
anchors from `this.scale` dimensions or respond to the Scale Manager `resize`
event. Ensure the parent has dimensions and do not override Phaser-controlled
canvas sizing.

Use Phaser `Text` for flexible, infrequently changing labels and `BitmapText`
for frequently changing scores, timers, or counters when a loaded bitmap font
fits the art direction. Phaser Text uses Canvas rendering; batch style changes
and avoid rebuilding its texture every frame. For DOM-based UI, synchronize
keyboard focus, canvas scaling, and overlay positioning.

## Responsive and visual checklist

- [ ] HUD stays inside safe margins at supported aspect ratios.
- [ ] Health, progress, and collectible state stay readable at minimum size.
- [ ] Panels fit, scroll when necessary, and never clip essential actions.
- [ ] Touch targets and spacing suit supported input devices.
- [ ] Text wraps without hiding values or controls; long/localized copy works.
- [ ] Canvas and DOM overlays remain aligned after resize and fullscreen.
- [ ] UI does not cover the player, hazards, objective clues, or collision cues.
- [ ] Feedback uses consistent icons, typography, color roles, and timing.
- [ ] Keyboard/controller focus and reduced-motion behavior are verified.

## Example: health and collectible feedback

Display a numeric health state with a maximum, even if an icon row reinforces
it:

```text
Health 3 / 5
```

When a collectible is acquired, update objective state once, show concise
visual confirmation, and avoid leaving a permanent toast over gameplay. Keep
the source of truth in game state and ensure UI updates cannot grant a
duplicate reward.

## Common mistakes

- Building the HUD at one fixed resolution without testing scale behavior.
- Showing a health bar without communicating its current and maximum value.
- Communicating damage, success, or item pickup only through color or sound.
- Putting important UI over the player's landing area or a hazard tell.
- Closing a menu visually while gameplay input remains stuck.
- Duplicating game state inside UI code or allowing repeated pickup callbacks.
- Using Canvas Text for rapidly changing values every frame.
- Styling the Phaser canvas in ways that conflict with Scale Manager.

## Delivery checklist

- [ ] Settings, shortcuts, persistence, pause, and game loop remain functional.
- [ ] Open/close, focus return, and gameplay input behavior are tested.
- [ ] HUD and menus are checked at representative aspect ratios and sizes.
- [ ] Contrast, scaling, localization, and accessible names are verified.
- [ ] Collectible, health, progress, and damage feedback are unambiguous.
- [ ] UI changes do not alter gameplay rules or hide important world cues.

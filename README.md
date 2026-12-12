# Player Zero

Player Zero is a browser-based 2D platformer prototype built with Phaser 4
and Vite. It currently provides a title menu, character setup, tutorial,
character customization, a lobby, and a lobby/world room-navigation system
based on Tiled JSON maps.

## Features

- Character selection and name entry
- Local character appearance customization
- Main menu, tutorial, pause menu, settings, world lobby, and game-over UI
- Tiled map loading, collision shapes, platforms, hazards, NPC dialogue, and doors
- Player movement: walk, jump, climb, dash, and attack
- Health, damage, enemies, checkpoints, encounters, and world themes
- World unlock and puzzle-progress state stored in `localStorage`
- Seven themed world definitions; lobby and available room maps are implemented

## Run locally

Requirements:

- Node.js with npm

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. The main flow is:

1. Title menu
2. Character selection
3. Tutorial
4. Hall of Seven lobby
5. Available worlds and rooms

Other useful commands:

```powershell
npm run build
npm run preview
npm run sprites:templates
npm run sprites:original
```

## Controls

| Action | Keys |
|---|---|
| Move | `A` / `D` or Left / Right arrows |
| Jump | `W`, Up arrow, or Space |
| Climb | `W` / `S` or Up / Down arrows near climbable geometry |
| Dash | `C` |
| Attack | `X` |
| Interact | Context-dependent prompt; use the UI shown in game |

## Project layout

- `main.js` - URL/query-mode entry point and flow orchestration
- `index.html` - game shell and UI containers
- `src/Player.js` - movement, collision, animation state, jumping, dashing, and attacking
- `src/engine/Game.js` - main game runtime, scene loading, state, and UI integration
- `src/engine/` - renderer, camera, map loading, room navigation, encounters, hazards, and sound
- `src/scenes/worldScenes.js` - lobby and world scene/room registrations
- `src/world-gates.js` - world unlock and solved-puzzle state
- `src/quest-progress.js` - Mataha quest/discovery state
- `src/character-customization.js` - cosmetic options and saved profiles
- `src/game-settings.js` - persisted settings
- `ui/` - menu, dialogue, pause, lobby, tutorial, and shared interface modules
- `public/assets/` - sprites, fonts, backgrounds, logos, Tiled maps, and world art
- `test/` - Node test files for game helpers and state logic
- `tools/` - character sprite-sheet generation utilities

## Worlds and maps

World themes are declared in `src/engine/SystemThemes.js`. Scene and room paths
are registered in `src/scenes/worldScenes.js`.

| World | Status |
|---|---|
| Hall of Seven | Lobby scene |
| Mataha | Defined and unlocked by default |
| Rose City | Defined and unlocked by default |
| Dragon's Wall | Defined and locked by default |
| Garden of Hamma | Defined and locked by default |
| Palace of a Thousand Arches | Defined and locked by default |
| Marble Kingdom | Defined and locked by default |
| Forgotten Empire | Defined and locked by default |

World map JSON files live under `public/assets/worlds/world-N/rooms/`.
Each registered world currently exposes room 1 and room 2. Additional room
files in the assets folders are present but are not yet registered unless
the scene configuration is updated.

## Persistent state

Progress is stored locally in the browser. The implementation uses separate
keys for character profiles/customization, settings, discovered quests, world
unlocks, and solved world puzzles. Clearing site data in the browser resets
this progress.

## Tests

Run the Node test suite directly:

```powershell
node --test test
```

The tests cover player state, collisions, customization, settings, encounters,
hazards, quest progress, scene registration, world gates, themes, and map
collision shapes.

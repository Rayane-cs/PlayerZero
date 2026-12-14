# Player Zero

Player Zero is a dark-fantasy, 2D action-platformer for the browser. It is an
in-development project: World 01, Mataha, is the playable world; the other six
worlds are currently world definitions and locked lobby entries.

## Story

A young man from the real world is pulled into a strange, game-like universe.
To find a way home, he must travel through seven worlds and uncover a secret in
each one. His journey begins in Mataha, an ancient pyramid realm.

## Screenshots

| Title menu | Hall of Seven |
|---|---|
| ![Player Zero title menu](docs/screenshots/main-menu.png) | ![Hall of Seven world lobby](docs/screenshots/hall-of-seven.png) |

| Mataha gameplay | Pause menu |
|---|---|
| ![In-game view of Mataha](docs/screenshots/mataha-gameplay.png) | ![In-game pause menu](docs/screenshots/pause-menu.png) |

## Purpose

The game is about exploring dangerous spaces, mastering responsive platforming
and combat, and finding secrets that move the story forward. The current build
demonstrates the core loop in Mataha: move through rooms, overcome enemies and
hazards, and pursue the world's secret.

## How it works

- **Start locally:** install Node.js and npm, run `npm install`, then
  `npm run dev`. Open the local URL printed by Vite.
- **Game flow:** opening video (skippable) -> title menu -> tutorial -> Hall of
  Seven lobby -> an available world. Survival mode also offers character
  selection. The playable adventure currently starts in Mataha.
- **Controls:** move with `A`/`D` or Left/Right; jump with `W` or Space; climb
  with `W`/`S` near climbable areas; run with Shift; dash with `C`; attack with
  `X`; heal with `Q`. Key bindings can be changed in Options.
- **Room content:** Tiled JSON maps define room layout, spawns, doors, and
  collision geometry. JavaScript loads these maps and runs the custom player,
  collision, encounter, and room-navigation systems.
- **Runtime:** JavaScript, Vite, HTML Canvas, and DOM-based interface. Phaser
  4.2.1 is in the dependency manifest; core gameplay uses custom Canvas/DOM
  systems rather than relying entirely on Phaser Scenes or Arcade Physics.
- **Progress:** settings, character profiles, and world/quest progress are
  stored in browser `localStorage`.
- **Verify changes:** run `node --test` for the test suite and `npm run build`
  for a production build.

## Asset references

Sources below reflect records present in this repository and the asset-import
history. “Not recorded” means no reliable source URL or license details were
found; it does not mean that an asset is public domain or cleared for
redistribution.

| Asset(s) | Recorded source / reference |
|---|---|
| `public\assets\audio\bg music\main_ost.wav` | From youtube video : https://www.youtube.com/watch?v=KssFdT1QIl0&list=PLWe6SlwVeXLHc-WuE6ybsQ3AiXkYK3ttA&index=2 |
| `public/assets/audio/niro_sfx/*.mp3` | Pixabay sound-effects library: [Pixabay Sound Effects](https://pixabay.com/sound-effects/). The individual item URLs, creator names, and license details were not saved; see [the folder README](public/assets/audio/niro_sfx/README.md). |
| `public/assets/audio/menny_sfx/*.wav` | The folder note says the sounds were extracted from [this YouTube video](https://www.youtube.com/watch?v=bHCr3rXf-bE). The note does not document permission or a license. |
| `public/assets/audio/enemies/` | Original procedural Web Audio synthesized in `src/engine/SoundEffects.js`; no third-party recordings or samples, as documented in [the folder README](public/assets/audio/enemies/README.md). |
| `public/assets/audio/bg music/w1.mp3` | Individual source and license were not recorded. |
| `public/vfx/combat/hit-spark/` | Eight Lanes Co. license is included at [`LICENSE.txt`](public/vfx/combat/hit-spark/LICENSE.txt). It allows project use but prohibits redistribution of the files, including inside an asset pack; review these terms before distributing builds containing them. |
| `public/vfx/combat/blood-splat/` | PVFX Foundry 1.0.0, `impacts/blood-splat/lit/grid/sprite-sheet.png`; manifest records CC0 1.0 per the pack README, but flags the exact legacy version's license scope for verification. See [`manifest.json`](public/vfx/combat/blood-splat/manifest.json). |
| `public/vfx/movement/air-dash-burst/` | PVFX Foundry 1.3.0, `movement/air-dash-burst/variants/ember/lit/grid/sprite-sheet.png`; manifest records CC0 1.0. See [`manifest.json`](public/vfx/movement/air-dash-burst/manifest.json). |
| `public/vfx/movement/air-dash-plasma-impact/` | PVFX Foundry 1.2.0, `scifi/plasma-impact/variants/solar/lit/grid/sprite-sheet.png`; manifest cites CC0 1.0 per the pack README and flags scope for verification. See [`manifest.json`](public/vfx/movement/air-dash-plasma-impact/manifest.json). |
| `public/vfx/attack/downward-slash/` | Imported from the user-supplied local `Pixel Art Animations - Slashes/64x64/Slash 3/color5/frames` folder. No creator, store URL, or license was recorded. |
| `public/vfx/attack/vertical-slash/` and `upward-slash/` | Individual source and license were not recorded in the repository. |
| `public/vfx/healing/light-pillar.png`, `public/vfx/movement/footstep-puff.png`, and `super-jump-launch.png` | Individual source and license were not recorded. |
| `src/health-stamina HUD/assets/` | The asset manifest identifies the HUD source as a user-provided attachment and records its license as unspecified: [`asset-manifest.json`](src/health-stamina%20HUD/assets/asset-manifest.json). |
| `public/assets/sprites/` | Niro and secondary-character sprite sheets; no individual source URLs or license records are present in the repository. |
| `public/assets/backgrounds/`, `public/assets/logos/`, and `public/assets/fonts/` | Menu/background art, logo, and the Mideltank demo font; no individual source URLs or license records are present in the repository. |
| `public/assets/worlds/lobby/` and `public/assets/worlds/world-1/assets/` | Lobby backgrounds/cards and Mataha environment, icons, and tileset art; no individual source URLs or license records are present in the repository. |
| `public/assets/worlds/world-1/enemies/` and `public/assets/worlds/world-1/boss/` | Enemy and Menny sprite sheets; no individual source URLs or license records are present in the repository. |
| `public/assets/worlds/world-1/rooms/` and `public/assets/worlds/lobby/lobby.json` | Tiled room/lobby maps and their gameplay layout are project data. Sources for any artwork referenced by those maps are listed above or remain unrecorded. |

Before redistributing the game, confirm rights for assets whose sources or
licenses are missing, and verify the license scope noted in the VFX manifests.

## Project layout

- `main.js` - URL entry point and game/menu flow
- `src/Player.js` - player movement and combat state
- `src/engine/` - custom renderer, game loop, map loading, camera, encounters,
  hazards, audio, and room navigation
- `src/scenes/worldScenes.js` - tutorial, lobby, and world-room registrations
- `ui/` - menus, dialogue, lobby, tutorial, and other DOM interfaces
- `public/assets/` and `public/vfx/` - game art, audio, maps, and effects
- `tests/` - Node.js tests
- `tools/` - character sprite-sheet utilities

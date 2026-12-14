# Enemy Attack Sound Sources

These are original, procedural Web Audio effects synthesized at runtime. They
use oscillators and filtered noise; no third-party recordings or samples are
used.

| Enemy | Cue | Source |
| --- | --- | --- |
| Scorpion | Stinger hiss and low strike | `scorpionAttack` in [SoundEffects.js](../../../../src/engine/SoundEffects.js) |
| Scarab | Rising buzz and chirp | `scarabAttack` in [SoundEffects.js](../../../../src/engine/SoundEffects.js) |
| Jackal | Low growl and breath | `jackalAttack` in [SoundEffects.js](../../../../src/engine/SoundEffects.js) |

Each cue plays when that enemy enters its attack state. There are no separate
audio files or external source URLs to attribute.

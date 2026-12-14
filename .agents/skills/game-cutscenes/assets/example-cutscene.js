// Example usage. Adapt names, keys and text to the real project: this is a pattern, not a drop-in file.
import CutscenePlayer from './CutscenePlayer.js';

export function playBossIntro(scene, { boss, hero }) {
  const cs = new CutscenePlayer(scene, {
    dialogue: {
      fontFamily: 'YourLoadedFont', // load the font BEFORE creating the scene text (see SKILL.md)
      blipKey: 'blip',              // optional short typing sound
      speakerColors: { Guardian: '#6fe3d6' },
    },
  });
  cs.register('boss', boss).register('hero', hero);

  return cs.play([
    { type: 'fade', dir: 'in', ms: 800 },
    { type: 'camera', pan: { x: boss.x, y: boss.y, ms: 1200 } },
    { type: 'camera', shake: { ms: 500, intensity: 0.008 }, wait: false },
    { type: 'anim', target: 'boss', key: 'wakening' },
    { type: 'dialogue', speaker: 'Guardian', text: 'Who disturbs my sleep?{pause:600} Mortal...{pause:400} you are brave.' },
    { type: 'dialogue', speaker: 'Guardian', text: 'Then die {speed:0.4}slowly.{speed:reset}', close: true },
    { type: 'title', text: 'THE GUARDIAN', size: '56px', hold: 1500 },
    // essential: runs instantly even if the player skipped, so the fight always starts in a valid state
    { type: 'call', essential: true, fn: () => { boss.setData('awake', true); } },
    { type: 'camera', follow: 'hero', essential: true },
  ]);
}

// In the scene:
//   const { skipped } = await playBossIntro(this, { boss: this.boss, hero: this.player });
//   this.startBossFight();
//
// In the player's / boss's update():
//   if (this.scene.registry.get('cutsceneActive')) return;

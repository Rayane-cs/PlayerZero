import DialogueBox from './DialogueBox.js';
import TypewriterText from './TypewriterText.js';

/**
 * CutscenePlayer: runs a data-driven list of steps one after another.
 *
 *   const cs = new CutscenePlayer(this);
 *   cs.register('boss', bossSprite).register('hero', player);
 *   const { skipped } = await cs.play([
 *     { type: 'fade', dir: 'in', ms: 800 },
 *     { type: 'dialogue', speaker: 'Guardian', text: 'Who dares wake me?' },
 *     { type: 'camera', shake: { ms: 400, intensity: 0.01 } },
 *   ]);
 *
 * Step types: dialogue, title, wait, fade, camera, tween, anim, sound, call, parallel.
 * Every step accepts `wait: false` to start it and move on without waiting.
 * Steps with `essential: true` still run (instantly) when the player skips, use them for state changes.
 *
 * While playing, scene.registry 'cutsceneActive' is true and the scene emits
 * 'cutscene-start' / 'cutscene-end'. Make player and enemy update code respect that flag.
 */
export default class CutscenePlayer {
  constructor(scene, opts = {}) {
    this.scene = scene;
    const o = (this.opts = {
      letterbox: true,
      letterboxRatio: 0.12,
      skipKey: 'ESC',
      skipHoldMs: 700,
      skipHint: 'Hold ESC to skip',
      depth: 998,
      dialogue: {},
      ...opts,
    });
    this.barH = o.letterbox ? Math.round(scene.scale.height * o.letterboxRatio) : 0;
    this.dialogue = new DialogueBox(scene, { margin: this.barH + 16, ...o.dialogue });
    this.targets = {};
    this.running = false;
    this.skipped = false;
    this._tweens = [];
    this._sounds = [];
    this._objs = [];
    scene.events.once('shutdown', () => this.destroy());
  }

  /** Give a game object a name so steps can refer to it as 'boss', 'hero', ... */
  register(name, obj) {
    this.targets[name] = obj;
    return this;
  }

  async play(steps) {
    if (this.running) return { skipped: false };
    const s = this.scene;
    this.running = true;
    this.skipped = false;
    this._skipSignal = new Promise((res) => (this._skip = res));
    s.registry.set('cutsceneActive', true);
    s.events.emit('cutscene-start');
    this._bindSkip();
    this._showBars();
    try {
      for (const step of steps) {
        if (this.skipped && !step.essential) continue;
        const run = this._exec(step);
        await (this.skipped ? run : Promise.race([run, this._skipSignal]));
      }
    } finally {
      this._unbindSkip();
      this.dialogue.hide();
      this._objs.forEach((o) => o.destroy());
      this._objs = [];
      this._tweens = [];
      this._sounds.forEach((snd) => snd.destroy());
      this._sounds = [];
      this._hideBars();
      s.registry.set('cutsceneActive', false);
      s.events.emit('cutscene-end');
      this.running = false;
    }
    return { skipped: this.skipped };
  }

  destroy() {
    this._unbindSkip();
    this.dialogue.destroy();
    this._objs.forEach((o) => o.destroy && o.destroy());
    this._objs = [];
  }

  // ---- step execution ----

  _exec(step) {
    const p = this._run(step);
    const wait = step.wait ?? step.type !== 'sound'; // sounds default to fire-and-forget
    return wait ? p : Promise.resolve();
  }

  async _run(step) {
    const ms = (v, dflt = 0) => (this.skipped ? 0 : v ?? dflt);
    const cam = this.scene.cameras.main;

    switch (step.type) {
      case 'dialogue':
        if (this.skipped) return;
        return this.dialogue.show(step.speaker, step.text, { auto: step.auto, cps: step.cps, close: step.close });

      case 'title': {
        if (this.skipped) return;
        const { width: W, height: H } = this.scene.scale;
        const d = this.opts.dialogue;
        const tw = new TypewriterText(
          this.scene,
          0,
          step.y ?? H / 2,
          { fontFamily: d.fontFamily || 'monospace', fontSize: step.size ?? '48px', color: step.color ?? '#ffffff' },
          { charsPerSecond: step.cps ?? 14, maxWidth: W * 0.8, centerX: W / 2, onChar: null }
        );
        tw.text.setScrollFactor(0).setDepth(this.opts.depth + 2);
        this._objs.push(tw);
        await tw.start(step.text);
        await this._delay(step.hold ?? 1200);
        await new Promise((res) => this.scene.tweens.add({ targets: tw.text, alpha: 0, duration: 500, onComplete: res }));
        tw.destroy();
        return;
      }

      case 'wait':
        return this._delay(ms(step.ms));

      case 'fade': {
        const [r, g, b] = step.color || [0, 0, 0];
        const isIn = step.dir === 'in';
        return this._cam(
          isIn ? 'camerafadeincomplete' : 'camerafadeoutcomplete',
          (dur) => (isIn ? cam.fadeIn(dur, r, g, b) : cam.fadeOut(dur, r, g, b)),
          ms(step.ms, 500)
        );
      }

      case 'camera': {
        const jobs = [];
        if (step.shake)
          jobs.push(this._cam('camerashakecomplete', (d) => cam.shake(d, step.shake.intensity ?? 0.01), ms(step.shake.ms, 300)));
        if (step.zoom)
          jobs.push(this._cam('camerazoomcomplete', (d) => cam.zoomTo(step.zoom.to, d, step.zoom.ease ?? 'Sine.easeInOut'), ms(step.zoom.ms, 600)));
        if (step.pan)
          jobs.push(this._cam('camerapancomplete', (d) => cam.pan(step.pan.x, step.pan.y, d, step.pan.ease ?? 'Sine.easeInOut'), ms(step.pan.ms, 800)));
        if (step.follow !== undefined) step.follow ? cam.startFollow(this._t(step.follow), true, 0.1, 0.1) : cam.stopFollow();
        return Promise.all(jobs);
      }

      case 'tween': {
        const target = this._t(step.target);
        if (this.skipped) {
          for (const [k, v] of Object.entries(step.props)) if (typeof v === 'number') target[k] = v;
          return;
        }
        return new Promise((res) =>
          this._tweens.push(
            this.scene.tweens.add({
              targets: target,
              ...step.props,
              duration: step.ms ?? 500,
              ease: step.ease ?? 'Sine.easeInOut',
              onComplete: res,
            })
          )
        );
      }

      case 'anim': {
        const target = this._t(step.target);
        return new Promise((res) => {
          target.once('animationcomplete-' + step.key, res); // never resolves for looping animations: use wait:false
          target.play(step.key);
        });
      }

      case 'sound': {
        if (this.skipped) return;
        const snd = this.scene.sound.add(step.key, { volume: step.volume ?? 1, loop: !!step.loop });
        this._sounds.push(snd);
        snd.play();
        return new Promise((res) => snd.once('complete', res));
      }

      case 'call':
        return Promise.resolve(step.fn(this));

      case 'parallel':
        return Promise.all(step.steps.map((s) => (this.skipped && !s.essential ? null : this._exec(s))));

      default:
        throw new Error(`CutscenePlayer: unknown step type "${step.type}"`);
    }
  }

  _t(target) {
    const obj = typeof target === 'string' ? this.targets[target] : target;
    if (!obj) throw new Error(`CutscenePlayer: no target registered as "${target}". Call register() first.`);
    return obj;
  }

  _delay(ms) {
    return ms <= 0 ? Promise.resolve() : new Promise((res) => this.scene.time.delayedCall(ms, res));
  }

  // Camera effects with 0 ms may never fire their complete event, so 0 ms means "apply now, don't wait".
  _cam(eventName, start, dur) {
    return new Promise((res) => {
      if (dur <= 0) {
        start(1);
        res();
        return;
      }
      this.scene.cameras.main.once(eventName, res);
      start(dur);
    });
  }

  // ---- skipping ----

  _doSkip() {
    if (!this.running || this.skipped) return;
    this.skipped = true;
    this._skip();
    this.dialogue.hide();
    this._tweens.forEach((t) => t.stop());
    this._sounds.forEach((snd) => snd.stop());
    const cam = this.scene.cameras.main;
    if (cam.resetFX) cam.resetFX();
  }

  _bindSkip() {
    const kb = this.scene.input.keyboard;
    if (!kb || !this.opts.skipKey) return;
    const key = this.opts.skipKey;
    this._skipEvents = ['keydown-' + key, 'keyup-' + key];
    this._onSkipDown = (e) => {
      if (e && e.repeat) return;
      if (this._hold) this._hold.remove();
      this._hold = this.scene.time.delayedCall(this.opts.skipHoldMs, () => this._doSkip());
    };
    this._onSkipUp = () => this._hold && this._hold.remove();
    kb.on(this._skipEvents[0], this._onSkipDown);
    kb.on(this._skipEvents[1], this._onSkipUp);
    if (this.opts.skipHint) {
      const d = this.opts.dialogue;
      this._hint = this.scene.add
        .text(this.scene.scale.width - 16, 8, this.opts.skipHint, { fontFamily: d.fontFamily || 'monospace', fontSize: '14px', color: '#ffffff' })
        .setOrigin(1, 0)
        .setAlpha(0.55)
        .setScrollFactor(0)
        .setDepth(this.opts.depth + 3);
    }
  }

  _unbindSkip() {
    const kb = this.scene.input.keyboard;
    if (kb && this._skipEvents) {
      kb.off(this._skipEvents[0], this._onSkipDown);
      kb.off(this._skipEvents[1], this._onSkipUp);
    }
    this._skipEvents = null;
    if (this._hold) this._hold.remove();
    if (this._hint) this._hint.destroy();
    this._hint = null;
  }

  // ---- letterbox ----

  _showBars() {
    if (!this.barH) return;
    const { width: W, height: H } = this.scene.scale;
    const h = this.barH;
    const make = (y) => this.scene.add.rectangle(W / 2, y, W, h, 0x000000).setScrollFactor(0).setDepth(this.opts.depth);
    this._top = make(-h / 2);
    this._bottom = make(H + h / 2);
    this.scene.tweens.add({ targets: this._top, y: h / 2, duration: 400, ease: 'Sine.easeOut' });
    this.scene.tweens.add({ targets: this._bottom, y: H - h / 2, duration: 400, ease: 'Sine.easeOut' });
  }

  _hideBars() {
    const H = this.scene.scale.height;
    [this._top, this._bottom].forEach((bar, i) => {
      if (!bar) return;
      this.scene.tweens.add({
        targets: bar,
        y: i === 0 ? -this.barH / 2 : H + this.barH / 2,
        duration: 400,
        onComplete: () => bar.destroy(),
      });
    });
    this._top = this._bottom = null;
  }
}

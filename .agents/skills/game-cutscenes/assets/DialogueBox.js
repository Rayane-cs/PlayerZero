import TypewriterText from './TypewriterText.js';

/**
 * DialogueBox: bottom panel + speaker name + typed text + blinking "next" arrow.
 *
 * Input behaviour (the standard RPG/metroidvania convention):
 *   press while typing  -> instantly shows the rest of the line
 *   press when done     -> advances (the show() promise resolves)
 *
 * await box.show('Guardian', 'You should not have come here.{pause:500} Turn back.');
 */
export default class DialogueBox {
  constructor(scene, opts = {}) {
    this.scene = scene;
    const o = (this.opts = {
      margin: 24,
      height: 150,
      padding: 20,
      depth: 1000,
      panelColor: 0x0b0b12,
      panelAlpha: 0.9,
      borderColor: 0xd9b45a,
      fontFamily: 'monospace',
      fontSize: '22px',
      textColor: '#f2efe6',
      nameColor: '#d9b45a',
      speakerColors: {}, // { Guardian: '#6fe3d6' }
      charsPerSecond: 40,
      blipKey: null, // audio cache key of a short typing sound, optional
      blipVolume: 0.35,
      blipEvery: 2,
      advanceKeys: ['SPACE', 'ENTER'],
      inputDelay: 150, // ms ignored after a line appears, so the press that opened it can't skip it
      ...opts,
    });

    const { width: W, height: H } = scene.scale;
    const left = o.margin;
    const top = H - o.margin - o.height;
    const boxW = W - o.margin * 2;

    this.panel = scene.add
      .rectangle(left + boxW / 2, top + o.height / 2, boxW, o.height, o.panelColor, o.panelAlpha)
      .setStrokeStyle(2, o.borderColor);
    this.nameText = scene.add.text(left + o.padding, top + o.padding, '', {
      fontFamily: o.fontFamily,
      fontSize: o.fontSize,
      color: o.nameColor,
      fontStyle: 'bold',
    });
    this.writer = new TypewriterText(
      scene,
      left + o.padding,
      top + o.padding + 34,
      { fontFamily: o.fontFamily, fontSize: o.fontSize, color: o.textColor, lineSpacing: 6 },
      {
        charsPerSecond: o.charsPerSecond,
        maxWidth: boxW - o.padding * 2,
        blipEvery: o.blipEvery,
        onChar: () => this._blip(),
      }
    );
    this.indicator = scene.add
      .text(left + boxW - o.padding, top + o.height - o.padding, '▼', {
        fontFamily: o.fontFamily,
        fontSize: o.fontSize,
        color: o.nameColor,
      })
      .setOrigin(1, 1);
    scene.tweens.add({ targets: this.indicator, alpha: 0.2, duration: 450, yoyo: true, repeat: -1 });

    this.container = scene.add
      .container(0, 0, [this.panel, this.nameText, this.writer.text, this.indicator])
      .setDepth(o.depth)
      .setVisible(false);
    [this.container, this.panel, this.nameText, this.writer.text, this.indicator].forEach((c) => c.setScrollFactor(0));

    this._resolve = null;
    this._readyAt = 0;
    this._keyEvents = [];
    this._onInput = (e) => {
      if (e && e.repeat) return; // holding the key must not skip lines
      if (this.scene.time.now < this._readyAt) return;
      if (this.writer.isTyping) this.writer.complete();
      else if (this._resolve) this._finishLine(this._resolve);
    };
  }

  /**
   * Types one line and resolves when the player advances (or after `auto` ms once it finished typing).
   * @param {string} speaker  name shown above the text ('' for narration)
   * @param {string} text     may contain {pause:ms} and {speed:x} codes
   * @param {{auto?: number, cps?: number, close?: boolean}} o
   */
  show(speaker, text, { auto = 0, cps, close = false } = {}) {
    this._unbind();
    return new Promise((resolve) => {
      this._resolve = resolve;
      this._readyAt = this.scene.time.now + this.opts.inputDelay;
      this.nameText.setText(speaker || '').setColor(this.opts.speakerColors[speaker] || this.opts.nameColor);
      this.indicator.setVisible(false);
      this.container.setVisible(true);
      this.writer.opts.charsPerSecond = cps ?? this.opts.charsPerSecond;
      this._bind();
      this.writer.start(text).then(() => {
        if (this._resolve !== resolve) return; // closed or replaced meanwhile
        this.indicator.setVisible(true);
        if (auto > 0) this.scene.time.delayedCall(auto, () => this._finishLine(resolve));
      });
    }).then(() => {
      if (close) this.hide();
    });
  }

  hide() {
    this._unbind();
    this.writer.stop();
    this._resolve = null;
    this.container.setVisible(false);
  }

  destroy() {
    this._unbind();
    this.writer.destroy();
    this.container.destroy();
  }

  // ---- internals ----
  _finishLine(resolve) {
    if (this._resolve !== resolve) return;
    this._resolve = null;
    this._unbind();
    resolve();
  }

  _bind() {
    const kb = this.scene.input.keyboard;
    this._keyEvents = this.opts.advanceKeys.map((k) => 'keydown-' + k);
    if (kb) this._keyEvents.forEach((ev) => kb.on(ev, this._onInput));
    this.scene.input.on('pointerdown', this._onInput);
  }

  _unbind() {
    const kb = this.scene.input.keyboard;
    if (kb) this._keyEvents.forEach((ev) => kb.off(ev, this._onInput));
    this._keyEvents = [];
    this.scene.input.off('pointerdown', this._onInput);
  }

  _blip() {
    const key = this.opts.blipKey;
    if (!key || !this.scene.cache.audio.exists(key)) return;
    this.scene.sound.play(key, { volume: this.opts.blipVolume, detune: Math.random() * 160 - 80 });
  }
}

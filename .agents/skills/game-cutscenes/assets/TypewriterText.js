/**
 * TypewriterText: time-based typing animation for Phaser 3 / 4.
 * Plain ES module. It never imports Phaser, it only uses the scene you pass in.
 *
 * Inline control codes inside the string you type:
 *   {pause:600}    wait 600 ms before the next character
 *   {speed:2}      type twice as fast from here on ({speed:0.5} = half speed)
 *   {speed:reset}  back to normal speed
 */

const DEFAULT_PAUSES = { '.': 280, '!': 280, '?': 280, '…': 320, ',': 140, ';': 160, ':': 160 };
// A punctuation pause only applies when the mark ends a phrase (not in "3.5" or "e.g").
const PAUSE_OK_BEFORE = /[\s"'”’)\]]/;

/** Strips control codes and returns the visible text plus events positioned by character index. */
export function parseControlCodes(raw) {
  const events = [];
  let plain = '';
  let last = 0;
  const re = /\{(pause|speed):([^}]*)\}/g;
  let m;
  while ((m = re.exec(raw)) !== null) {
    plain += raw.slice(last, m.index);
    events.push({ at: Array.from(plain).length, type: m[1], value: m[2].trim() });
    last = re.lastIndex;
  }
  plain += raw.slice(last);
  return { plain, events };
}

/**
 * Word-wraps by replacing a space with '\n'. The string length never changes, so
 * character indexes (and control-code positions) stay valid after wrapping.
 * Wrapping BEFORE revealing is what stops words from jumping to the next line mid-typing.
 */
export function wrapKeepingLength(plain, maxWidth, measure) {
  return plain
    .split('\n')
    .map((paragraph) => {
      let out = '';
      let line = '';
      paragraph.split(' ').forEach((word, i) => {
        if (i === 0) {
          out = line = word;
        } else if (line !== '' && measure(line + ' ' + word) > maxWidth) {
          out += '\n' + word;
          line = word;
        } else {
          out += ' ' + word;
          line += ' ' + word;
        }
      });
      return out;
    })
    .join('\n');
}

export default class TypewriterText {
  /**
   * @param {Phaser.Scene} scene
   * @param {number} x
   * @param {number} y
   * @param {object} style  Phaser text style (fontFamily, fontSize, color...). Do NOT set wordWrap, use opts.maxWidth.
   * @param {object} opts   { charsPerSecond, maxWidth, pauses, blipEvery, onChar(char, index), onComplete(), centerX }
   */
  constructor(scene, x, y, style = {}, opts = {}) {
    this.scene = scene;
    this.style = { fontFamily: 'monospace', fontSize: '22px', color: '#ffffff', ...style };
    this.opts = {
      charsPerSecond: 40,
      maxWidth: 0,
      pauses: DEFAULT_PAUSES,
      blipEvery: 2,
      onChar: null,
      onComplete: null,
      centerX: null,
      ...opts,
    };
    this.text = scene.add.text(x, y, '', this.style);
    this.typing = false;
    this.fullWidth = 0;
    this.fullHeight = 0;
    this._chars = [];
    this._events = [];
    this._index = 0;
    this._count = 0;
    this._speedMul = 1;
    this._budget = 0;
    this._wait = 0;
    this._resolve = null;
    this._onUpdate = (_time, delta) => this.tick(delta);
    scene.events.on('update', this._onUpdate);
    scene.events.once('shutdown', this.destroy, this);
  }

  get isTyping() {
    return this.typing;
  }

  /** Starts typing. The promise resolves when the whole text is visible (naturally or via complete()). */
  start(raw) {
    this.stop();
    const { plain, events } = parseControlCodes(String(raw));

    const ghost = this.scene.make.text({ x: 0, y: 0, text: '', style: this.style, add: false });
    const measure = (s) => {
      ghost.setText(s);
      return ghost.width;
    };
    const wrapped = this.opts.maxWidth > 0 ? wrapKeepingLength(plain, this.opts.maxWidth, measure) : plain;
    ghost.setText(wrapped);
    this.fullWidth = ghost.width;
    this.fullHeight = ghost.height;
    ghost.destroy();

    if (this.opts.centerX != null) this.text.x = this.opts.centerX - this.fullWidth / 2;

    this._chars = Array.from(wrapped); // code points, so emoji never split mid-reveal
    this._events = events;
    this._index = 0;
    this._count = 0;
    this._speedMul = 1;
    this._budget = 0;
    this._wait = this._consumeEvents();
    this.text.setText('');

    if (this._chars.length === 0) return Promise.resolve();
    this.typing = true;
    return new Promise((resolve) => {
      this._resolve = resolve;
    });
  }

  /** Advance the animation. Called automatically from the scene's update event. */
  tick(delta) {
    if (!this.typing) return;
    this._budget += delta;
    let guard = 0; // protects against a huge delta after the tab was in the background
    while (this.typing && this._budget >= this._wait && guard++ < 500) {
      this._budget -= this._wait;
      this._revealNext();
    }
  }

  /** Shows the full text instantly (first press of the advance button). */
  complete() {
    if (!this.typing) return;
    this._index = this._chars.length;
    this.text.setText(this._chars.join(''));
    this._finish();
  }

  /** Stops without revealing the rest and releases any waiting promise. */
  stop() {
    this.typing = false;
    this._release();
  }

  clear() {
    this.stop();
    this.text.setText('');
  }

  destroy() {
    this.scene.events.off('update', this._onUpdate);
    this.scene.events.off('shutdown', this.destroy, this);
    this.stop();
    if (this.text) this.text.destroy();
    this.text = null;
  }

  // ---- internals ----

  _revealNext() {
    const ch = this._chars[this._index];
    this._index++;
    this.text.setText(this._chars.slice(0, this._index).join(''));

    if (ch.trim() !== '') {
      this._count++;
      if (this.opts.onChar && this._count % this.opts.blipEvery === 0) this.opts.onChar(ch, this._index - 1);
    }
    if (this._index >= this._chars.length) {
      this._finish();
      return;
    }

    // Whitespace (including wrap breaks) costs no time. Everything else costs 1/cps.
    let wait = /\s/.test(ch) ? 0 : 1000 / (this.opts.charsPerSecond * this._speedMul);
    const pause = this.opts.pauses[ch];
    if (pause && PAUSE_OK_BEFORE.test(this._chars[this._index])) wait += pause;
    wait += this._consumeEvents();
    this._wait = wait;
  }

  _consumeEvents() {
    let extra = 0;
    while (this._events.length && this._events[0].at <= this._index) {
      const e = this._events.shift();
      if (e.type === 'pause') extra += Number(e.value) || 0;
      else this._speedMul = e.value === 'reset' ? 1 : Number(e.value) || 1;
    }
    return extra;
  }

  _finish() {
    this.typing = false;
    if (this.opts.onComplete) this.opts.onComplete();
    this._release();
  }

  _release() {
    const r = this._resolve;
    this._resolve = null;
    if (r) r();
  }
}

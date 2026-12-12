const SOUNDS = {
  jump: {
    cooldown: 0.08,
    variance: 0.06,
    notes: [
      { kind: "noise", start: 1500, end: 500, filterType: "lowpass", duration: 0.09, volume: 0.06 },
      { start: 170, end: 60, duration: 0.11, type: "sine", volume: 0.11 },
      { start: 260, end: 540, duration: 0.12, type: "triangle", volume: 0.04, delay: 0.05 },
    ],
  },
  land: {
    cooldown: 0.1,
    variance: 0.06,
    notes: [
      { start: 150, end: 55, duration: 0.16, type: "sine", volume: 0.13 },
      { kind: "noise", start: 700, end: 180, filterType: "lowpass", duration: 0.1, volume: 0.055 },
    ],
  },
  footstep: {
    cooldown: 0.12,
    variance: 0.12,
    notes: [
      { kind: "noise", start: 1100, end: 420, filterType: "lowpass", duration: 0.07, volume: 0.035 },
      { start: 140, end: 80, duration: 0.06, type: "sine", volume: 0.03 },
    ],
  },
  dash: {
    cooldown: 0.15,
    variance: 0.04,
    notes: [
      { kind: "noise", start: 280, end: 2600, filterType: "bandpass", Q: 3.2, duration: 0.2, volume: 0.085 },
      { kind: "noise", start: 2600, end: 420, filterType: "bandpass", Q: 2, duration: 0.22, volume: 0.055, delay: 0.09 },
    ],
  },
  attack: {
    cooldown: 0.06,
    variance: 0.05,
    notes: [
      { kind: "noise", start: 700, end: 3800, filterType: "bandpass", Q: 1.6, duration: 0.16, volume: 0.075 },
      { kind: "noise", start: 3800, end: 1200, filterType: "bandpass", Q: 2.4, duration: 0.14, volume: 0.045, delay: 0.1 },
      { start: 3400, end: 2500, duration: 0.3, type: "sine", volume: 0.02, delay: 0.04 },
      { start: 2350, end: 2050, duration: 0.26, type: "triangle", volume: 0.016, delay: 0.05 },
      { start: 180, end: 85, duration: 0.1, type: "sine", volume: 0.045 },
    ],
  },
  hurt: {
    cooldown: 0.18,
    variance: 0.05,
    notes: [
      { start: 320, end: 120, duration: 0.14, type: "square", volume: 0.055 },
      { kind: "noise", start: 900, end: 200, filterType: "lowpass", duration: 0.18, volume: 0.06 },
      { start: 170, end: 78, duration: 0.26, type: "sine", volume: 0.075, delay: 0.02 },
    ],
  },
  death: {
    cooldown: 0,
    variance: 0.02,
    notes: [
      { start: 320, end: 250, duration: 0.28, type: "triangle", volume: 0.09 },
      { kind: "noise", start: 500, end: 90, filterType: "lowpass", duration: 0.5, volume: 0.07, delay: 0.05 },
      { start: 240, end: 78, duration: 0.7, type: "sawtooth", volume: 0.05, delay: 0.25 },
      { start: 120, end: 42, duration: 0.9, type: "sine", volume: 0.1, delay: 0.45 },
    ],
  },
  entrance: [
    { start: 390, end: 280, duration: 0.28, type: "triangle", volume: 0.08 },
    { start: 260, end: 130, duration: 0.4, type: "sine", volume: 0.07, delay: 0.1 },
  ],
  info: [
    { start: 660, end: 900, duration: 0.13, type: "sine", volume: 0.055 },
    { start: 900, end: 1180, duration: 0.17, type: "sine", volume: 0.045, delay: 0.09 },
  ],
  collect: [
    { start: 520, end: 840, duration: 0.12, type: "triangle", volume: 0.1 },
    { start: 840, end: 1260, duration: 0.18, type: "sine", volume: 0.08, delay: 0.08 },
  ],
};

export class SoundEffects {
  constructor(onError) {
    this.onError = onError;
    this.context = null;
    this.pendingSounds = [];
    this.resuming = false;
    this.masterVolume = 1;
    this.effectsVolume = 1;
    this.musicVolume = 1;
    this.bossMusicRequested = false;
    this.bossMusicGain = null;
    this.bossMusicOscillators = [];
    this.noiseBuffer = null;
    this.lastPlayTimes = new Map();

    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      this.onError("This browser does not support sound effects.");
      return;
    }

    try {
      this.context = new AudioContext();
    } catch (error) {
      this.onError(`Could not initialize sound effects: ${error.message}`);
    }
  }

  unlock() {
    if (!this.context || this.context.state !== "suspended" || this.resuming) return;

    this.resuming = true;
    this.context.resume().then(
      () => {
        this.resuming = false;
        const pending = this.pendingSounds.splice(0);
        for (const sound of pending) this.play(sound);
        if (this.bossMusicRequested) this.startBossMusic();
      },
      (error) => {
        this.resuming = false;
        this.pendingSounds.length = 0;
        this.onError(`Could not enable sound effects: ${error.message}`);
      },
    );
  }

  setVolumes(master, effects, music = 100) {
    this.masterVolume = Number.isFinite(master)
      ? Math.min(1, Math.max(0, master / 100))
      : 1;
    this.effectsVolume = Number.isFinite(effects)
      ? Math.min(1, Math.max(0, effects / 100))
      : 1;
    this.musicVolume = Number.isFinite(music)
      ? Math.min(1, Math.max(0, music / 100))
      : 1;
    if (this.bossMusicGain && this.context) {
      this.bossMusicGain.gain.setTargetAtTime(
        this.getBossMusicVolume(),
        this.context.currentTime,
        0.15,
      );
    }
  }

  getBossMusicVolume() {
    return 0.12 * this.masterVolume * this.musicVolume;
  }

  startBossMusic() {
    this.bossMusicRequested = true;
    if (!this.context || this.bossMusicGain) return;
    if (this.context.state !== "running") {
      this.unlock();
      return;
    }

    const now = this.context.currentTime;
    const mix = this.context.createGain();
    mix.gain.setValueAtTime(0, now);
    mix.gain.linearRampToValueAtTime(this.getBossMusicVolume(), now + 0.8);
    mix.connect(this.context.destination);
    this.bossMusicGain = mix;

    const voices = this.context.createGain();
    voices.gain.value = 0.42;
    voices.connect(mix);
    for (const [frequency, volume] of [
      [55, 0.18],
      [82.41, 0.12],
      [110, 0.07],
    ]) {
      const oscillator = this.context.createOscillator();
      const noteGain = this.context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      noteGain.gain.value = volume;
      oscillator.connect(noteGain);
      noteGain.connect(voices);
      oscillator.start(now);
      this.bossMusicOscillators.push(oscillator);
    }

    const pulse = this.context.createOscillator();
    const pulseGain = this.context.createGain();
    pulse.type = "sine";
    pulse.frequency.value = 0.12;
    pulseGain.gain.value = 0.1;
    pulse.connect(pulseGain);
    pulseGain.connect(voices.gain);
    pulse.start(now);
    this.bossMusicOscillators.push(pulse);
  }

  fadeBossMusic(duration = 0.8) {
    this.bossMusicRequested = false;
    if (!this.context || !this.bossMusicGain) return;

    const now = this.context.currentTime;
    const gain = this.bossMusicGain;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    for (const oscillator of this.bossMusicOscillators) {
      oscillator.stop(now + duration + 0.05);
    }
    this.bossMusicGain = null;
    this.bossMusicOscillators = [];
  }

  play(name) {
    if (!this.context) return;
    if (this.context.state !== "running") {
      this.pendingSounds.push(name);
      return;
    }

    const sound = SOUNDS[name];
    if (!sound) return;
    const notes = Array.isArray(sound) ? sound : sound.notes;
    if (!notes) return;

    const now = this.context.currentTime;
    const cooldown = sound.cooldown || 0;
    if (cooldown > 0 && now - (this.lastPlayTimes.get(name) ?? -Infinity) < cooldown) return;
    this.lastPlayTimes.set(name, now);

    const variance = sound.variance || 0;
    const pitch = variance > 0 ? 1 + (Math.random() * 2 - 1) * variance : 1;

    for (const note of notes) this.playNote(note, pitch);
  }

  playNote(note, pitch = 1) {
    const volume = note.volume * this.masterVolume * this.effectsVolume;
    if (volume === 0) return;

    const startTime = this.context.currentTime + (note.delay || 0);
    const endTime = startTime + note.duration;
    const envelope = this.context.createGain();
    const attackTime = Math.min(note.kind === "noise" ? 0.006 : 0.01, note.duration / 3);

    envelope.gain.setValueAtTime(0.0001, startTime);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0001, volume), startTime + attackTime);
    envelope.gain.exponentialRampToValueAtTime(0.0001, endTime);
    envelope.connect(this.context.destination);

    if (note.kind === "noise") {
      const source = this.context.createBufferSource();
      source.buffer = this.getNoiseBuffer();
      const filter = this.context.createBiquadFilter();
      filter.type = note.filterType || "bandpass";
      filter.Q.setValueAtTime(note.Q ?? 1.2, startTime);
      filter.frequency.setValueAtTime(note.start * pitch, startTime);
      filter.frequency.exponentialRampToValueAtTime(note.end * pitch, endTime);
      source.connect(filter);
      filter.connect(envelope);
      source.start(startTime);
      source.stop(endTime);
      return;
    }

    const oscillator = this.context.createOscillator();
    oscillator.type = note.type;
    oscillator.frequency.setValueAtTime(note.start * pitch, startTime);
    oscillator.frequency.exponentialRampToValueAtTime(note.end * pitch, endTime);
    oscillator.connect(envelope);
    oscillator.start(startTime);
    oscillator.stop(endTime + 0.01);
  }

  getNoiseBuffer() {
    if (this.noiseBuffer) return this.noiseBuffer;
    const length = Math.floor(this.context.sampleRate * 0.5);
    const buffer = this.context.createBuffer(1, length, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    this.noiseBuffer = buffer;
    return buffer;
  }
}

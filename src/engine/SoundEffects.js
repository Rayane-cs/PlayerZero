const AUDIO_ASSETS = Object.freeze({
  characterAttack: Object.freeze({
    url: "/assets/audio/niro_sfx/attack.mp3",
    cooldown: 0.06,
    volume: 0.4,
  }),
  characterJump: Object.freeze({
    url: "/assets/audio/niro_sfx/jump.mp3",
    cooldown: 0.08,
    volume: 0.2,
  }),
  characterDamage: Object.freeze({
    url: "/assets/audio/niro_sfx/damage.mp3",
    cooldown: 0.18,
    volume: 0.18,
  }),
  characterGameOver: Object.freeze({
    url: "/assets/audio/niro_sfx/game-over.mp3",
    volume: 0.06,
  }),
  characterLand: Object.freeze({
    url: "/assets/audio/niro_sfx/land.mp3",
    cooldown: 0.1,
    volume: 0.3,
  }),
  characterDash: Object.freeze({
    url: "/assets/audio/niro_sfx/dash.mp3",
    cooldown: 0.15,
    volume: 0.16,
  }),
  characterWalk: Object.freeze({
    url: "/assets/audio/niro_sfx/walk.mp3",
    loop: true,
    volume: 0.14,
  }),
  characterRun: Object.freeze({
    url: "/assets/audio/niro_sfx/run.mp3",
    loop: true,
    volume: 0.14,
  }),
  tutorialNiro01: Object.freeze({
    url: "/assets/audio/elevenlabs/tutorial-intro/niro-01.mp3",
    voice: true,
    volume: 0.82,
  }),
  tutorialUnknown01: Object.freeze({
    url: "/assets/audio/elevenlabs/tutorial-intro/unknown-01.mp3",
    voice: true,
    volume: 0.82,
  }),
  tutorialNiro02: Object.freeze({
    url: "/assets/audio/elevenlabs/tutorial-intro/niro-02.mp3",
    voice: true,
    volume: 0.82,
  }),
  tutorialUnknown02: Object.freeze({
    url: "/assets/audio/elevenlabs/tutorial-intro/unknown-02.mp3",
    voice: true,
    volume: 0.82,
  }),
  matahaIntroNiro01: Object.freeze({
    url: "/assets/audio/elevenlabs/mataha-intro/niro-01.mp3",
    voice: true,
    volume: 0.82,
  }),
  matahaIntroUnknown01: Object.freeze({
    url: "/assets/audio/elevenlabs/mataha-intro/unknown-01.mp3",
    voice: true,
    volume: 0.82,
  }),
  matahaIntroNiro02: Object.freeze({
    url: "/assets/audio/elevenlabs/mataha-intro/niro-02.mp3",
    voice: true,
    volume: 0.82,
  }),
  mennyMainLoop: Object.freeze({
    url: "/assets/audio/menny_sfx/main_loop.wav",
    loop: true,
    volume: 0.08,
  }),
  mennyWake: Object.freeze({
    url: "/assets/audio/menny_sfx/wake.wav",
    duckMennyLoop: true,
    volume: 0.4,
  }),
  mennyAttack: Object.freeze({
    url: "/assets/audio/menny_sfx/attack.wav",
    duckMennyLoop: true,
    volume: 0.35,
  }),
  mennyDamage: Object.freeze({
    url: "/assets/audio/menny_sfx/damage.wav",
    duckMennyLoop: true,
    volume: 0.32,
  }),
  mennyDeath: Object.freeze({
    url: "/assets/audio/menny_sfx/death.wav",
    duckMennyLoop: true,
    volume: 0.42,
  }),
  mennyManaFieldAttack: Object.freeze({
    url: "/assets/audio/menny_sfx/mana_field_attack.wav",
    duckMennyLoop: true,
    volume: 0.4,
  }),
});

const MUSIC_ASSETS = Object.freeze({
  mainTheme: Object.freeze({
    url: "/assets/audio/bg%20music/main_ost.wav",
    loop: true,
    volume: 0.2,
  }),
});

const ENEMY_ATTACK_SOUND_NAMES = Object.freeze({
  Scorpion: "scorpionAttack",
  Scarab: "scarabAttack",
  Jackal: "jackalAttack",
});

const SOUNDS = {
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
  menuNavigate: {
    cooldown: 0.05,
    notes: [
      { kind: "noise", start: 1600, end: 850, filterType: "highpass", Q: 0.8, duration: 0.025, volume: 0.035 },
    ],
  },
  menuSelect: {
    cooldown: 0.1,
    notes: [
      { kind: "noise", start: 1100, end: 420, filterType: "lowpass", Q: 1, duration: 0.05, volume: 0.045 },
      { start: 210, end: 160, duration: 0.045, type: "sine", volume: 0.025 },
    ],
  },
  typewriter: {
    cooldown: 0.025,
    variance: 0.08,
    notes: [
      { kind: "noise", start: 2400, end: 1200, filterType: "bandpass", Q: 1.4, duration: 0.022, volume: 0.02 },
    ],
  },
  collect: [
    { start: 520, end: 840, duration: 0.12, type: "triangle", volume: 0.1 },
    { start: 840, end: 1260, duration: 0.18, type: "sine", volume: 0.08, delay: 0.08 },
  ],
  wallDestroy: {
    cooldown: 0,
    variance: 0.04,
    notes: [
      { kind: "noise", start: 850, end: 90, filterType: "lowpass", Q: 0.8, duration: 0.55, volume: 0.15 },
      { start: 145, end: 42, duration: 0.7, type: "sawtooth", volume: 0.07 },
      { kind: "noise", start: 1600, end: 320, filterType: "bandpass", Q: 1.4, duration: 0.22, volume: 0.06, delay: 0.08 },
    ],
  },
  scorpionAttack: {
    cooldown: 0.08,
    notes: [
      { kind: "noise", start: 3000, end: 700, filterType: "bandpass", Q: 2.2, duration: 0.2, volume: 0.07 },
      { start: 190, end: 75, duration: 0.16, type: "sine", volume: 0.045 },
      { kind: "noise", start: 900, end: 300, filterType: "lowpass", duration: 0.08, volume: 0.04, delay: 0.11 },
    ],
  },
  scarabAttack: {
    cooldown: 0.08,
    notes: [
      { start: 900, end: 2100, duration: 0.1, type: "square", volume: 0.025 },
      { kind: "noise", start: 4200, end: 1700, filterType: "bandpass", Q: 3, duration: 0.12, volume: 0.035 },
      { start: 1200, end: 500, duration: 0.18, type: "triangle", volume: 0.035, delay: 0.06 },
    ],
  },
  jackalAttack: {
    cooldown: 0.08,
    notes: [
      { start: 180, end: 65, duration: 0.32, type: "sawtooth", volume: 0.055 },
      { kind: "noise", start: 650, end: 130, filterType: "lowpass", duration: 0.28, volume: 0.055, delay: 0.025 },
      { start: 420, end: 120, duration: 0.2, type: "triangle", volume: 0.025, delay: 0.035 },
    ],
  },
};

export class SoundEffects {
  constructor(onError, { loadAssets = true } = {}) {
    this.onError = onError;
    this.context = null;
    this.pendingSounds = [];
    this.tutorialVoiceSource = null;
    this.resuming = false;
    this.masterVolume = 1;
    this.effectsVolume = 1;
    this.musicVolume = 1;
    this.bossMusicRequested = false;
    this.bossMusicGain = null;
    this.bossMusicOscillators = [];
    this.noiseBuffer = null;
    this.lastPlayTimes = new Map();
    this.audioBuffers = new Map();
    this.audioLoadErrors = new Map();
    this.movementSoundName = null;
    this.movementSound = null;
    this.mennyMainLoopRequested = false;
    this.mennyMainLoop = null;
    this.mennyLoopActionEndsAt = 0;
    this.backgroundMusicName = null;
    this.backgroundMusic = null;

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
    if (this.context && loadAssets) {
      for (const name of [
        ...Object.keys(AUDIO_ASSETS),
        ...Object.keys(MUSIC_ASSETS),
      ]) {
        this.loadAudioAsset(name);
      }
    }
  }

  unlock() {
    if (!this.context || this.context.state !== "suspended" || this.resuming) return;

    this.resuming = true;
    this.context.resume().then(
      () => {
        this.resuming = false;
        const pending = this.pendingSounds.splice(0);
        for (const sound of pending) this.play(sound.name, sound.options);
        if (this.movementSoundName) {
          this.startMovementSound(this.movementSoundName);
        }
        if (this.mennyMainLoopRequested) this.startMennyMainLoop();
        if (this.backgroundMusicName) {
          this.startBackgroundMusic(this.backgroundMusicName);
        }
        if (this.bossMusicRequested) this.startBossMusic();
      },
      (error) => {
        this.resuming = false;
        this.pendingSounds.length = 0;
        this.onError(`Could not enable sound effects: ${error.message}`);
      },
    );
  }

  loadAudioAsset(name) {
    const asset = AUDIO_ASSETS[name] || MUSIC_ASSETS[name];
    if (!asset || !this.context) return;

    fetch(asset.url)
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        return response.arrayBuffer();
      })
      .then((audioData) => this.context.decodeAudioData(audioData))
      .then((audioBuffer) => {
        this.audioBuffers.set(name, audioBuffer);
        if (this.movementSoundName === name) this.startMovementSound(name);
        if (name === "mennyMainLoop" && this.mennyMainLoopRequested) {
          this.startMennyMainLoop();
        }
        if (this.backgroundMusicName === name) this.startBackgroundMusic(name);
        const pending = this.pendingSounds.splice(0);
        for (const pendingName of pending) {
          if (pendingName.name === name) {
            this.play(pendingName.name, pendingName.options);
          } else {
            this.pendingSounds.push(pendingName);
          }
        }
      })
      .catch((error) => {
        this.audioLoadErrors.set(name, error);
        this.pendingSounds = this.pendingSounds.filter(
          (pendingName) => pendingName.name !== name,
        );
        this.onError(`Could not load audio asset: ${error.message}`);
      });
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
    if (this.movementSound && this.context) {
      const asset = AUDIO_ASSETS[this.movementSound.name];
      this.movementSound.gain.gain.setTargetAtTime(
        asset.volume * this.masterVolume * this.effectsVolume,
        this.context.currentTime,
        0.05,
      );
    } else if (this.movementSoundName) {
      this.startMovementSound(this.movementSoundName);
    }
    if (this.backgroundMusic && this.context) {
      const asset = MUSIC_ASSETS[this.backgroundMusic.name];
      this.backgroundMusic.gain.gain.setTargetAtTime(
        asset.volume * this.masterVolume * this.musicVolume,
        this.context.currentTime,
        0.15,
      );
    } else if (this.backgroundMusicName) {
      this.startBackgroundMusic(this.backgroundMusicName);
    }
    if (this.mennyMainLoop && this.context) {
      const now = this.context.currentTime;
      const gain = this.mennyMainLoop.gain.gain;
      const activeUntil = this.mennyLoopActionEndsAt;
      gain.cancelScheduledValues(now);
      if (activeUntil > now) {
        gain.setValueAtTime(0, now);
        gain.setValueAtTime(0, activeUntil);
        gain.linearRampToValueAtTime(
          this.getMennyMainLoopVolume(),
          activeUntil + 0.15,
        );
      } else {
        gain.setTargetAtTime(this.getMennyMainLoopVolume(), now, 0.05);
      }
    } else if (this.mennyMainLoopRequested) {
      this.startMennyMainLoop();
    }
  }

  getMennyMainLoopVolume() {
    return (
      AUDIO_ASSETS.mennyMainLoop.volume *
      this.masterVolume *
      this.effectsVolume
    );
  }

  setMennyMainLoop(active) {
    this.mennyMainLoopRequested = active;
    if (active) {
      this.startMennyMainLoop();
      if (this.context?.state !== "running") this.unlock();
    } else {
      this.stopMennyMainLoop();
    }
  }

  startMennyMainLoop() {
    const buffer = this.audioBuffers.get("mennyMainLoop");
    if (
      !this.context ||
      !this.mennyMainLoopRequested ||
      !buffer ||
      this.context.state !== "running" ||
      this.mennyMainLoop
    ) {
      return;
    }

    const volume = this.getMennyMainLoopVolume();
    if (volume === 0) return;
    const now = this.context.currentTime;
    const resumeAt = Math.max(now, this.mennyLoopActionEndsAt);
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, now);
    gain.gain.setValueAtTime(0, resumeAt);
    gain.gain.linearRampToValueAtTime(volume, resumeAt + 0.15);
    source.connect(gain);
    gain.connect(this.context.destination);
    source.start(now);
    this.mennyMainLoop = { source, gain };
  }

  duckMennyMainLoop(until) {
    this.mennyLoopActionEndsAt = Math.max(this.mennyLoopActionEndsAt, until);
    if (!this.mennyMainLoop || !this.context) return;

    const now = this.context.currentTime;
    const gain = this.mennyMainLoop.gain.gain;
    const resumeAt = Math.max(now + 0.06, this.mennyLoopActionEndsAt);
    gain.cancelScheduledValues(now);
    gain.setTargetAtTime(0, now, 0.015);
    gain.setValueAtTime(0, resumeAt);
    if (this.mennyMainLoopRequested) {
      gain.linearRampToValueAtTime(
        this.getMennyMainLoopVolume(),
        resumeAt + 0.15,
      );
    }
  }

  stopMennyMainLoop() {
    if (!this.mennyMainLoop || !this.context) return;

    const { source, gain } = this.mennyMainLoop;
    this.mennyMainLoop = null;
    const now = this.context.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setTargetAtTime(0, now, 0.06);
    source.stop(now + 0.3);
  }

  setBackgroundMusic(name) {
    const asset = name === null ? null : MUSIC_ASSETS[name];
    if (name !== null && !asset) {
      throw new RangeError("Background music must be a configured music asset.");
    }
    if (name === this.backgroundMusicName) return;

    this.backgroundMusicName = name;
    this.stopBackgroundMusic();
    if (name) this.startBackgroundMusic(name);
  }

  startBackgroundMusic(name) {
    const asset = MUSIC_ASSETS[name];
    const buffer = this.audioBuffers.get(name);
    if (
      !this.context ||
      !asset ||
      !buffer ||
      this.context.state !== "running" ||
      this.backgroundMusic?.name === name
    ) {
      return;
    }

    const volume = asset.volume * this.masterVolume * this.musicVolume;
    if (volume === 0) return;
    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.loop = asset.loop;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 1);
    source.connect(gain);
    gain.connect(this.context.destination);
    source.start(now);
    this.backgroundMusic = { name, source, gain };
  }

  stopBackgroundMusic() {
    if (!this.backgroundMusic || !this.context) return;

    const { source, gain } = this.backgroundMusic;
    this.backgroundMusic = null;
    const now = this.context.currentTime;
    const stopAt = now + 0.8;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, stopAt);
    source.stop(stopAt + 0.01);
  }

  setMovementSound(name) {
    const asset = name === null ? null : AUDIO_ASSETS[name];
    if (name !== null && !asset?.loop) {
      throw new RangeError("Movement sound must be a looping character audio asset.");
    }
    if (name === this.movementSoundName) return;

    this.movementSoundName = name;
    this.stopMovementSound();
    if (name) this.startMovementSound(name);
  }

  startMovementSound(name) {
    const asset = AUDIO_ASSETS[name];
    const buffer = this.audioBuffers.get(name);
    if (
      !this.context ||
      !asset?.loop ||
      !buffer ||
      this.context.state !== "running" ||
      this.movementSound?.name === name
    ) {
      return;
    }

    const volume = asset.volume * this.masterVolume * this.effectsVolume;
    if (volume === 0) return;
    const now = this.context.currentTime;
    const source = this.context.createBufferSource();
    const gain = this.context.createGain();
    source.buffer = buffer;
    source.loop = true;
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.08);
    source.connect(gain);
    gain.connect(this.context.destination);
    source.start(now);
    this.movementSound = { name, source, gain };
  }

  stopMovementSound() {
    if (!this.movementSound || !this.context) return;

    const { source, gain } = this.movementSound;
    this.movementSound = null;
    const now = this.context.currentTime;
    const stopAt = now + 0.08;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(0, stopAt);
    source.stop(stopAt + 0.01);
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

  play(name, options = {}) {
    if (!this.context) return;
    if (this.context.state !== "running") {
      this.pendingSounds.push({ name, options });
      return;
    }

    const sound = SOUNDS[name];
    const asset = AUDIO_ASSETS[name];
    if (!sound && !asset) return;
    if (asset && !this.audioBuffers.has(name)) {
      if (
        !this.audioLoadErrors.has(name) &&
        !this.pendingSounds.some((pending) => pending.name === name)
      ) {
        this.pendingSounds.push({ name, options });
      }
      return;
    }

    const now = this.context.currentTime;
    const definition = asset || sound;
    const cooldown = definition.cooldown || 0;
    if (cooldown > 0 && now - (this.lastPlayTimes.get(name) ?? -Infinity) < cooldown) return;
    this.lastPlayTimes.set(name, now);

    if (asset) {
      const volume = asset.volume * this.masterVolume * this.effectsVolume;
      if (volume === 0) return;
      const buffer = this.audioBuffers.get(name);
      const duration = Number.isFinite(options.duration)
        ? Math.min(buffer.duration, Math.max(0, options.duration))
        : buffer.duration;
      if (duration === 0) return;
      if (asset.duckMennyLoop) {
        this.duckMennyMainLoop(now + duration);
      }
      const source = this.context.createBufferSource();
      const gain = this.context.createGain();
      source.buffer = buffer;
      if (asset.voice) {
        this.tutorialVoiceSource = source;
        source.onended = () => {
          if (this.tutorialVoiceSource === source) {
            this.tutorialVoiceSource = null;
          }
        };
      }
      const fadeOutDuration = Number.isFinite(options.fadeOutDuration)
        ? Math.min(duration, Math.max(0, options.fadeOutDuration))
        : 0;
      gain.gain.setValueAtTime(volume, now);
      if (fadeOutDuration > 0) {
        gain.gain.setValueAtTime(volume, now + duration - fadeOutDuration);
        gain.gain.linearRampToValueAtTime(0, now + duration);
      }
      source.connect(gain);
      gain.connect(this.context.destination);
      source.start(now, 0, duration);
      return;
    }

    const notes = Array.isArray(sound) ? sound : sound.notes;
    if (!notes) return;
    const variance = sound.variance || 0;
    const pitch = variance > 0 ? 1 + (Math.random() * 2 - 1) * variance : 1;

    for (const note of notes) this.playNote(note, pitch);
  }

  playEnemyAttack(enemyType) {
    const soundName = ENEMY_ATTACK_SOUND_NAMES[enemyType];
    if (soundName) this.play(soundName);
  }

  playTutorialVoice(name) {
    if (!AUDIO_ASSETS[name]?.voice) {
      throw new RangeError("Tutorial voice must be a configured voice asset.");
    }

    this.stopTutorialVoice();
    this.play(name);
  }

  stopTutorialVoice() {
    this.pendingSounds = this.pendingSounds.filter(
      ({ name }) => !AUDIO_ASSETS[name]?.voice,
    );
    if (!this.tutorialVoiceSource) return;

    const source = this.tutorialVoiceSource;
    this.tutorialVoiceSource = null;
    source.stop();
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

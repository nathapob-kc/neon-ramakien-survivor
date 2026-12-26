// Procedural Web Audio API Sound Engine (SFX + Cyber Thai Synth BGM)
const STORAGE_KEY_SFX = 'neon_ramakien_sfx_muted';
const STORAGE_KEY_BGM = 'neon_ramakien_bgm_muted';

// D Minor / Thai Pentatonic frequencies for XP combo & BGM
const XP_SCALE = [587.33, 698.46, 783.99, 880.0, 1046.5, 1174.66, 1396.91, 1567.98];

// 16-step Cyber Thai Synth BGM pattern (128 BPM)
const BGM_BASS = [
  73.42, 0, 73.42, 73.42, 87.31, 0, 73.42, 0,
  98.0, 0, 98.0, 87.31, 110.0, 0, 98.0, 87.31,
];

const BGM_MELODY = [
  293.66, 0, 349.23, 392.0, 440.0, 0, 392.0, 349.23,
  293.66, 392.0, 440.0, 523.25, 587.33, 0, 440.0, 392.0,
  587.33, 0, 523.25, 440.0, 392.0, 0, 440.0, 523.25,
  440.0, 392.0, 349.23, 293.66, 392.0, 0, 349.23, 0,
];

export class SoundManager {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.sfxGain = null;
    this.bgmGain = null;
    this.noiseBuffer = null;

    this.sfxMuted = localStorage.getItem(STORAGE_KEY_SFX) === '1';
    this.bgmMuted = localStorage.getItem(STORAGE_KEY_BGM) === '1';

    this.lastPlayed = new Map();
    this.xpCombo = 0;
    this.xpComboResetAt = 0;

    // BGM scheduler state
    this.bgmPlaying = false;
    this.bgmDucked = false;
    this.bgmStep = 0;
    this.bgmNextTime = 0;
    this.bgmTimerId = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.15;

      this.master = this.ctx.createGain();
      this.master.gain.value = 0.85;

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxMuted ? 0 : 0.72;

      this.bgmGain = this.ctx.createGain();
      this.bgmGain.gain.value = this.bgmMuted ? 0 : 0.28;

      this.sfxGain.connect(compressor);
      this.bgmGain.connect(compressor);
      compressor.connect(this.master);
      this.master.connect(this.ctx.destination);

      this.noiseBuffer = this._createNoiseBuffer();
    }

    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  _createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleRate; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  _canPlay(key, minIntervalMs = 50) {
    if (!this.ctx || this.sfxMuted || this.ctx.state !== 'running') return false;
    const now = performance.now();
    const prev = this.lastPlayed.get(key) || 0;
    if (now - prev < minIntervalMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  _randPitch(spread = 0.06) {
    return 1 + (Math.random() * 2 - 1) * spread;
  }

  toggleSfx() {
    this.unlock();
    this.sfxMuted = !this.sfxMuted;
    localStorage.setItem(STORAGE_KEY_SFX, this.sfxMuted ? '1' : '0');
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
    return this.sfxMuted;
  }

  toggleBgm() {
    this.unlock();
    this.bgmMuted = !this.bgmMuted;
    localStorage.setItem(STORAGE_KEY_BGM, this.bgmMuted ? '1' : '0');
    this._updateBgmGain();
    return this.bgmMuted;
  }

  toggleMuteAll() {
    this.unlock();
    const shouldMute = !(this.sfxMuted && this.bgmMuted);
    this.sfxMuted = shouldMute;
    this.bgmMuted = shouldMute;
    localStorage.setItem(STORAGE_KEY_SFX, shouldMute ? '1' : '0');
    localStorage.setItem(STORAGE_KEY_BGM, shouldMute ? '1' : '0');
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxMuted ? 0 : 0.72, this.ctx.currentTime, 0.02);
    }
    this._updateBgmGain();
  }

  _updateBgmGain() {
    if (!this.bgmGain || !this.ctx) return;
    const target = this.bgmMuted ? 0 : this.bgmDucked ? 0.1 : 0.28;
    this.bgmGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  setBgmDuck(ducked) {
    this.bgmDucked = ducked;
    this._updateBgmGain();
  }

  // ======================== BGM SCHEDULER ========================

  startBgm() {
    this.unlock();
    if (!this.ctx || this.bgmPlaying) return;
    this.bgmPlaying = true;
    this.bgmDucked = false;
    this._updateBgmGain();
    this.bgmStep = 0;
    this.bgmNextTime = this.ctx.currentTime + 0.06;

    this.bgmTimerId = setInterval(() => this._scheduleBgm(), 40);
  }

  stopBgm() {
    this.bgmPlaying = false;
    if (this.bgmTimerId) {
      clearInterval(this.bgmTimerId);
      this.bgmTimerId = null;
    }
  }

  _scheduleBgm() {
    if (!this.bgmPlaying || !this.ctx || this.ctx.state !== 'running') return;
    const stepDur = 60 / 128 / 2; // 8th notes at 128 BPM (~0.234s)

    while (this.bgmNextTime < this.ctx.currentTime + 0.14) {
      this._playBgmStep(this.bgmStep, this.bgmNextTime, stepDur);
      this.bgmNextTime += stepDur;
      this.bgmStep = (this.bgmStep + 1) % 32;
    }
  }

  _playBgmStep(step, t, dur) {
    if (this.bgmMuted) return;

    // 1. Cyber Kick on beats 0, 4, 8, 12...
    if (step % 4 === 0) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(125, t);
      osc.frequency.exponentialRampToValueAtTime(38, t + 0.11);
      gain.gain.setValueAtTime(0.45, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(t);
      osc.stop(t + 0.15);
    }

    // 2. Crisp Cyber Ching / Hi-Hat on off-beats
    if (step % 2 === 1 && this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = step % 4 === 3 ? 7500 : 9500;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(step % 4 === 3 ? 0.14 : 0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      src.start(t);
      src.stop(t + 0.05);
    }

    // 3. Driving Synth Bass
    const bassFreq = BGM_BASS[step % BGM_BASS.length];
    if (bassFreq > 0) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(bassFreq, t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(420, t);
      filter.frequency.exponentialRampToValueAtTime(150, t + dur * 0.85);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.9);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.bgmGain);
      osc.start(t);
      osc.stop(t + dur * 0.92);
    }

    // 4. Cyber Ranat-Ek Pentatonic Lead
    const leadFreq = BGM_MELODY[step % BGM_MELODY.length];
    if (leadFreq > 0) {
      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const overGain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(leadFreq, t);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(leadFreq * 2, t);

      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.85);

      overGain.gain.setValueAtTime(0.07, t);
      overGain.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.4);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.bgmGain);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + dur * 0.9);
      overtone.stop(t + dur * 0.45);
    }
  }

  // ======================== WEAPON SFX ========================

  playBrahmastra() {
    if (!this._canPlay('brahmastra', 70)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const p = this._randPitch(0.07);
    osc.frequency.setValueAtTime(980 * p, t);
    osc.frequency.exponentialRampToValueAtTime(320 * p, t + 0.09);
    gain.gain.setValueAtTime(0.22, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.11);
  }

  playChakraHit() {
    if (!this._canPlay('chakra', 75)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const mod = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const gain = this.ctx.createGain();
    const p = this._randPitch(0.08);

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1320 * p, t);
    mod.type = 'triangle';
    mod.frequency.setValueAtTime(420 * p, t);
    modGain.gain.setValueAtTime(260, t);

    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

    mod.connect(modGain);
    modGain.connect(osc.frequency);
    osc.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(t);
    mod.start(t);
    osc.stop(t + 0.09);
    mod.stop(t + 0.09);
  }

  playTriphet() {
    if (!this._canPlay('triphet', 90) || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 4;
    filter.frequency.setValueAtTime(1600, t);
    filter.frequency.exponentialRampToValueAtTime(520, t + 0.16);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.26, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.18);
  }

  playAgni() {
    if (!this._canPlay('agni', 150) || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    // Fire whoosh
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, t);
    filter.frequency.exponentialRampToValueAtTime(180, t + 0.3);
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.34);

    // Sub pulse
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.25);
    oGain.gain.setValueAtTime(0.25, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    osc.connect(oGain);
    oGain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.28);
  }

  playVajra() {
    if (!this._canPlay('vajra', 90) || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    // Electric crackle noise
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1800;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.sfxGain);
    src.start(t);
    src.stop(t + 0.15);

    // Sharp square zap
    const osc = this.ctx.createOscillator();
    const oGain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400 * this._randPitch(0.1), t);
    osc.frequency.exponentialRampToValueAtTime(160, t + 0.12);
    oGain.gain.setValueAtTime(0.16, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    osc.connect(oGain);
    oGain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.14);
  }

  playStarfall() {
    if (!this._canPlay('starfall', 110)) return;
    const t = this.ctx.currentTime;

    // Chime sparkle
    const chime = this.ctx.createOscillator();
    const cGain = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(1568 * this._randPitch(0.05), t);
    chime.frequency.exponentialRampToValueAtTime(880, t + 0.18);
    cGain.gain.setValueAtTime(0.18, t);
    cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    chime.connect(cGain);
    cGain.connect(this.sfxGain);
    chime.start(t);
    chime.stop(t + 0.22);

    // Bass impact
    const boom = this.ctx.createOscillator();
    const bGain = this.ctx.createGain();
    boom.type = 'triangle';
    boom.frequency.setValueAtTime(170, t + 0.03);
    boom.frequency.exponentialRampToValueAtTime(36, t + 0.26);
    bGain.gain.setValueAtTime(0.32, t + 0.03);
    bGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    boom.connect(bGain);
    bGain.connect(this.sfxGain);
    boom.start(t + 0.03);
    boom.stop(t + 0.3);
  }

  // ======================== COMBAT & PICKUP SFX ========================

  playHit() {
    if (!this._canPlay('hit', 45)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(240 * this._randPitch(0.12), t);
    osc.frequency.exponentialRampToValueAtTime(90, t + 0.035);
    gain.gain.setValueAtTime(0.1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.045);
  }

  playKill(isBoss = false) {
    if (!this._canPlay(isBoss ? 'bossKill' : 'kill', isBoss ? 0 : 55)) return;
    const t = this.ctx.currentTime;

    if (isBoss) {
      // Deep epic boss explosion
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.65);
      gain.gain.setValueAtTime(0.42, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.72);
      return;
    }

    // Crisp vector shatter
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    const p = this._randPitch(0.14);
    osc.frequency.setValueAtTime(420 * p, t);
    osc.frequency.exponentialRampToValueAtTime(110 * p, t + 0.08);
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playXpPickup() {
    if (!this._canPlay('xp', 45)) return;
    const now = performance.now();
    if (now > this.xpComboResetAt) {
      this.xpCombo = 0;
    }
    const freq = XP_SCALE[Math.min(this.xpCombo, XP_SCALE.length - 1)];
    this.xpCombo = Math.min(this.xpCombo + 1, XP_SCALE.length - 1);
    this.xpComboResetAt = now + 750;

    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.06, t + 0.07);
    gain.gain.setValueAtTime(0.16, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.1);
  }

  playPlayerHit() {
    if (!this._canPlay('playerHit', 140)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(52, t + 0.18);
    gain.gain.setValueAtTime(0.32, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.22);
  }

  // ======================== EVENT & UI SFX ========================

  playLevelUp() {
    if (!this._canPlay('levelup', 100)) return;
    const t = this.ctx.currentTime;
    const notes = [587.33, 698.46, 880.0, 1174.66]; // D5, F5, A5, D6
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.065;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.22, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.28);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.3);
    });
  }

  playBossSpawn() {
    if (!this._canPlay('bossSpawn', 500)) return;
    const t = this.ctx.currentTime;
    // Cyber Gong resonance
    const freqs = [110, 165, 233.08];
    freqs.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, t + 1.1);
      gain.gain.setValueAtTime(idx === 0 ? 0.38 : 0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.15);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  }

  playGameOver() {
    if (!this._canPlay('gameover', 300)) return;
    const t = this.ctx.currentTime;
    const notes = [392.0, 349.23, 293.66, 220.0];
    notes.forEach((freq, idx) => {
      const start = t + idx * 0.14;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.18, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.32);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.34);
    });
  }

  playUiClick() {
    if (!this._canPlay('ui', 40)) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, t);
    osc.frequency.exponentialRampToValueAtTime(1174, t + 0.04);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.06);
  }
}

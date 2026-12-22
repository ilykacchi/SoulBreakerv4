// Procedural Retro Arcade Web Audio Synthesizer for SOUL BREAKER
// Zero external audio files — 100% deterministic Web Audio API synthesis

export type BgmMode = 'hub' | 'arena' | 'boss';

class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private musicEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmMode: BgmMode | null = null;
  private desiredBgmMode: BgmMode | null = null;

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopBgm(false);
    } else if (this.desiredBgmMode) {
      this.startBgm(this.desiredBgmMode);
    }
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  private getCtx(force = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!force && !this.enabled) return null;
    try {
      if (!this.ctx) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        this.ctx = new AC();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  public unlock() {
    if (!this.enabled && !this.musicEnabled) return;
    this.getCtx(true);
    if (this.musicEnabled && this.desiredBgmMode && this.bgmTimer === null) {
      this.startBgm(this.desiredBgmMode);
    }
  }

  private playToneRaw(
    ctx: AudioContext,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay: number
  ) {
    try {
      const safeStartFreq = Number.isFinite(freqStart) ? Math.max(20, freqStart) : 440;
      const safeEndFreq = Number.isFinite(freqEnd) ? Math.max(20, freqEnd) : safeStartFreq;
      const safeDur = Number.isFinite(duration) && duration > 0 ? duration : 0.05;
      const safeVol = Number.isFinite(volume) ? Math.max(0.0001, volume) : 0.03;
      const start = Math.max(ctx.currentTime, ctx.currentTime + (Number.isFinite(delay) ? delay : 0));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(safeStartFreq, start);
      osc.frequency.exponentialRampToValueAtTime(safeEndFreq, start + safeDur);
      gain.gain.setValueAtTime(safeVol, start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + safeDur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + safeDur + 0.015);
    } catch {
      // ignore Web Audio edge errors
    }
  }

  private playNoiseRaw(
    ctx: AudioContext,
    duration: number,
    volume: number,
    filterFreq: number,
    delay: number,
    filterType: BiquadFilterType = 'lowpass'
  ) {
    try {
      const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const start = ctx.currentTime + delay;
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, start);
      if (filterType === 'lowpass') {
        filter.frequency.exponentialRampToValueAtTime(120, start + duration);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(Math.max(0.0001, volume), start);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start);
      src.stop(start + duration + 0.01);
    } catch {
      // ignore Web Audio edge errors
    }
  }

  public tone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'square',
    volume = 0.04,
    delay = 0
  ) {
    const ctx = this.getCtx(false);
    if (!ctx) return;
    this.playToneRaw(ctx, freqStart, freqEnd, duration, type, volume, delay);
  }

  public noise(duration: number, volume = 0.045, filterFreq = 900, delay = 0) {
    const ctx = this.getCtx(false);
    if (!ctx) return;
    this.playNoiseRaw(ctx, duration, volume, filterFreq, delay, 'lowpass');
  }

  // --- UI & Screen Chimes ---
  public playTitleStart() {
    this.tone(440, 440, 0.07, 'square', 0.045, 0);
    this.tone(554.37, 554.37, 0.07, 'square', 0.045, 0.06);
    this.tone(659.25, 659.25, 0.07, 'square', 0.045, 0.12);
    this.tone(880, 1174.66, 0.22, 'triangle', 0.06, 0.18);
  }

  public playMenuMove() {
    this.tone(380, 520, 0.04, 'triangle', 0.025);
  }

  public playMenuSelect() {
    this.tone(540, 920, 0.07, 'triangle', 0.04);
  }

  public playMenuBack() {
    this.tone(380, 210, 0.06, 'triangle', 0.03);
  }

  public playPurchase() {
    this.tone(660, 660, 0.06, 'square', 0.04, 0);
    this.tone(880, 880, 0.06, 'square', 0.04, 0.06);
    this.tone(1320, 1760, 0.16, 'triangle', 0.055, 0.12);
  }

  public playError() {
    this.tone(190, 110, 0.12, 'sawtooth', 0.045);
  }

  public playMedalUnlock() {
    const chord = [587.33, 739.99, 880, 1174.66];
    chord.forEach((n, idx) => {
      this.tone(n, n * 1.01, 0.15, 'triangle', 0.045, idx * 0.055);
    });
  }

  // --- Combat & Gameplay FX ---
  public playPlayerFire(pitchStart: number, pitchEnd: number, wave: OscillatorType, level: number) {
    this.tone(pitchStart + level * 32, pitchEnd, 0.055, wave, 0.026);
    this.noise(0.028, 0.014, 2400);
  }

  public playMissileFire() {
    this.tone(320, 980, 0.11, 'sawtooth', 0.024);
    this.noise(0.055, 0.018, 1400);
  }

  public playRailFire() {
    this.tone(1480, 240, 0.14, 'sawtooth', 0.034);
    this.tone(720, 190, 0.12, 'square', 0.024, 0.01);
  }

  public playSawParry() {
    this.tone(1120, 1760, 0.05, 'triangle', 0.028);
  }

  public playHazardWarning() {
    this.tone(640, 420, 0.14, 'square', 0.04, 0);
    this.tone(640, 420, 0.14, 'square', 0.04, 0.16);
  }

  public playDash(hasShockwave = false) {
    this.tone(620, 1480, 0.11, 'triangle', 0.045);
    this.noise(0.11, 0.025, 1800);
    if (hasShockwave) {
      this.tone(920, 280, 0.18, 'sawtooth', 0.04, 0.02);
    }
  }

  public playEnemyHit() {
    this.tone(340, 170, 0.035, 'triangle', 0.022);
    this.noise(0.025, 0.015, 1200);
  }

  public playEnemyKill(tier = 1) {
    const base = Math.max(120, 240 - tier * 18);
    this.tone(base, 42, 0.16, 'sawtooth', 0.045);
    this.noise(0.16, 0.045, 950);
  }

  public playEnemyAbility(kind: 'laser' | 'warp' | 'split' | 'mine' | 'shield' | 'gravity') {
    if (kind === 'laser') {
      this.tone(880, 1320, 0.09, 'sawtooth', 0.025);
    } else if (kind === 'warp') {
      this.tone(520, 1240, 0.09, 'sine', 0.03);
    } else if (kind === 'split') {
      this.tone(420, 760, 0.08, 'square', 0.03);
    } else if (kind === 'mine') {
      this.tone(300, 140, 0.12, 'square', 0.03);
      this.noise(0.1, 0.03, 700);
    } else if (kind === 'shield') {
      this.tone(740, 520, 0.05, 'triangle', 0.028);
    } else {
      this.tone(160, 95, 0.14, 'sine', 0.035);
    }
  }

  public playPickup(kind: 'credit' | 'repair' | 'overdrive') {
    if (kind === 'repair') {
      this.tone(523.25, 659.25, 0.07, 'triangle', 0.045, 0);
      this.tone(783.99, 1046.5, 0.12, 'triangle', 0.05, 0.06);
    } else if (kind === 'overdrive') {
      this.tone(587.33, 880, 0.06, 'square', 0.04, 0);
      this.tone(880, 1174.66, 0.06, 'square', 0.04, 0.05);
      this.tone(1174.66, 1760, 0.14, 'square', 0.045, 0.1);
    } else {
      this.tone(987.77, 1318.51, 0.07, 'square', 0.028);
    }
  }

  public playPlayerHit() {
    this.tone(175, 48, 0.22, 'sawtooth', 0.075);
    this.noise(0.22, 0.065, 700);
  }

  public playPlayerDeath() {
    this.tone(260, 32, 0.48, 'sawtooth', 0.085);
    this.noise(0.45, 0.08, 600);
    this.tone(140, 28, 0.5, 'square', 0.06, 0.15);
  }

  public playDetermination() {
    const notes = [440, 554.37, 659.25, 880, 1108.73];
    notes.forEach((n, idx) => {
      this.tone(n, n * 1.02, 0.12, 'triangle', 0.05, idx * 0.055);
    });
  }

  public playWaveStart() {
    this.tone(330, 440, 0.08, 'triangle', 0.035, 0);
    this.tone(440, 660, 0.12, 'triangle', 0.04, 0.08);
  }

  public playBossIntro(bossIndex = 1) {
    const root = 110 + (bossIndex % 5) * 14;
    this.tone(480, 240, 0.22, 'sawtooth', 0.055, 0);
    this.tone(480, 240, 0.22, 'sawtooth', 0.055, 0.26);
    this.tone(root, root * 0.98, 0.45, 'square', 0.05, 0.52);
    this.tone(root * 1.5, root * 1.5, 0.42, 'sawtooth', 0.04, 0.56);
    this.tone(root * 2, root * 2.5, 0.5, 'triangle', 0.045, 0.64);
    this.noise(0.35, 0.045, 650, 0.5);
  }

  public playBossDefeat() {
    this.noise(0.55, 0.09, 800, 0);
    this.tone(220, 40, 0.45, 'sawtooth', 0.08, 0);
    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((n, idx) => {
      this.tone(n, n, 0.16, 'square', 0.04, 0.35 + idx * 0.09);
    });
  }

  // --- Layered Multi-Voice Retro Arcade Music Engine ---
  public startBgm(mode: BgmMode) {
    this.desiredBgmMode = mode;
    if (!this.musicEnabled || typeof window === 'undefined') return;
    if (this.bgmMode === mode && this.bgmTimer !== null) return;
    this.stopBgm(false);
    this.bgmMode = mode;
    this.bgmStep = 0;

    // Ensure AudioContext exists (will resume automatically after first gesture)
    this.getCtx(true);

    const intervalMs = mode === 'boss' ? 132 : mode === 'arena' ? 156 : 210;

    const hubBass = [110, 110, 130.81, 130.81, 98, 98, 146.83, 130.81];
    const hubArp = [
      220, 261.63, 329.63, 392, 329.63, 261.63, 392, 440,
      196, 246.94, 293.66, 392, 329.63, 293.66, 261.63, 246.94,
    ];

    const arenaBass = [
      110, 220, 110, 220, 130.81, 261.63, 130.81, 261.63,
      146.83, 293.66, 146.83, 293.66, 98, 196, 130.81, 196,
    ];
    const arenaLead = [
      440, 0, 523.25, 659.25, 587.33, 0, 523.25, 392,
      440, 523.25, 659.25, 0, 783.99, 659.25, 587.33, 523.25,
    ];

    const bossBass = [
      92.5, 185, 92.5, 185, 110, 220, 123.47, 246.94,
      92.5, 185, 138.59, 277.18, 110, 220, 82.41, 164.81,
    ];
    const bossLead = [
      369.99, 0, 440, 493.88, 554.37, 493.88, 440, 0,
      369.99, 440, 554.37, 659.25, 587.33, 493.88, 440, 329.63,
    ];

    this.bgmTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== 'running') return;
      const ctx = this.ctx;
      const step = this.bgmStep++;

      if (this.bgmMode === 'hub') {
        const arp = hubArp[step % hubArp.length];
        this.playToneRaw(ctx, arp, arp * 0.995, 0.14, 'triangle', 0.011, 0);
        if (step % 2 === 0) {
          const bass = hubBass[Math.floor(step / 2) % hubBass.length];
          this.playToneRaw(ctx, bass, bass * 0.98, 0.17, 'sine', 0.018, 0);
        }
        if (step % 4 === 2) {
          this.playNoiseRaw(ctx, 0.03, 0.005, 4200, 0, 'highpass');
        }
      } else if (this.bgmMode === 'boss') {
        const bass = bossBass[step % bossBass.length];
        this.playToneRaw(ctx, bass, bass * 0.96, 0.1, 'sawtooth', 0.015, 0);
        const lead = bossLead[step % bossLead.length];
        if (lead > 0) {
          this.playToneRaw(ctx, lead, lead * 0.99, 0.11, 'square', 0.0085, 0);
        }
        if (step % 4 === 0) {
          this.playToneRaw(ctx, 115, 38, 0.07, 'sine', 0.025, 0);
        } else if (step % 4 === 2) {
          this.playNoiseRaw(ctx, 0.05, 0.011, 1800, 0, 'lowpass');
        } else {
          this.playNoiseRaw(ctx, 0.02, 0.004, 5200, 0, 'highpass');
        }
      } else {
        const bass = arenaBass[step % arenaBass.length];
        this.playToneRaw(ctx, bass, bass * 0.98, 0.11, 'triangle', 0.016, 0);
        const lead = arenaLead[step % arenaLead.length];
        if (lead > 0 && Math.floor(step / 16) % 2 === 0) {
          this.playToneRaw(ctx, lead, lead, 0.1, 'square', 0.007, 0);
        }
        if (step % 4 === 0) {
          this.playToneRaw(ctx, 98, 42, 0.06, 'sine', 0.02, 0);
        } else if (step % 2 === 1) {
          this.playNoiseRaw(ctx, 0.022, 0.0045, 4800, 0, 'highpass');
        }
      }
    }, intervalMs);
  }

  public stopBgm(clearDesired = true) {
    if (clearDesired) {
      this.desiredBgmMode = null;
    }
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
    }
    this.bgmTimer = null;
    this.bgmMode = null;
  }
}

export const soundEngine = new RetroSoundEngine();

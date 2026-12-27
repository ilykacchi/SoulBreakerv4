// Calm Retro Space Web Audio Synthesizer & Lookahead Music Engine for SOUL BREAKER
// Zero external audio files — warm analog-filtered buses, lush deep-space reverb,
// gentle low-volume retro space soundtracks, and cohesive bespoke SFX for every action.

export type BgmMode = 'title' | 'hub' | 'arena' | 'boss';

const m2f = (midi: number): number => 440 * Math.pow(2, (midi - 69) / 12);
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const jitter = (amount: number): number => 1 + (Math.random() * 2 - 1) * amount;

function createSoftClipCurve(drive = 1.38, samples = 256): Float32Array<ArrayBuffer> {
  const buf = new ArrayBuffer(samples * 4);
  const curve = new Float32Array(buf);
  const norm = Math.tanh(drive);
  for (let i = 0; i < samples; i++) {
    const x = (i * 2) / (samples - 1) - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

function createWhiteNoiseBuffer(ctx: AudioContext, seconds = 1.6): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function createPinkNoiseBuffer(ctx: AudioContext, seconds = 1.8): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  let b3 = 0;
  let b4 = 0;
  let b5 = 0;
  let b6 = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.969 * b2 + w * 0.153852;
    b3 = 0.8665 * b3 + w * 0.3104856;
    b4 = 0.55 * b4 + w * 0.5329522;
    b5 = -0.7616 * b5 - w * 0.016898;
    data[i] = clamp((b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.18, -1, 1);
    b6 = w * 0.115926;
  }
  return buf;
}

interface AudioBus {
  ctx: AudioContext;
  sfxInput: AudioNode;
  bgmInput: AudioNode;
  bgmDuckGain: GainNode;
  bgmGain: GainNode;
  echoInput: AudioNode;
  whiteNoise: AudioBuffer;
  pinkNoise: AudioBuffer;
}

interface BgmChordBar {
  root: number;
  chord: number[];
}

// Calm retro-space progressions (lush 7th & 9th voicings)
const TITLE_PROG: BgmChordBar[] = [
  { root: 45, chord: [57, 60, 64, 67, 71] }, // Am9
  { root: 41, chord: [53, 57, 60, 64, 69] }, // Fmaj7
  { root: 43, chord: [55, 59, 62, 67, 69] }, // G6
  { root: 40, chord: [52, 55, 59, 62, 67] }, // Em7
];

const HUB_PROG: BgmChordBar[] = [
  { root: 45, chord: [57, 60, 64, 67, 71] }, // Am9
  { root: 41, chord: [53, 57, 60, 64, 69] }, // Fmaj7
  { root: 48, chord: [55, 60, 62, 64, 67] }, // Cmaj9
  { root: 40, chord: [52, 55, 59, 62, 67] }, // Em7
  { root: 38, chord: [50, 53, 57, 60, 64] }, // Dm9
  { root: 40, chord: [52, 55, 59, 62, 66] }, // Em9
  { root: 41, chord: [53, 57, 60, 64, 67] }, // Fmaj9
  { root: 43, chord: [55, 57, 59, 62, 64] }, // G6/9
];

const ARENA_PROG: BgmChordBar[] = [
  { root: 38, chord: [50, 53, 57, 60, 64] }, // Dm9
  { root: 34, chord: [46, 50, 53, 57, 60] }, // Bbmaj9
  { root: 41, chord: [53, 57, 60, 64, 67] }, // Fmaj9
  { root: 36, chord: [48, 52, 55, 57, 62] }, // C6/9
  { root: 43, chord: [55, 58, 62, 65, 69] }, // Gm9
  { root: 38, chord: [50, 53, 57, 60, 64] }, // Dm9
  { root: 34, chord: [46, 50, 53, 57, 60] }, // Bbmaj9
  { root: 33, chord: [45, 50, 52, 55, 57] }, // A7sus4
];

// Gentle, nostalgic floating star-melody for Arena (lots of breathing room)
const ARENA_MELODY: number[][] = [
  [69, 0, 0, 0, 65, 0, 0, 0, 64, 0, 62, 0, 60, 0, 0, 0],
  [62, 0, 0, 0, 65, 0, 0, 0, 69, 0, 0, 0, 0, 0, 0, 0],
  [72, 0, 0, 0, 69, 0, 67, 0, 65, 0, 0, 0, 64, 0, 0, 0],
  [67, 0, 0, 0, 64, 0, 0, 0, 62, 0, 0, 0, 60, 0, 0, 0],
  [70, 0, 0, 0, 69, 0, 67, 0, 65, 0, 0, 0, 62, 0, 0, 0],
  [69, 0, 0, 0, 65, 0, 62, 0, 64, 0, 0, 0, 60, 0, 0, 0],
  [70, 0, 0, 0, 74, 0, 0, 0, 72, 0, 69, 0, 65, 0, 0, 0],
  [69, 0, 0, 0, 67, 0, 0, 0, 64, 0, 0, 0, 0, 0, 0, 0],
];

const BOSS_PROG: BgmChordBar[] = [
  { root: 42, chord: [54, 57, 61, 64, 68] }, // F#m9
  { root: 38, chord: [50, 54, 57, 61, 64] }, // Dmaj9
  { root: 40, chord: [52, 56, 59, 61, 66] }, // E6/9
  { root: 37, chord: [49, 54, 56, 59, 61] }, // C#7sus4
  { root: 35, chord: [47, 50, 54, 57, 61] }, // Bm9
  { root: 42, chord: [54, 57, 61, 64, 68] }, // F#m9
  { root: 38, chord: [50, 54, 57, 61, 64] }, // Dmaj9
  { root: 37, chord: [49, 53, 56, 59, 61] }, // C#7
];

// Sparse, haunting sonar-like melody floating in empty space
const BOSS_MELODY: number[][] = [
  [66, 0, 0, 0, 73, 0, 0, 0, 71, 0, 0, 0, 69, 0, 0, 0],
  [74, 0, 0, 0, 0, 0, 69, 0, 73, 0, 0, 0, 0, 0, 0, 0],
  [76, 0, 0, 0, 73, 0, 0, 0, 71, 0, 0, 0, 68, 0, 0, 0],
  [73, 0, 0, 0, 0, 0, 68, 0, 69, 0, 0, 0, 65, 0, 0, 0],
  [71, 0, 0, 0, 74, 0, 0, 0, 78, 0, 0, 0, 74, 0, 0, 0],
  [73, 0, 0, 0, 69, 0, 0, 0, 66, 0, 0, 0, 0, 0, 0, 0],
  [74, 0, 0, 0, 76, 0, 0, 0, 78, 0, 0, 0, 73, 0, 0, 0],
  [77, 0, 0, 0, 0, 0, 73, 0, 68, 0, 0, 0, 0, 0, 0, 0],
];

// Target calm, understated background level (leaves plenty of headroom for SFX)
const BGM_LEVEL: Record<BgmMode, number> = {
  title: 0.34,
  hub: 0.4,
  arena: 0.42,
  boss: 0.46,
};

class RetroSoundEngine {
  private bus: AudioBus | null = null;
  private enabled = true;
  private musicEnabled = true;
  private bgmTimer: number | null = null;
  private bgmStep = 0;
  private bgmNextNoteTime = 0;
  private bgmMode: BgmMode | null = null;
  private desiredBgmMode: BgmMode | null = null;
  private lastPlayed = new Map<string, number>();
  private activeVoices = 0;
  private readonly maxVoices = 26;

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

  private getBus(force = false, fromUnlock = false): AudioBus | null {
    if (typeof window === 'undefined') return null;
    if (!force && !this.enabled) return null;
    try {
      if (!this.bus) {
        if (!fromUnlock) {
          const userActivation = (
            navigator as Navigator & { userActivation?: { hasBeenActive?: boolean } }
          ).userActivation;
          if (userActivation && !userActivation.hasBeenActive) {
            return null;
          }
        }
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        let ctx: AudioContext;
        try {
          ctx = new AC({ latencyHint: 'playback' });
        } catch {
          ctx = new AC();
        }

        const masterGain = ctx.createGain();
        masterGain.gain.value = 0.88;
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 20;
        comp.ratio.value = 3.5;
        comp.attack.value = 0.005;
        comp.release.value = 0.16;
        comp.connect(masterGain);
        masterGain.connect(ctx.destination);

        // Lightweight dual-tap damped space ambience (replaces heavy stereo FFT ConvolverNode)
        const reverb = ctx.createGain();
        reverb.gain.value = 0.72;
        const revFilter = ctx.createBiquadFilter();
        revFilter.type = 'lowpass';
        revFilter.frequency.value = 2200;
        const revTapA = ctx.createDelay(0.5);
        revTapA.delayTime.value = 0.17;
        const revTapB = ctx.createDelay(0.6);
        revTapB.delayTime.value = 0.29;
        const revFbA = ctx.createGain();
        revFbA.gain.value = 0.44;
        const revFbB = ctx.createGain();
        revFbB.gain.value = 0.42;
        const revOut = ctx.createGain();
        revOut.gain.value = 0.34;

        reverb.connect(revFilter);
        revFilter.connect(revTapA);
        revFilter.connect(revTapB);
        revTapA.connect(revFbA);
        revFbA.connect(revTapB);
        revTapB.connect(revFbB);
        revFbB.connect(revTapA);
        revTapA.connect(revOut);
        revTapB.connect(revOut);
        revOut.connect(comp);

        // Dreamy floating space delay for retro bells & leads
        const echoDelay = ctx.createDelay(0.8);
        echoDelay.delayTime.value = 0.36;
        const echoFilter = ctx.createBiquadFilter();
        echoFilter.type = 'bandpass';
        echoFilter.frequency.value = 1480;
        echoFilter.Q.value = 0.65;
        const echoFeedback = ctx.createGain();
        echoFeedback.gain.value = 0.36;
        const echoReturn = ctx.createGain();
        echoReturn.gain.value = 0.36;
        echoDelay.connect(echoFilter);
        echoFilter.connect(echoFeedback);
        echoFeedback.connect(echoDelay);
        echoFilter.connect(echoReturn);
        echoReturn.connect(comp);
        echoReturn.connect(reverb);

        // Warm analog-softened SFX bus (oversample='none' avoids 2x CPU cost on macOS)
        const sfxFilter = ctx.createBiquadFilter();
        sfxFilter.type = 'highshelf';
        sfxFilter.frequency.value = 4200;
        sfxFilter.gain.value = -2.6;
        const sfxDrive = ctx.createWaveShaper();
        sfxDrive.curve = createSoftClipCurve(1.38);
        sfxDrive.oversample = 'none';
        const sfxGain = ctx.createGain();
        sfxGain.gain.value = 0.94;
        const sfxReverbSend = ctx.createGain();
        sfxReverbSend.gain.value = 0.16;
        sfxFilter.connect(sfxDrive);
        sfxDrive.connect(sfxGain);
        sfxGain.connect(comp);
        sfxGain.connect(sfxReverbSend);
        sfxReverbSend.connect(reverb);

        // Soft, rounded, low-volume space BGM bus (sits calmly beneath SFX)
        const bgmFilter = ctx.createBiquadFilter();
        bgmFilter.type = 'lowpass';
        bgmFilter.frequency.value = 3400;
        bgmFilter.Q.value = 0.45;
        const bgmDuckGain = ctx.createGain();
        bgmDuckGain.gain.value = 1;
        const bgmGain = ctx.createGain();
        bgmGain.gain.value = 0.4;
        const bgmReverbSend = ctx.createGain();
        bgmReverbSend.gain.value = 0.38;
        bgmFilter.connect(bgmDuckGain);
        bgmDuckGain.connect(bgmGain);
        bgmGain.connect(comp);
        bgmGain.connect(bgmReverbSend);
        bgmReverbSend.connect(reverb);

        this.bus = {
          ctx,
          sfxInput: sfxFilter,
          bgmInput: bgmFilter,
          bgmDuckGain,
          bgmGain,
          echoInput: echoDelay,
          whiteNoise: createWhiteNoiseBuffer(ctx, 1.0),
          pinkNoise: createPinkNoiseBuffer(ctx, 1.2),
        };
      }
      const activeBus = this.bus;
      if (!activeBus) return null;
      if (activeBus.ctx.state === 'suspended') {
        void activeBus.ctx.resume().catch(() => {});
      }
      return activeBus;
    } catch {
      return null;
    }
  }

  public unlock() {
    if (!this.enabled && !this.musicEnabled) return;
    this.getBus(true, true);
    if (this.musicEnabled && this.desiredBgmMode && this.bgmTimer === null) {
      this.startBgm(this.desiredBgmMode);
    }
  }

  private allowTrigger(key: string, cooldownMs: number): boolean {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const prev = this.lastPlayed.get(key) ?? 0;
    if (now - prev < cooldownMs) return false;
    this.lastPlayed.set(key, now);
    return true;
  }

  private duckBgm(depth = 0.55, attack = 0.014, recover = 0.32, atTime?: number) {
    const bus = this.bus;
    if (!bus || bus.ctx.state !== 'running') return;
    try {
      const t = atTime ?? bus.ctx.currentTime;
      const g = bus.bgmDuckGain.gain;
      g.cancelScheduledValues(t);
      g.setTargetAtTime(clamp(depth, 0.18, 1), t, Math.max(0.004, attack));
      g.setTargetAtTime(1, t + Math.max(0.025, attack * 2.5), Math.max(0.05, recover * 0.45));
    } catch {
      // ignore scheduling edge cases
    }
  }

  private playToneRaw(
    bus: AudioBus,
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay: number,
    filterHz?: number,
    filterQ = 1.1,
    attack = 0.003,
    target: AudioNode = bus.sfxInput,
    atTime?: number,
    detuneCents = 0
  ) {
    if (this.activeVoices >= this.maxVoices && target === bus.sfxInput) return;
    try {
      const ctx = bus.ctx;
      const safeStart = Number.isFinite(freqStart) ? Math.max(22, freqStart) : 440;
      const safeEnd = Number.isFinite(freqEnd) ? Math.max(22, freqEnd) : safeStart;
      const safeDur = Number.isFinite(duration) && duration > 0.008 ? duration : 0.05;
      const safeVol = Number.isFinite(volume) ? clamp(volume, 0.0001, 0.65) : 0.03;
      const start =
        atTime !== undefined
          ? Math.max(ctx.currentTime, atTime)
          : Math.max(ctx.currentTime, ctx.currentTime + (Number.isFinite(delay) ? delay : 0));
      const atk = Math.min(safeDur * 0.38, Math.max(0.0015, attack));

      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(safeStart, start);
      if (Math.abs(safeEnd - safeStart) > 0.5) {
        osc.frequency.exponentialRampToValueAtTime(safeEnd, start + safeDur);
      }
      if (detuneCents !== 0) osc.detune.setValueAtTime(detuneCents, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(safeVol, start + atk);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + safeDur);

      const cutoff =
        filterHz ??
        (type === 'square' || type === 'sawtooth'
          ? Math.min(4800, Math.max(safeStart, safeEnd) * 2.9 + 380)
          : 0);

      if (cutoff > 0) {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(clamp(cutoff, 80, 12000), start);
        if (type === 'square' || type === 'sawtooth') {
          filter.frequency.exponentialRampToValueAtTime(clamp(cutoff * 0.36, 90, 5200), start + safeDur);
        }
        filter.Q.value = filterQ;
        osc.connect(filter);
        filter.connect(gain);
      } else {
        osc.connect(gain);
      }

      gain.connect(target);
      this.activeVoices += 1;
      osc.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
      };
      osc.start(start);
      osc.stop(start + safeDur + 0.03);
    } catch {
      // ignore Web Audio edge errors
    }
  }

  private playFmVoice(
    bus: AudioBus,
    carrierFreq: number,
    modRatio: number,
    modIndex: number,
    duration: number,
    volume: number,
    delay = 0,
    carrierType: OscillatorType = 'sine',
    target: AudioNode = bus.sfxInput,
    atTime?: number,
    pitchEnd?: number,
    attack = 0.004
  ) {
    if (this.activeVoices >= this.maxVoices && target === bus.sfxInput) return;
    try {
      const ctx = bus.ctx;
      const start =
        atTime !== undefined
          ? Math.max(ctx.currentTime, atTime)
          : Math.max(ctx.currentTime, ctx.currentTime + delay);
      const safeDur = Math.max(0.015, duration);
      const safeCarrier = Math.max(24, carrierFreq);

      const car = ctx.createOscillator();
      const mod = ctx.createOscillator();
      const modGain = ctx.createGain();
      const env = ctx.createGain();

      car.type = carrierType;
      car.frequency.setValueAtTime(safeCarrier, start);
      if (pitchEnd && Math.abs(pitchEnd - safeCarrier) > 1) {
        car.frequency.exponentialRampToValueAtTime(Math.max(24, pitchEnd), start + safeDur);
      }

      mod.type = 'sine';
      mod.frequency.setValueAtTime(safeCarrier * modRatio, start);
      modGain.gain.setValueAtTime(safeCarrier * modIndex, start);
      modGain.gain.exponentialRampToValueAtTime(0.01, start + safeDur * 0.72);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(clamp(volume, 0.0001, 0.4), start + Math.min(attack, safeDur * 0.35));
      env.gain.exponentialRampToValueAtTime(0.0001, start + safeDur);

      mod.connect(modGain);
      modGain.connect(car.frequency);
      car.connect(env);
      env.connect(target);

      this.activeVoices += 1;
      car.onended = () => {
        this.activeVoices = Math.max(0, this.activeVoices - 1);
      };
      car.start(start);
      mod.start(start);
      car.stop(start + safeDur + 0.03);
      mod.stop(start + safeDur + 0.03);
    } catch {
      // ignore Web Audio edge errors
    }
  }

  private playNoiseRaw(
    bus: AudioBus,
    duration: number,
    volume: number,
    filterFreq: number,
    delay: number,
    filterType: BiquadFilterType = 'lowpass',
    usePink = true,
    filterEndFreq?: number,
    filterQ = 0.85,
    target: AudioNode = bus.sfxInput,
    atTime?: number,
    attack = 0.002
  ) {
    try {
      const ctx = bus.ctx;
      const safeDur = Math.max(0.012, duration);
      const start =
        atTime !== undefined
          ? Math.max(ctx.currentTime, atTime)
          : Math.max(ctx.currentTime, ctx.currentTime + Math.max(0, delay));
      const buffer = usePink ? bus.pinkNoise : bus.whiteNoise;
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const maxOffset = Math.max(0, buffer.duration - safeDur - 0.02);
      const offset = maxOffset > 0 ? Math.random() * maxOffset : 0;

      const filter = ctx.createBiquadFilter();
      filter.type = filterType;
      const safeStartHz = clamp(filterFreq, 60, 12000);
      filter.frequency.setValueAtTime(safeStartHz, start);
      filter.Q.value = filterQ;

      if (filterEndFreq !== undefined) {
        filter.frequency.exponentialRampToValueAtTime(clamp(filterEndFreq, 60, 12000), start + safeDur);
      } else if (filterType === 'lowpass') {
        filter.frequency.exponentialRampToValueAtTime(clamp(safeStartHz * 0.24, 70, 2200), start + safeDur);
      }

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(clamp(volume, 0.0001, 0.55), start + Math.min(attack, safeDur * 0.35));
      gain.gain.exponentialRampToValueAtTime(0.0001, start + safeDur);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(target);
      src.start(start, offset, safeDur + 0.02);
      src.stop(start + safeDur + 0.025);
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
    const bus = this.getBus(false);
    if (!bus) return;
    this.playToneRaw(bus, freqStart, freqEnd, duration, type, volume * 0.9, delay);
  }

  public noise(duration: number, volume = 0.045, filterFreq = 900, delay = 0) {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, duration, volume * 1.1, filterFreq, delay, 'lowpass', true);
  }

  // --- UI, Navigation & Menu SFX ---
  public playTitleStart() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.42, 0.036, 300, 0, 'bandpass', true, 2200, 1.3, bus.sfxInput, undefined, 0.04);
    this.playToneRaw(bus, m2f(45), m2f(45), 0.72, 'triangle', 0.06, 0.04, 380, 0.7, 0.02);
    [57, 61, 64, 69, 71].forEach((m, idx) => {
      this.playFmVoice(bus, m2f(m), 2, 0.75, 0.65, 0.042, 0.06 + idx * 0.052, 'triangle');
    });
  }

  public playHover() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('hover', 45)) return;
    const f = 680 * jitter(0.03);
    this.playToneRaw(bus, f, f * 1.06, 0.026, 'sine', 0.016, 0);
  }

  public playMenuMove() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('menuMove', 35)) return;
    const f = 510 * jitter(0.035);
    this.playToneRaw(bus, f, f * 0.76, 0.03, 'triangle', 0.028, 0, 1450);
    this.playNoiseRaw(bus, 0.016, 0.012, 2400, 0, 'bandpass', false, undefined, 2.2);
  }

  public playMenuSelect() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playFmVoice(bus, m2f(69), 2, 0.4, 0.09, 0.042, 0);
    this.playFmVoice(bus, m2f(76), 2, 0.3, 0.14, 0.036, 0.04);
    this.playNoiseRaw(bus, 0.018, 0.011, 3000, 0, 'bandpass', false, undefined, 2.0);
  }

  public playMenuBack() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playToneRaw(bus, 440, 260, 0.075, 'triangle', 0.038, 0, 920);
    this.playNoiseRaw(bus, 0.026, 0.012, 1300, 0, 'bandpass', true, 650, 1.4);
  }

  public playTabSwitch() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('tabSwitch', 45)) return;
    this.playToneRaw(bus, 620, 420, 0.028, 'triangle', 0.028, 0, 1600);
    this.playFmVoice(bus, m2f(76), 2, 0.32, 0.07, 0.024, 0.018);
  }

  public playPageFlip() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('pageFlip', 40)) return;
    this.playNoiseRaw(bus, 0.035, 0.016, 1800, 0, 'bandpass', true, 900, 1.5);
    this.playToneRaw(bus, 480, 560, 0.03, 'sine', 0.02, 0);
  }

  public playModalOpen() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.11, 0.022, 420, 0, 'bandpass', true, 1650, 1.2, bus.sfxInput, undefined, 0.01);
    this.playFmVoice(bus, m2f(64), 2, 0.4, 0.12, 0.028, 0.01);
    this.playFmVoice(bus, m2f(71), 2, 0.35, 0.16, 0.026, 0.05);
  }

  public playModalClose() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.09, 0.018, 1500, 0, 'bandpass', true, 360, 1.2, bus.sfxInput, undefined, 0.008);
    this.playToneRaw(bus, m2f(67), m2f(60), 0.1, 'triangle', 0.026, 0);
  }

  public playPauseToggle(paused: boolean) {
    const bus = this.getBus(false);
    if (!bus) return;
    if (paused) {
      this.playToneRaw(bus, 520, 220, 0.11, 'triangle', 0.038, 0, 1100);
      this.playNoiseRaw(bus, 0.09, 0.018, 1200, 0, 'lowpass', true, 260);
      this.duckBgm(0.5, 0.02, 0.35);
    } else {
      this.playToneRaw(bus, 260, 580, 0.1, 'triangle', 0.036, 0, 1500);
      this.playFmVoice(bus, m2f(74), 2, 0.35, 0.12, 0.028, 0.03);
    }
  }

  public playToggle(on: boolean) {
    const bus = this.getBus(false);
    if (!bus) return;
    if (on) {
      this.playFmVoice(bus, m2f(69), 2, 0.38, 0.075, 0.032, 0);
      this.playFmVoice(bus, m2f(76), 2, 0.3, 0.1, 0.03, 0.035);
    } else {
      this.playToneRaw(bus, m2f(71), m2f(64), 0.075, 'triangle', 0.03, 0);
    }
  }

  public playSaveCallsign() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playFmVoice(bus, m2f(67), 2, 0.45, 0.08, 0.032, 0);
    this.playFmVoice(bus, m2f(72), 2, 0.4, 0.11, 0.036, 0.045);
    this.playFmVoice(bus, m2f(79), 2, 0.35, 0.2, 0.038, 0.09);
  }

  public playEquip() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.024, 0.022, 2600, 0, 'bandpass', false, 1200, 2.2);
    this.playToneRaw(bus, 240, 120, 0.045, 'triangle', 0.038, 0);
    this.playFmVoice(bus, m2f(74), 2.0, 0.55, 0.15, 0.036, 0.035);
  }

  public playShipLaunch() {
    const bus = this.getBus(false);
    if (!bus) return;
    // Smooth retro warp-thruster departure
    this.playToneRaw(bus, 95, 290, 0.28, 'triangle', 0.048, 0, 720, 1.4, 0.025);
    this.playNoiseRaw(bus, 0.32, 0.034, 380, 0, 'bandpass', true, 2200, 1.25, bus.sfxInput, undefined, 0.03);
    this.playFmVoice(bus, m2f(64), 2, 0.5, 0.26, 0.03, 0.06, 'sine', bus.sfxInput, undefined, m2f(76));
  }

  public playPlanetArrive() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playFmVoice(bus, m2f(69), 2, 0.65, 0.22, 0.034, 0);
    this.playFmVoice(bus, m2f(76), 2, 0.5, 0.34, 0.038, 0.06);
    this.playNoiseRaw(bus, 0.1, 0.016, 1600, 0, 'bandpass', true, 520, 1.3);
  }

  public playPurchase() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playFmVoice(bus, m2f(71), 2.5, 1.0, 0.11, 0.04, 0);
    this.playFmVoice(bus, m2f(76), 2.0, 0.85, 0.16, 0.046, 0.055);
    this.playFmVoice(bus, m2f(83), 2.0, 0.7, 0.28, 0.05, 0.11);
    this.playToneRaw(bus, m2f(59), m2f(59), 0.18, 'triangle', 0.032, 0.055, 1100);
  }

  public playClaimReward() {
    const bus = this.getBus(false);
    if (!bus) return;
    [64, 68, 71, 76, 80].forEach((m, idx) => {
      this.playFmVoice(bus, m2f(m), 2.0, 0.85, 0.28 + idx * 0.05, 0.038, idx * 0.048, 'triangle');
    });
  }

  public playError() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playToneRaw(bus, 178, 128, 0.085, 'sawtooth', 0.044, 0, 580, 2.2);
    this.playToneRaw(bus, 146, 98, 0.12, 'sawtooth', 0.048, 0.085, 490, 2.0);
    this.playNoiseRaw(bus, 0.045, 0.018, 400, 0, 'lowpass', true);
  }

  public playMedalUnlock() {
    const bus = this.getBus(false);
    if (!bus) return;
    [62, 66, 69, 74, 78].forEach((m, idx) => {
      this.playFmVoice(bus, m2f(m), 2.0, 0.85, 0.38, 0.042, idx * 0.058, 'triangle');
      this.playToneRaw(bus, m2f(m), m2f(m) * 1.003, 0.34, 'sine', 0.025, idx * 0.058, 0, 1, 0.01, bus.sfxInput, undefined, 6);
    });
  }

  public playRestart() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.18, 0.026, 600, 0, 'bandpass', true, 1800, 1.3);
    this.playFmVoice(bus, m2f(62), 2, 0.5, 0.16, 0.034, 0);
    this.playFmVoice(bus, m2f(69), 2, 0.5, 0.24, 0.038, 0.06);
  }

  public playChapterCue(step: number) {
    const bus = this.getBus(false);
    if (!bus) return;
    if (step === 0) {
      this.playToneRaw(bus, m2f(45), m2f(45), 0.75, 'sine', 0.034, 0, 0, 1, 0.08);
      this.playFmVoice(bus, m2f(69), 2, 0.4, 0.55, 0.022, 0.08, 'sine');
    } else if (step === 1) {
      this.playToneRaw(bus, m2f(50), m2f(48), 0.5, 'triangle', 0.028, 0, 620);
      this.playNoiseRaw(bus, 0.24, 0.014, 900, 0, 'bandpass', true, 320, 1.3);
    } else if (step === 2) {
      this.playNoiseRaw(bus, 0.16, 0.02, 1100, 0, 'bandpass', true, 480, 1.5);
      this.playToneRaw(bus, 175, 110, 0.28, 'sawtooth', 0.022, 0, 480, 1.8);
    } else if (step === 3) {
      this.playFmVoice(bus, m2f(72), 2, 0.45, 0.42, 0.028, 0, 'sine');
      this.playFmVoice(bus, m2f(79), 2, 0.35, 0.52, 0.024, 0.08, 'sine');
    } else {
      this.playDetermination();
    }
  }

  // --- Combat & Gameplay FX ---
  public playPlayerFire(pitchStart: number, pitchEnd: number, wave: OscillatorType, level: number) {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('playerFire', 42)) return;
    const v = jitter(0.055);
    const lvBoost = Math.min(level, 6) * 24;
    const startHz = Math.max(120, (pitchStart + lvBoost) * v);
    const endHz = Math.max(60, pitchEnd * v);
    this.playToneRaw(bus, startHz, endHz, 0.056, wave === 'square' ? 'sawtooth' : wave, 0.03, 0, Math.min(3200, startHz * 2.1), 1.8, 0.0018);
    this.playToneRaw(bus, Math.max(95, startHz * 0.5), 65, 0.04, 'triangle', 0.024, 0, 0, 1, 0.0015);
    this.playNoiseRaw(bus, 0.024, 0.02, clamp(1800 + level * 140, 1200, 4000), 0, 'bandpass', false, 680, 1.4);
  }

  public playMissileFire() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('missile', 60)) return;
    const v = jitter(0.05);
    this.playToneRaw(bus, 175 * v, 58, 0.09, 'sine', 0.052, 0);
    this.playToneRaw(bus, 280 * v, 860 * v, 0.13, 'sawtooth', 0.022, 0.01, 1380, 1.7, 0.012);
    this.playNoiseRaw(bus, 0.15, 0.04, 720, 0, 'bandpass', true, 2200, 1.2, bus.sfxInput, undefined, 0.01);
  }

  public playRailFire() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('rail', 70)) return;
    this.playToneRaw(bus, 180, 44, 0.19, 'sine', 0.088, 0);
    this.playFmVoice(bus, 1420 * jitter(0.03), 1.41, 2.1, 0.15, 0.044, 0, 'sawtooth', bus.sfxInput, undefined, 180);
    this.playToneRaw(bus, 680, 150, 0.16, 'sawtooth', 0.032, 0.008, 2100, 2.3);
    this.playNoiseRaw(bus, 0.14, 0.052, 3200, 0, 'bandpass', false, 480, 1.1);
    this.duckBgm(0.65, 0.008, 0.22);
  }

  public playSawParry() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('parry', 55)) return;
    const f = 1040 * jitter(0.04);
    this.playFmVoice(bus, f, 2.76, 1.35, 0.11, 0.04, 0);
    this.playToneRaw(bus, f * 1.5, f * 2.02, 0.06, 'triangle', 0.022, 0);
    this.playNoiseRaw(bus, 0.03, 0.022, 3600, 0, 'highpass', false);
  }

  public playNova() {
    const bus = this.getBus(false);
    if (!bus) return;
    // Deep cosmic EMP shockwave + shimmering stardust sweep
    this.playToneRaw(bus, 160, 32, 0.56, 'sine', 0.125, 0);
    this.playToneRaw(bus, 420, 96, 0.42, 'sawtooth', 0.048, 0, 1800, 2.2);
    this.playNoiseRaw(bus, 0.54, 0.072, 620, 0, 'bandpass', true, 3600, 1.1, bus.sfxInput, undefined, 0.012);
    [64, 71, 76, 83].forEach((m, idx) => {
      this.playFmVoice(bus, m2f(m), 2, 0.7, 0.52, 0.034, 0.04 + idx * 0.045, 'triangle');
    });
    this.duckBgm(0.35, 0.01, 0.55);
  }

  public playReborn() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.45, 0.034, 480, 0, 'bandpass', true, 2400, 1.2, bus.sfxInput, undefined, 0.05);
    [57, 61, 64, 69, 73, 76].forEach((m, idx) => {
      this.playFmVoice(bus, m2f(m), 2, 0.75, 0.58, 0.04, 0.04 + idx * 0.055, 'triangle');
    });
    this.playToneRaw(bus, m2f(45), m2f(45), 0.7, 'sine', 0.075, 0.02);
    this.duckBgm(0.45, 0.015, 0.48);
  }

  public playHazardWarning() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('hazard', 180)) return;
    this.playToneRaw(bus, 560, 420, 0.13, 'sawtooth', 0.04, 0, 1120, 2.2, 0.008);
    this.playToneRaw(bus, 280, 210, 0.13, 'triangle', 0.028, 0, 680);
    this.playToneRaw(bus, 560, 420, 0.13, 'sawtooth', 0.04, 0.16, 1120, 2.2, 0.008);
    this.playToneRaw(bus, 280, 210, 0.13, 'triangle', 0.028, 0.16, 680);
  }

  public playDash(hasShockwave = false) {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playNoiseRaw(bus, 0.14, 0.042, 520, 0, 'bandpass', true, 2500, 1.3, bus.sfxInput, undefined, 0.008);
    this.playToneRaw(bus, 360, 960, 0.1, 'triangle', 0.04, 0, 2100);
    if (hasShockwave) {
      this.playToneRaw(bus, 185, 42, 0.22, 'sine', 0.08, 0.01);
      this.playToneRaw(bus, 740, 180, 0.18, 'sawtooth', 0.036, 0.02, 1550, 2.1);
      this.playNoiseRaw(bus, 0.18, 0.05, 1080, 0.01, 'lowpass', true, 160);
      this.duckBgm(0.6, 0.008, 0.24);
    }
  }

  public playEnemyHit() {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('enemyHit', 38)) return;
    const v = jitter(0.08);
    this.playToneRaw(bus, 270 * v, 110 * v, 0.036, 'triangle', 0.028, 0);
    this.playNoiseRaw(bus, 0.024, 0.022, 1620 * v, 0, 'bandpass', true, 620, 1.5);
  }

  public playEnemyKill(tier = 1) {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger('enemyKill', 32)) return;
    const t = clamp(tier, 1, 5);
    const v = jitter(0.06);
    const dur = 0.14 + t * 0.045;
    this.playToneRaw(bus, (165 - t * 14) * v, 34, dur * 0.9, 'sine', 0.065 + t * 0.008, 0);
    this.playToneRaw(bus, (220 - t * 16) * v, 52, dur * 0.72, 'sawtooth', 0.034, 0, 740 + t * 90, 1.6);
    this.playNoiseRaw(bus, dur, 0.055 + t * 0.008, 900 + t * 160, 0, 'lowpass', true, 110);
    if (t >= 2) {
      this.playNoiseRaw(bus, dur * 0.45, 0.026, 2700, 0.022, 'bandpass', false, 880, 1.8);
    }
  }

  public playEnemyAbility(kind: 'laser' | 'warp' | 'split' | 'mine' | 'shield' | 'gravity') {
    const bus = this.getBus(false);
    if (!bus || !this.allowTrigger(`ability_${kind}`, 55)) return;
    if (kind === 'laser') {
      this.playToneRaw(bus, 620, 1440, 0.11, 'sawtooth', 0.024, 0, 2000, 2.6, 0.01);
      this.playFmVoice(bus, 920, 1.5, 0.65, 0.09, 0.018, 0, 'sine', bus.sfxInput, undefined, 1680);
    } else if (kind === 'warp') {
      this.playToneRaw(bus, 380, 1180, 0.12, 'sine', 0.034, 0, 0, 1, 0.006, bus.sfxInput, undefined, -12);
      this.playToneRaw(bus, 380, 1180, 0.12, 'triangle', 0.022, 0.01, 2100, 1.4, 0.008, bus.sfxInput, undefined, 12);
    } else if (kind === 'split') {
      this.playToneRaw(bus, 340, 680, 0.055, 'triangle', 0.03, 0);
      this.playToneRaw(bus, 460, 880, 0.06, 'triangle', 0.026, 0.032);
      this.playNoiseRaw(bus, 0.04, 0.02, 1750, 0, 'bandpass', true, undefined, 1.6);
    } else if (kind === 'mine') {
      this.playToneRaw(bus, 210, 82, 0.11, 'triangle', 0.04, 0);
      this.playFmVoice(bus, 460, 2.4, 0.85, 0.09, 0.022, 0);
      this.playNoiseRaw(bus, 0.08, 0.03, 620, 0, 'lowpass', true, 160);
    } else if (kind === 'shield') {
      this.playFmVoice(bus, 780 * jitter(0.04), 2.1, 0.8, 0.09, 0.032, 0);
    } else {
      this.playToneRaw(bus, 155, 62, 0.2, 'sine', 0.052, 0);
      this.playToneRaw(bus, 155 * 1.5, 68, 0.18, 'triangle', 0.024, 0.01, 460);
    }
  }

  public playPickup(kind: 'credit' | 'repair' | 'overdrive') {
    const bus = this.getBus(false);
    if (!bus) return;
    if (kind === 'repair') {
      this.playFmVoice(bus, m2f(64), 2, 0.45, 0.18, 0.04, 0, 'triangle');
      this.playFmVoice(bus, m2f(71), 2, 0.45, 0.2, 0.042, 0.05, 'triangle');
      this.playFmVoice(bus, m2f(76), 2, 0.35, 0.28, 0.046, 0.1, 'sine');
    } else if (kind === 'overdrive') {
      [62, 66, 69, 74, 81].forEach((m, idx) => {
        this.playFmVoice(bus, m2f(m), 1.5, 0.9, 0.14 + idx * 0.03, 0.038, idx * 0.04, 'triangle');
      });
      this.playNoiseRaw(bus, 0.22, 0.024, 900, 0, 'bandpass', true, 3400, 1.4);
    } else {
      if (!this.allowTrigger('credit', 45)) return;
      const v = jitter(0.03);
      this.playFmVoice(bus, m2f(83) * v, 2.0, 0.8, 0.09, 0.03, 0);
      this.playFmVoice(bus, m2f(88) * v, 2.0, 0.55, 0.13, 0.026, 0.038);
    }
  }

  public playPlayerHit() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playToneRaw(bus, 165, 38, 0.24, 'sine', 0.115, 0);
    this.playToneRaw(bus, 260, 54, 0.18, 'sawtooth', 0.064, 0, 900, 2.0);
    this.playNoiseRaw(bus, 0.24, 0.082, 1180, 0, 'lowpass', true, 120);
    this.playNoiseRaw(bus, 0.06, 0.046, 2900, 0, 'bandpass', false, 900, 1.2);
    this.duckBgm(0.32, 0.008, 0.36);
  }

  public playPlayerDeath() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playToneRaw(bus, 190, 26, 0.68, 'sine', 0.135, 0);
    this.playToneRaw(bus, 310, 32, 0.56, 'sawtooth', 0.068, 0, 920, 1.9);
    this.playNoiseRaw(bus, 0.65, 0.1, 1020, 0, 'lowpass', true, 90);
    this.playNoiseRaw(bus, 0.38, 0.07, 2100, 0.08, 'bandpass', true, 240, 1.1);
    this.playFmVoice(bus, 440, 1.5, 1.5, 0.58, 0.048, 0.12, 'sawtooth', bus.sfxInput, undefined, 48);
    this.duckBgm(0.18, 0.01, 0.72);
  }

  public playDetermination() {
    const bus = this.getBus(false);
    if (!bus) return;
    [57, 61, 64, 69, 73, 76].forEach((m, idx) => {
      this.playFmVoice(bus, m2f(m), 2.0, 0.75, 0.44, 0.04, idx * 0.055, 'triangle');
      this.playToneRaw(bus, m2f(m), m2f(m), 0.38, 'sine', 0.022, idx * 0.055, 0, 1, 0.015, bus.sfxInput, undefined, 7);
    });
    this.duckBgm(0.55, 0.012, 0.38);
  }

  public playWaveStart() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playFmVoice(bus, m2f(62), 2, 0.48, 0.16, 0.032, 0, 'triangle');
    this.playFmVoice(bus, m2f(69), 2, 0.48, 0.28, 0.038, 0.08, 'triangle');
    this.playToneRaw(bus, m2f(50), m2f(50), 0.24, 'triangle', 0.026, 0.08, 600);
  }

  public playBossIntro(bossIndex = 1) {
    const bus = this.getBus(false);
    if (!bus) return;
    const rootMidi = 38 + (bossIndex % 5) * 2;
    const root = m2f(rootMidi);
    this.playToneRaw(bus, 440, 220, 0.24, 'sawtooth', 0.046, 0, 1020, 2.4, 0.016);
    this.playToneRaw(bus, 440, 220, 0.24, 'sawtooth', 0.046, 0.28, 1020, 2.4, 0.016);
    this.playToneRaw(bus, root, root * 0.99, 0.78, 'sawtooth', 0.06, 0.54, 440, 1.7, 0.035);
    this.playToneRaw(bus, root * 1.498, root * 1.498, 0.72, 'sawtooth', 0.044, 0.54, 580, 1.5, 0.035, bus.sfxInput, undefined, 8);
    this.playToneRaw(bus, root * 0.5, 28, 0.65, 'sine', 0.1, 0.54, 0, 1, 0.012);
    this.playNoiseRaw(bus, 0.58, 0.06, 820, 0.52, 'lowpass', true, 120);
    this.duckBgm(0.28, 0.016, 0.65);
  }

  public playBossDefeat() {
    const bus = this.getBus(false);
    if (!bus) return;
    this.playToneRaw(bus, 200, 28, 0.68, 'sine', 0.125, 0);
    this.playToneRaw(bus, 260, 36, 0.5, 'sawtooth', 0.062, 0, 900, 1.7);
    this.playNoiseRaw(bus, 0.72, 0.1, 1120, 0, 'lowpass', true, 95);
    this.playNoiseRaw(bus, 0.35, 0.06, 2200, 0.14, 'bandpass', true, 300, 1.2);
    this.duckBgm(0.24, 0.012, 0.75);

    const fanfare = [60, 64, 67, 72, 76];
    fanfare.forEach((m, idx) => {
      const d = 0.42 + idx * 0.095;
      const isLast = idx === fanfare.length - 1;
      this.playFmVoice(bus, m2f(m), 2, 0.75, isLast ? 0.72 : 0.24, isLast ? 0.05 : 0.04, d, 'triangle');
      this.playToneRaw(bus, m2f(m), m2f(m), isLast ? 0.64 : 0.2, 'sawtooth', isLast ? 0.028 : 0.02, d, 1450, 1.0, 0.012, bus.sfxInput, undefined, 7);
    });
  }

  // --- Soft Retro Space BGM Voices ---
  private playSpacePad(bus: AudioBus, midiNotes: number[], atTime: number, dur: number, vol: number, cutoffHz = 760) {
    const atk = Math.min(0.65, dur * 0.28);
    midiNotes.forEach((m, i) => {
      const f = m2f(m);
      const v = (vol * 1.18) / Math.sqrt(midiNotes.length);
      const detune = i % 2 === 0 ? -5 : 5;
      this.playToneRaw(bus, f, f, dur, 'triangle', v, 0, cutoffHz, 0.55, atk, bus.bgmInput, atTime, detune);
    });
  }

  private playSpaceBell(bus: AudioBus, midi: number, atTime: number, dur: number, vol: number, sendEcho = true) {
    const f = m2f(midi);
    const dest = sendEcho ? bus.echoInput : bus.bgmInput;
    this.playFmVoice(bus, f, 2.0, 0.38, dur, vol, 0, 'sine', bus.bgmInput, atTime, undefined, 0.01);
    if (sendEcho) {
      this.playToneRaw(bus, f, f, dur * 0.85, 'sine', vol * 0.48, 0, 0, 1, 0.012, dest, atTime);
    }
  }

  private playSoftPulse(bus: AudioBus, atTime: number, vol = 0.042, startHz = 96) {
    // Muffled distant heartbeat/thruster pulse — never aggressive
    this.playToneRaw(bus, startHz, 38, 0.16, 'sine', vol, 0, 0, 1, 0.008, bus.bgmInput, atTime);
  }

  private playSoftTick(bus: AudioBus, atTime: number, vol = 0.009, open = false) {
    this.playNoiseRaw(bus, open ? 0.12 : 0.03, vol, open ? 3200 : 4200, 0, 'bandpass', true, undefined, 1.4, bus.bgmInput, atTime, 0.003);
  }

  private scheduleBgmStep(bus: AudioBus, mode: BgmMode, step: number, atTime: number, stepSec: number) {
    const bar = Math.floor(step / 16);
    const stepInBar = step % 16;
    const cycle = Math.floor(bar / 8);

    if (mode === 'title') {
      const prog = TITLE_PROG[bar % TITLE_PROG.length];
      if (stepInBar === 0) {
        this.playSpacePad(bus, prog.chord.slice(0, 4), atTime, stepSec * 16.5, 0.06, 620);
        this.playToneRaw(bus, m2f(prog.root), m2f(prog.root), stepSec * 14, 'sine', 0.045, 0, 0, 1, 0.35, bus.bgmInput, atTime);
      }
      if (stepInBar === 6 || stepInBar === 13) {
        const note = prog.chord[(bar + (stepInBar === 6 ? 2 : 4)) % prog.chord.length] + 12;
        this.playSpaceBell(bus, note, atTime, stepSec * 6.5, 0.022, true);
      }
      return;
    }

    if (mode === 'hub') {
      const prog = HUB_PROG[bar % HUB_PROG.length];
      if (stepInBar === 0) {
        this.playSpacePad(bus, prog.chord.slice(0, 4), atTime, stepSec * 16.2, 0.056, 720);
        this.playToneRaw(bus, m2f(prog.root), m2f(prog.root), stepSec * 11, 'sine', 0.048, 0, 0, 1, 0.16, bus.bgmInput, atTime);
      } else if (stepInBar === 10) {
        this.playToneRaw(bus, m2f(prog.root), m2f(prog.root), stepSec * 5.2, 'triangle', 0.032, 0, 320, 0.7, 0.08, bus.bgmInput, atTime);
      }
      // Sparse dreamy starlight arpeggio
      const arpSlot = [0, -1, -1, 2, -1, -1, 3, -1, -1, 4, -1, -1, 2, -1, -1, -1][stepInBar];
      if (arpSlot >= 0) {
        const octave = cycle % 2 === 1 && stepInBar >= 8 ? 12 : 0;
        const note = prog.chord[arpSlot % prog.chord.length] + octave;
        this.playSpaceBell(bus, note, atTime, stepSec * 4.8, 0.025, stepInBar === 3 || stepInBar === 9);
      }
      if (stepInBar === 0) this.playSoftPulse(bus, atTime, 0.034, 88);
      if (stepInBar === 8) this.playSoftTick(bus, atTime, 0.0085, true);
      return;
    }

    if (mode === 'boss') {
      const barIdx = bar % 8;
      const prog = BOSS_PROG[barIdx];
      // Vast, slow, eerie deep-space dread (calm tempo, heavy atmosphere)
      if (stepInBar === 0) {
        this.playSpacePad(bus, prog.chord.slice(0, 4), atTime, stepSec * 15.6, 0.052, 680);
      }
      if (stepInBar === 0 || stepInBar === 6 || stepInBar === 12) {
        const bassHz = m2f(prog.root);
        this.playToneRaw(bus, bassHz, bassHz, stepSec * 3.8, 'sine', 0.056, 0, 0, 1, 0.04, bus.bgmInput, atTime);
        this.playToneRaw(bus, bassHz, bassHz, stepSec * 2.8, 'triangle', 0.036, 0, 380, 1.4, 0.03, bus.bgmInput, atTime);
      }
      // Subtle ghostly pulse arp on offbeats
      if (stepInBar % 4 === 2) {
        const n = prog.chord[(Math.floor(stepInBar / 4) + barIdx) % prog.chord.length];
        this.playToneRaw(bus, m2f(n), m2f(n), stepSec * 2.2, 'triangle', 0.015, 0, 920, 0.9, 0.02, bus.bgmInput, atTime);
      }
      const mel = BOSS_MELODY[barIdx][stepInBar];
      if (mel > 0) {
        this.playSpaceBell(bus, mel, atTime, stepSec * 5.2, 0.026, true);
      }
      if (stepInBar === 0 || stepInBar === 8) this.playSoftPulse(bus, atTime, 0.052, 102);
      if (stepInBar === 4 || stepInBar === 12) this.playSoftTick(bus, atTime, 0.012, true);
      else if (stepInBar % 4 === 2) this.playSoftTick(bus, atTime, 0.007, false);
      return;
    }

    // --- Arena Mode: Serene Floating Retro-Space Cruise ---
    const barIdx = bar % 8;
    const prog = ARENA_PROG[barIdx];
    if (stepInBar === 0) {
      this.playSpacePad(bus, prog.chord.slice(0, 4), atTime, stepSec * 15.8, 0.048, 760);
    }
    // Gentle rolling 8th-note retro space bass (soft triangle + sine)
    if (stepInBar % 2 === 0) {
      const oct = stepInBar % 4 === 2 ? 12 : 0;
      const f = m2f(prog.root + oct);
      this.playToneRaw(bus, f, f, stepSec * 1.65, 'triangle', stepInBar % 4 === 0 ? 0.042 : 0.026, 0, 520, 1.0, 0.018, bus.bgmInput, atTime);
      if (stepInBar % 4 === 0) {
        this.playToneRaw(bus, f, f, stepSec * 1.8, 'sine', 0.036, 0, 0, 1, 0.02, bus.bgmInput, atTime);
      }
    }
    // Twinkling quiet starlight arp on select offbeats
    if (stepInBar === 3 || stepInBar === 7 || stepInBar === 11 || stepInBar === 15) {
      const n = prog.chord[((stepInBar + barIdx) >> 1) % prog.chord.length] + 12;
      this.playToneRaw(bus, m2f(n), m2f(n), stepSec * 2.2, 'sine', 0.013, 0, 0, 1, 0.015, bus.echoInput, atTime);
    }
    // Nostalgic floating melody with spacious echo
    const mel = ARENA_MELODY[barIdx][stepInBar];
    if (mel > 0 && (cycle % 2 === 0 || barIdx >= 2)) {
      this.playSpaceBell(bus, mel, atTime, stepSec * 5.0, 0.026, true);
    }
    if (stepInBar === 0 || stepInBar === 8) this.playSoftPulse(bus, atTime, 0.038, 92);
    if (stepInBar === 4 || stepInBar === 12) this.playSoftTick(bus, atTime, 0.0095, true);
    else if (stepInBar % 4 === 2) this.playSoftTick(bus, atTime, 0.006, false);
  }

  public startBgm(mode: BgmMode) {
    this.desiredBgmMode = mode;
    if (!this.musicEnabled || typeof window === 'undefined') return;
    if (this.bgmMode === mode && this.bgmTimer !== null) return;
    this.stopBgm(false);
    this.bgmMode = mode;
    this.bgmStep = 0;

    const bus = this.getBus(true);
    if (!bus) {
      this.bgmMode = null;
      return;
    }

    const t = bus.ctx.currentTime;
    const targetGain = BGM_LEVEL[mode];
    bus.bgmGain.gain.cancelScheduledValues(t);
    bus.bgmGain.gain.setValueAtTime(Math.max(0.01, bus.bgmGain.gain.value), t);
    bus.bgmGain.gain.linearRampToValueAtTime(targetGain, t + 0.55);

    const bpm = mode === 'boss' ? 108 : mode === 'arena' ? 96 : mode === 'hub' ? 76 : 72;
    const stepSec = 60 / bpm / 4;
    const swingAmount = mode === 'hub' ? 0.12 : mode === 'arena' ? 0.06 : 0.02;
    this.bgmNextNoteTime = bus.ctx.currentTime + 0.06;

    const lookaheadSec = 0.18;
    const tickMs = 48;

    this.bgmTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.bus || this.bus.ctx.state !== 'running' || !this.bgmMode) return;
      const activeBus = this.bus;
      const ctx = activeBus.ctx;
      if (this.bgmNextNoteTime < ctx.currentTime - 0.2) {
        this.bgmNextNoteTime = ctx.currentTime + 0.05;
      }
      while (this.bgmNextNoteTime < ctx.currentTime + lookaheadSec) {
        const step = this.bgmStep++;
        const swingOffset = step % 2 === 1 ? stepSec * swingAmount : 0;
        this.scheduleBgmStep(activeBus, this.bgmMode, step, this.bgmNextNoteTime + swingOffset, stepSec);
        this.bgmNextNoteTime += stepSec;
      }
    }, tickMs);
  }

  public stopBgm(clearDesired = true) {
    if (clearDesired) this.desiredBgmMode = null;
    if (this.bgmTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.bgmTimer);
    }
    this.bgmTimer = null;
    this.bgmMode = null;
    if (this.bus && this.bus.ctx.state === 'running') {
      try {
        const t = this.bus.ctx.currentTime;
        this.bus.bgmGain.gain.cancelScheduledValues(t);
        this.bus.bgmGain.gain.setTargetAtTime(0.0001, t, 0.08);
      } catch {
        // ignore stop edge cases
      }
    }
  }
}

export const soundEngine = new RetroSoundEngine();

import { MusicTrackId } from '../settings/settingsTypes';

// Pentatonic / jazzy chord progressions per track (frequencies in Hz)
const LOFI_CHORDS = [
  [261.63, 329.63, 392.0, 493.88], // Cmaj7
  [220.0, 261.63, 329.63, 392.0],  // Am7
  [174.61, 220.0, 261.63, 329.63], // Fmaj7
  [196.0, 246.94, 293.66, 349.23], // G7
];
const LOFI_BASS = [130.81, 110.0, 87.31, 98.0];
const LOFI_MELODY = [523.25, 587.33, 659.25, 783.99, 880.0, 659.25, 587.33, 523.25];

const SYNTH_CHORDS = [
  [220.0, 261.63, 329.63], // Am
  [174.61, 220.0, 261.63], // F
  [261.63, 329.63, 392.0], // C
  [196.0, 246.94, 293.66], // G
];
const SYNTH_BASS = [110.0, 87.31, 130.81, 98.0];
const SYNTH_ARP = [440.0, 523.25, 659.25, 523.25, 783.99, 659.25, 523.25, 440.0];

const AMBIENT_CHORDS = [
  [196.0, 246.94, 293.66, 369.99], // Gmaj7
  [164.81, 196.0, 246.94, 293.66], // Em7
  [130.81, 164.81, 196.0, 246.94], // Cmaj7
  [146.83, 185.0, 220.0, 293.66],  // D6
];
const AMBIENT_CHIMES = [587.33, 739.99, 880.0, 987.77, 783.99, 659.25];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private musicMasterGain: GainNode | null = null;
  private musicFilter: BiquadFilterNode | null = null;
  private enabled = true;
  private musicEnabled = true;
  private musicTrack: MusicTrackId = 'lofi';
  private musicVolume = 0.5;
  private initialized = false;
  private musicTimer: number | null = null;
  private stepIndex = 0;

  public setEnabled(value: boolean) {
    this.enabled = value;
    if (!this.ctx || !this.engineGain) return;
    if (!value) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
    this.syncMusicGain();
  }

  public setMusicConfig(enabled: boolean, track: MusicTrackId, volume: number) {
    const trackChanged = this.musicTrack !== track;
    this.musicEnabled = enabled;
    this.musicTrack = track;
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (trackChanged) {
      this.stepIndex = 0;
    }
    this.syncMusicGain();
  }

  private syncMusicGain() {
    if (!this.ctx || !this.musicMasterGain) return;
    const active = this.enabled && this.musicEnabled;
    const target = active ? this.musicVolume * 0.28 : 0;
    this.musicMasterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
  }

  public init() {
    if (this.initialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      this.startMusicLoop();
      return;
    }
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      this.ctx = new AudioCtx();

      // Engine / Hover synth
      this.engineOsc = this.ctx.createOscillator();
      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineGain = this.ctx.createGain();

      this.engineOsc.type = 'sawtooth';
      this.engineOsc.frequency.value = 48;

      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 180;
      this.engineFilter.Q.value = 2.0;

      this.engineGain.gain.value = 0;

      this.engineOsc.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);
      this.engineOsc.start();

      // Music bus
      this.musicFilter = this.ctx.createBiquadFilter();
      this.musicFilter.type = 'lowpass';
      this.musicFilter.frequency.value = 2200;
      this.musicFilter.Q.value = 0.7;

      this.musicMasterGain = this.ctx.createGain();
      this.musicMasterGain.gain.value = 0;

      this.musicFilter.connect(this.musicMasterGain);
      this.musicMasterGain.connect(this.ctx.destination);

      this.initialized = true;
      this.syncMusicGain();
      this.startMusicLoop();
    } catch {
      this.initialized = false;
    }
  }

  private startMusicLoop() {
    if (typeof window === 'undefined' || this.musicTimer !== null) return;
    this.musicTimer = window.setInterval(() => {
      this.scheduleMusicStep();
    }, 360);
  }

  private scheduleMusicStep() {
    if (!this.ctx || !this.musicFilter || !this.enabled || !this.musicEnabled) return;
    if (this.ctx.state !== 'running') return;

    const now = this.ctx.currentTime + 0.04;
    const step = this.stepIndex++;

    if (this.musicTrack === 'lofi') {
      const bar = Math.floor(step / 8) % LOFI_CHORDS.length;
      const beatInBar = step % 8;

      // Warm electric chord on beat 0
      if (beatInBar === 0) {
        for (const freq of LOFI_CHORDS[bar]) {
          this.triggerMusicVoice(freq, now, 2.75, 'triangle', 0.14, 0.12);
        }
        this.triggerMusicVoice(LOFI_BASS[bar], now, 2.4, 'sine', 0.24, 0.06);
      } else if (beatInBar === 4) {
        this.triggerMusicVoice(LOFI_BASS[bar] * 1.5, now, 1.1, 'sine', 0.16, 0.05);
      }

      // Soft melodic bell note
      if (beatInBar === 1 || beatInBar === 3 || beatInBar === 6) {
        const note = LOFI_MELODY[(bar * 3 + beatInBar) % LOFI_MELODY.length];
        this.triggerMusicVoice(note, now, 0.65, 'sine', 0.09, 0.03);
      }

      // Gentle soft kick / brush hat
      if (beatInBar === 0 || beatInBar === 4) {
        this.triggerSoftKick(now, 0.16);
      }
      if (beatInBar % 2 === 1) {
        this.triggerSoftBrush(now, 0.045);
      }
    } else if (this.musicTrack === 'synthwave') {
      const bar = Math.floor(step / 8) % SYNTH_CHORDS.length;
      const beatInBar = step % 8;

      if (beatInBar === 0) {
        for (const freq of SYNTH_CHORDS[bar]) {
          this.triggerMusicVoice(freq, now, 2.7, 'sawtooth', 0.075, 0.25);
        }
      }

      // Driving warm synth bass pulse every beat
      const bassOct = beatInBar % 2 === 0 ? 1 : 2;
      this.triggerMusicVoice(SYNTH_BASS[bar] * bassOct, now, 0.3, 'triangle', 0.19, 0.015);

      // Arpeggio
      const arpNote = SYNTH_ARP[(step + bar) % SYNTH_ARP.length];
      this.triggerMusicVoice(arpNote, now, 0.28, 'triangle', 0.07, 0.02);

      if (beatInBar === 0 || beatInBar === 4) {
        this.triggerSoftKick(now, 0.22);
      }
      if (beatInBar === 2 || beatInBar === 6) {
        this.triggerSoftBrush(now, 0.06);
      }
    } else {
      // Starlight Ambient — slow, dreamy floating pads & chimes
      const bar = Math.floor(step / 12) % AMBIENT_CHORDS.length;
      const beatInBar = step % 12;

      if (beatInBar === 0) {
        for (const freq of AMBIENT_CHORDS[bar]) {
          this.triggerMusicVoice(freq, now, 4.2, 'sine', 0.14, 0.65);
        }
      }
      if (beatInBar === 2 || beatInBar === 7) {
        const chime = AMBIENT_CHIMES[(bar * 2 + beatInBar) % AMBIENT_CHIMES.length];
        this.triggerMusicVoice(chime, now, 1.6, 'sine', 0.075, 0.08);
      }
    }
  }

  private triggerMusicVoice(
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    attack = 0.04
  ) {
    if (!this.ctx || !this.musicFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(attack, duration * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.musicFilter);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.04);
  }

  private triggerSoftKick(startTime: number, peakGain: number) {
    if (!this.ctx || !this.musicFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, startTime);
    osc.frequency.exponentialRampToValueAtTime(42, startTime + 0.14);

    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.18);

    osc.connect(gain);
    gain.connect(this.musicFilter);
    osc.start(startTime);
    osc.stop(startTime + 0.2);
  }

  private triggerSoftBrush(startTime: number, peakGain: number) {
    if (!this.ctx || !this.musicFilter) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1850, startTime);
    osc.frequency.exponentialRampToValueAtTime(750, startTime + 0.045);

    gain.gain.setValueAtTime(peakGain, startTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + 0.05);

    osc.connect(gain);
    gain.connect(this.musicFilter);
    osc.start(startTime);
    osc.stop(startTime + 0.06);
  }

  public updateEngine(
    speedRatio: number,
    isBoosting: boolean,
    isPaused: boolean,
    isFlyingCar = false
  ) {
    if (!this.ctx || !this.engineOsc || !this.engineGain || !this.engineFilter) return;
    if (!this.enabled || isPaused) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.06);
      return;
    }
    const now = this.ctx.currentTime;
    const clamped = Math.min(1.4, Math.max(0, speedRatio));

    if (isFlyingCar) {
      if (this.engineOsc.type !== 'triangle') {
        this.engineOsc.type = 'triangle';
      }
      const targetFreq = 86 + clamped * 92 + (isBoosting ? 36 : 0);
      const targetFilter = 260 + clamped * 440 + (isBoosting ? 240 : 0);
      const targetVol = 0.016 + clamped * 0.022 + (isBoosting ? 0.012 : 0);
      this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.09);
      this.engineFilter.frequency.setTargetAtTime(targetFilter, now, 0.09);
      this.engineGain.gain.setTargetAtTime(targetVol, now, 0.09);
    } else {
      if (this.engineOsc.type !== 'sawtooth') {
        this.engineOsc.type = 'sawtooth';
      }
      const targetFreq = 44 + clamped * 68 + (isBoosting ? 24 : 0);
      const targetFilter = 160 + clamped * 320 + (isBoosting ? 200 : 0);
      const targetVol = 0.015 + clamped * 0.03 + (isBoosting ? 0.015 : 0);
      this.engineOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);
      this.engineFilter.frequency.setTargetAtTime(targetFilter, now, 0.08);
      this.engineGain.gain.setTargetAtTime(targetVol, now, 0.08);
    }
  }

  public playTone(freq: number, duration = 0.14, type: OscillatorType = 'sine', volume = 0.06) {
    if (!this.enabled) return;
    if (!this.initialized) this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration);
  }

  public playZoneEnter() {
    this.playTone(523.25, 0.12, 'triangle', 0.05);
    setTimeout(() => this.playTone(659.25, 0.16, 'triangle', 0.05), 60);
  }

  public playUiOpen() {
    this.playTone(440, 0.1, 'sine', 0.05);
    setTimeout(() => this.playTone(660, 0.15, 'sine', 0.05), 45);
  }

  public playUiClose() {
    this.playTone(520, 0.08, 'sine', 0.04);
    setTimeout(() => this.playTone(360, 0.11, 'sine', 0.04), 40);
  }

  public playCrystalCollect() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, idx) => {
      setTimeout(() => this.playTone(n, 0.22, 'triangle', 0.06), idx * 55);
    });
  }

  public playCollision(intensity = 0.5) {
    if (!this.enabled || !this.ctx) return;
    const vol = Math.min(0.1, 0.025 + intensity * 0.06);
    this.playTone(95, 0.14, 'triangle', vol);
  }
}

export const soundEngine = new SoundEngine();

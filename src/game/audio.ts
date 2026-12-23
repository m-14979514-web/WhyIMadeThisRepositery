import { CoinTypeId, DialogueSpeaker } from './types';

export class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastStepTime = 0;
  private lastChatterTime = 0;
  private lastSplashTime = 0;
  private noiseBuffer: AudioBuffer | null = null;

  public unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.createNoiseBuffer();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  public setMuted(m: boolean) {
    this.muted = m;
  }

  private createNoiseBuffer() {
    if (!this.ctx) return;
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  private ready(): boolean {
    return !this.muted && this.ctx !== null && this.ctx.state === 'running';
  }

  public playCoin(type: CoinTypeId | 'secret') {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const baseFreqMap: Record<CoinTypeId | 'secret', number[]> = {
      sun_gold: [659.25, 987.77],
      coral_sea: [587.33, 880, 1174.66],
      moss_grove: [523.25, 659.25, 783.99],
      ember_forge: [440, 659.25, 880],
      driftwood: [493.88, 739.99],
      crystal_prism: [783.99, 1046.5, 1318.5],
      gale_feather: [698.46, 1046.5, 1396.9],
      solar_crown: [523.25, 659.25, 783.99, 1046.5, 1318.5],
      secret: [523.25, 659.25, 783.99, 987.77, 1318.5, 1567.98],
    };

    const notes = baseFreqMap[type];
    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type === 'crystal_prism' || type === 'secret' ? 'triangle' : 'sine';
      const t = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(type === 'solar_crown' || type === 'secret' ? 0.14 : 0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + (type === 'secret' ? 0.9 : 0.36));
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + (type === 'secret' ? 0.95 : 0.4));
    });
  }

  public playJump(isDouble = false) {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const startF = isDouble ? 300 : 190;
    const endF = isDouble ? 620 : 410;
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(endF, now + 0.14);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playBounce() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.34);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.36);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playDash() {
    if (!this.ready() || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1200, now);
    filter.frequency.exponentialRampToValueAtTime(360, now + 0.24);
    filter.Q.value = 1.6;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.28);
  }

  public playFootstep(surface: 'sand' | 'grass' | 'stone' | 'water') {
    if (!this.ready() || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    if (now - this.lastStepTime < 0.26) return;
    this.lastStepTime = now;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    if (surface === 'sand') {
      filter.type = 'bandpass';
      filter.frequency.value = 1800 + Math.random() * 400;
      filter.Q.value = 0.8;
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
    } else if (surface === 'water') {
      filter.type = 'lowpass';
      filter.frequency.value = 900 + Math.random() * 300;
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    } else if (surface === 'stone') {
      filter.type = 'highpass';
      filter.frequency.value = 1300;
      gain.gain.setValueAtTime(0.04, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    } else {
      filter.type = 'bandpass';
      filter.frequency.value = 900 + Math.random() * 250;
      filter.Q.value = 1.0;
      gain.gain.setValueAtTime(0.025, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now, Math.random() * 0.5, 0.18);
  }

  public playSplash(strength = 0.6) {
    if (!this.ready() || !this.ctx || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    if (now - this.lastSplashTime < 0.18) return;
    this.lastSplashTime = now;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(700, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.35);
    filter.Q.value = 0.9;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(Math.min(0.16, 0.09 * strength), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    src.start(now, Math.random() * 0.3, 0.4);
  }

  public playCompassPulse() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1040, now + 0.42);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  public playBuy() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [587.33, 880, 1174.66].forEach((f, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.05;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  }

  public playCoinShiver(intensity: number) {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    if (now - this.lastChatterTime < Math.max(0.075, 0.16 - intensity * 0.07)) return;
    this.lastChatterTime = now;

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const base = 1150 + Math.random() * 550;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 0.85, now + 0.04);
    g.gain.setValueAtTime(0.03 + intensity * 0.035, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playTypeBlip(speaker: DialogueSpeaker, panic = 0) {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    if (speaker === 'coin') {
      osc.type = 'triangle';
      const base = 540 + panic * 240 + (Math.random() - 0.5) * 180;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.022 + panic * 0.012, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    } else if (speaker === 'guard') {
      osc.type = 'square';
      const base = 310 + panic * 150 + (Math.random() - 0.5) * 110;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.016 + panic * 0.008, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    } else if (speaker === 'diamond') {
      osc.type = 'sine';
      const base = 980 + panic * 420 + (Math.random() - 0.5) * 260;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.02 + panic * 0.01, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.034);
    } else if (speaker === 'light') {
      osc.type = 'sine';
      const base = 760 + (Math.random() - 0.5) * 320;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.18, now + 0.04);
      g.gain.setValueAtTime(0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    } else if (speaker === 'nice_sun') {
      osc.type = 'sine';
      const base = 620 + (Math.random() - 0.5) * 140;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.1, now + 0.045);
      g.gain.setValueAtTime(0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    } else if (speaker === 'satellite_king') {
      osc.type = 'triangle';
      const base = 420 + (Math.random() - 0.5) * 120;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
    } else if (speaker === 'mars_monster') {
      osc.type = 'sawtooth';
      const base = 160 + panic * 180 + (Math.random() - 0.5) * 80;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.014 + panic * 0.008, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    } else if (speaker === 'dust_child') {
      osc.type = 'sine';
      const base = 690 + (Math.random() - 0.5) * 180;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.12, now + 0.038);
      g.gain.setValueAtTime(0.024, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.046);
    } else if (speaker === 'ganymede_core') {
      osc.type = 'triangle';
      const base = 560 + (Math.random() - 0.5) * 140;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.022, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    } else if (speaker === 'gold_circle') {
      osc.type = 'sine';
      const base = 660 + (Math.random() - 0.5) * 120;
      osc.frequency.setValueAtTime(base, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.15, now + 0.048);
      g.gain.setValueAtTime(0.026, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    } else {
      osc.type = 'sine';
      const base = 240 + (Math.random() - 0.5) * 35;
      osc.frequency.setValueAtTime(base, now);
      g.gain.setValueAtTime(0.022, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);
    }
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playBlaster() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playKeyUnlock() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public playHit() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.14);
    g.gain.setValueAtTime(0.11, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(g);
    g.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playVillainDefeat() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    [330, 440, 587.33, 880].forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.06;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  public playMoonAwaken(isMoon: boolean) {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    const notes = isMoon ? [293.66, 369.99, 440, 587.33, 880] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.08;
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.06, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 1.45);
    });
  }

  public playAscentStart() {
    if (!this.ready() || !this.ctx) return;
    const now = this.ctx.currentTime;
    // Rising wind whoosh + luminous ascending chord over several seconds
    const chord = [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.15;
      osc.frequency.setValueAtTime(f * 0.8, t);
      osc.frequency.exponentialRampToValueAtTime(f * 2.0, t + 4.5);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 1.0);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 6.5);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + 6.8);
    });

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(2200, now + 6.5);
      filter.frequency.exponentialRampToValueAtTime(500, now + 9.5);
      filter.Q.value = 1.1;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.09, now + 1.2);
      g.gain.linearRampToValueAtTime(0.08, now + 8.5);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 9.8);
      src.connect(filter);
      filter.connect(g);
      g.connect(this.ctx.destination);
      src.start(now);
      src.stop(now + 9.9);
    }
  }
}

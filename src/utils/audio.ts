// Web Audio API procedural sound synthesizer for physical toggle, glitch effects, and creepy ambient soundtrack
class SoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private isAmbientPlaying: boolean = false;
  private ambientGain: GainNode | null = null;
  private ambientOscillators: (OscillatorNode | PeriodicWave)[] = [];
  private ambientTimer: any = null;

  private getContext(): AudioContext | null {
    if (this.isMuted) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted && this.isAmbientPlaying) {
      this.stopCreepyAmbient();
    }
    return this.isMuted;
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public isAmbientActive(): boolean {
    return this.isAmbientPlaying;
  }

  // Toggle or start creepy slow ambient drone soundtrack
  public toggleCreepyAmbient(): boolean {
    if (this.isAmbientPlaying) {
      this.stopCreepyAmbient();
      return false;
    } else {
      this.startCreepyAmbient();
      return true;
    }
  }

  public startCreepyAmbient() {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      this.stopCreepyAmbient(); // Clean up if any
      this.isAmbientPlaying = true;

      // Master ambient gain
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0.001, ctx.currentTime);
      masterGain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 3);
      masterGain.connect(ctx.destination);
      this.ambientGain = masterGain;

      // Low ominous detuned drone 1 (D1 ~ 36.7 Hz)
      const drone1 = ctx.createOscillator();
      drone1.type = 'sawtooth';
      drone1.frequency.setValueAtTime(36.7, ctx.currentTime);
      
      const filter1 = ctx.createBiquadFilter();
      filter1.type = 'lowpass';
      filter1.frequency.setValueAtTime(110, ctx.currentTime);

      const drone1Gain = ctx.createGain();
      drone1Gain.gain.setValueAtTime(0.35, ctx.currentTime);

      drone1.connect(filter1);
      filter1.connect(drone1Gain);
      drone1Gain.connect(masterGain);
      drone1.start();

      // Detuned drone 2 (D1 + 1.5 Hz beat frequency for eerie pulsing)
      const drone2 = ctx.createOscillator();
      drone2.type = 'triangle';
      drone2.frequency.setValueAtTime(38.2, ctx.currentTime);

      const filter2 = ctx.createBiquadFilter();
      filter2.type = 'lowpass';
      filter2.frequency.setValueAtTime(140, ctx.currentTime);

      const drone2Gain = ctx.createGain();
      drone2Gain.gain.setValueAtTime(0.4, ctx.currentTime);

      drone2.connect(filter2);
      filter2.connect(drone2Gain);
      drone2Gain.connect(masterGain);
      drone2.start();

      // Atmospheric slow high dissonant shimmer (Tritone G#3 ~ 207.65 Hz)
      const shimmer = ctx.createOscillator();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(207.65, ctx.currentTime);

      const shimmerFilter = ctx.createBiquadFilter();
      shimmerFilter.type = 'bandpass';
      shimmerFilter.frequency.setValueAtTime(450, ctx.currentTime);
      shimmerFilter.Q.setValueAtTime(5.0, ctx.currentTime);

      const shimmerGain = ctx.createGain();
      shimmerGain.gain.setValueAtTime(0.04, ctx.currentTime);

      shimmer.connect(shimmerFilter);
      shimmerFilter.connect(shimmerGain);
      shimmerGain.connect(masterGain);
      shimmer.start();

      // Recurring slow spooky minor chimes (random intervals)
      const playSpookyChime = () => {
        if (!this.isAmbientPlaying || !this.ctx) return;
        try {
          const now = this.ctx.currentTime;
          const chime = this.ctx.createOscillator();
          const chimeGain = this.ctx.createGain();
          const chimeFilter = this.ctx.createBiquadFilter();

          // Dissonant gothic scale frequencies (D, Eb, F, G#, A, Bb, C#)
          const freqs = [293.66, 311.13, 349.23, 415.3, 440.0, 466.16, 554.37, 622.25];
          const chosenFreq = freqs[Math.floor(Math.random() * freqs.length)];

          chime.type = 'sine';
          chime.frequency.setValueAtTime(chosenFreq, now);
          chime.frequency.exponentialRampToValueAtTime(chosenFreq * 0.98, now + 4);

          chimeFilter.type = 'lowpass';
          chimeFilter.frequency.setValueAtTime(1200, now);

          chimeGain.gain.setValueAtTime(0.001, now);
          chimeGain.gain.exponentialRampToValueAtTime(0.08, now + 0.8);
          chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 5.5);

          chime.connect(chimeFilter);
          chimeFilter.connect(chimeGain);
          chimeGain.connect(masterGain);

          chime.start(now);
          chime.stop(now + 6);
        } catch (e) {}

        const nextDelay = 3500 + Math.random() * 5000;
        this.ambientTimer = setTimeout(playSpookyChime, nextDelay);
      };

      this.ambientTimer = setTimeout(playSpookyChime, 2000);
    } catch (e) {
      console.warn('Failed to initialize creepy ambient soundtrack', e);
    }
  }

  public stopCreepyAmbient() {
    this.isAmbientPlaying = false;
    if (this.ambientTimer) {
      clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
    if (this.ambientGain && this.ctx) {
      try {
        this.ambientGain.gain.linearRampToValueAtTime(0.001, this.ctx.currentTime + 1);
        setTimeout(() => {
          this.ambientGain?.disconnect();
          this.ambientGain = null;
        }, 1100);
      } catch (e) {}
    }
  }

  // Quick soft click for UI interactions
  public playClick() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.04);

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch (e) {}
  }

  // Smooth, precise mechanical click for Dr. Jekyll
  public playJekyllSwitch() {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      // High click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.08);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.09);

      // Low mechanical thud
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(160, now + 0.01);
      thud.frequency.exponentialRampToValueAtTime(40, now + 0.12);

      thudGain.gain.setValueAtTime(0.2, now + 0.01);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      thud.connect(thudGain);
      thudGain.connect(ctx.destination);

      thud.start(now + 0.01);
      thud.stop(now + 0.13);
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Heavy, distorted glitch clatter for Mr. Hyde
  public playHydeSwitch() {
    const ctx = this.getContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;

      // Heavy metallic snap
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(50, now + 0.18);

      gain.gain.setValueAtTime(0.4, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.19);

      // White noise static burst
      const bufferSize = ctx.sampleRate * 0.12;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1400, now);
      filter.Q.setValueAtTime(3.0, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.35, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

      whiteNoise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      whiteNoise.start(now);
    } catch (e) {
      console.warn('Audio play error', e);
    }
  }

  // Soft send sound
  public playSend() {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } catch (e) {}
  }
}

export const sound = new SoundEngine();

// Calm Naruto-inspired Japanese Pentatonic Main Menu Music Engine (Web Audio API)
// Plays a serene shakuhachi/bamboo flute melody over gentle koto plucks & warm ambient pad.

class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private stepIdx = 0;
  public musicEnabled = true;
  private musicActive = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playKotoNote(freq: number, dur = 1.4, vol = 0.045) {
    const ctx = this.ctx;
    if (!ctx || !this.musicEnabled) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2200, now);
    filter.frequency.exponentialRampToValueAtTime(480, now + dur);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  private playFluteNote(freq: number, dur = 1.6, vol = 0.04) {
    const ctx = this.ctx;
    if (!ctx || !this.musicEnabled) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 0.985, now);
    osc.frequency.linearRampToValueAtTime(freq, now + 0.14);

    // Gentle bamboo flute vibrato
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(4.8, now);
    lfoGain.gain.setValueAtTime(3.2, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1450, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.22);
    gain.gain.setValueAtTime(vol * 0.88, now + dur * 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.05);
    lfo.stop(now + dur + 0.05);
  }

  private playWarmPad(freq: number, dur = 2.8, vol = 0.022) {
    const ctx = this.ctx;
    if (!ctx || !this.musicEnabled) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.6);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + dur + 0.05);
  }

  public startMenuMusic() {
    if (!this.musicEnabled || this.musicActive) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    this.musicActive = true;

    // Calm Japanese D-minor pentatonic (D4, F4, G4, A4, C5, D5, F5) peaceful Konoha twilight motif
    const kotoPattern = [
      146.83, 220.0, 261.63, 293.66, // Dm7 arpeggio
      174.61, 220.0, 293.66, 349.23, // F6
      130.81, 196.0, 261.63, 293.66, // Csus2
      110.0, 164.81, 220.0, 261.63,  // Am7
    ];

    const fluteMelody: (number | null)[] = [
      587.33, null, 523.25, 440.0,
      392.0, null, 440.0, null,
      523.25, null, 587.33, 698.46,
      587.33, null, 440.0, null,
    ];

    const pads = [73.42, 87.31, 65.41, 55.0];

    const tick = () => {
      if (!this.musicEnabled || !this.musicActive) return;
      const idx = this.stepIdx % kotoPattern.length;
      this.playKotoNote(kotoPattern[idx], 1.3, 0.038);

      const flute = fluteMelody[idx];
      if (flute) {
        this.playFluteNote(flute, 1.55, 0.034);
      }

      if (idx % 4 === 0) {
        this.playWarmPad(pads[Math.floor(idx / 4) % pads.length], 2.7, 0.024);
      }

      this.stepIdx += 1;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 620);
  }

  public stopMenuMusic() {
    this.musicActive = false;
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public toggleMenuMusic(): boolean {
    this.musicEnabled = !this.musicEnabled;
    if (!this.musicEnabled) {
      this.stopMenuMusic();
    } else {
      this.startMenuMusic();
    }
    return this.musicEnabled;
  }

  // Keep UI & battle SFX ultra-subtle / silent as previously configured
  tap() {}
  slash() {}
  hit() {}
  heal() {}
  ultimate() {}
  victory() {}
  defeat() {}
  coin() {}
}

export const sfx = new SoundEngine();

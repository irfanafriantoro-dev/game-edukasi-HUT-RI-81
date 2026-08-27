// Indonesian Independence Day Patriotic Web Audio Synthesizer
class IndependenceSoundManager {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private bgmPlaying: boolean = false;
  private bgmTimer: number | null = null;
  private volume: number = 0.35;

  constructor() {
    // Lazy initialized on user interaction
  }

  private initCtx() {
    if (!this.ctx) {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  public toggleMute(): boolean {
    this.isMuted = !this.isMuted;
    if (this.isMuted && this.bgmPlaying) {
      this.stopBGM();
      this.bgmPlaying = true; // remember desire to play when unmuted
    } else if (!this.isMuted && this.bgmPlaying) {
      this.playHariMerdekaBGM();
    }
    return this.isMuted;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.isMuted) {
      this.stopBGM();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public vibrate(ms: number | number[] = 25) {
    if (typeof window !== "undefined" && "navigator" in window && "vibrate" in navigator) {
      try {
        navigator.vibrate(ms);
      } catch {
        // ignore
      }
    }
  }

  // Click & tap
  public playClick() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(640, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.04);

      gain.gain.setValueAtTime(this.volume * 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // Audio fallback
    }
  }

  // Jump sound for Balap Karung
  public playJump() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.12);

      gain.gain.setValueAtTime(this.volume * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
      this.vibrate(15);
    } catch {
      // Audio fallback
    }
  }

  // Correct answer chime (Victory chord)
  public playCorrect() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 - E5 - G5 - C6
      notes.forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.05);

        gain.gain.setValueAtTime(this.volume * 0.3, now + idx * 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.05 + 0.25);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + idx * 0.05);
        osc.stop(now + idx * 0.05 + 0.25);
      });
      this.vibrate([15, 30, 20]);
    } catch {
      // Audio fallback
    }
  }

  // Wrong answer buzz
  public playWrong() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.setValueAtTime(140, now + 0.08);

      gain.gain.setValueAtTime(this.volume * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.2);
      this.vibrate(60);
    } catch {
      // Audio fallback
    }
  }

  // Catch Merah Putih Flag / Star bonus
  public playCatch() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.08); // A5

      gain.gain.setValueAtTime(this.volume * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.12);
      this.vibrate(10);
    } catch {
      // Audio fallback
    }
  }

  // Climb sound for Panjat Pinang
  public playClimb() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(300 + Math.random() * 80, now);
      osc.frequency.exponentialRampToValueAtTime(450, now + 0.06);

      gain.gain.setValueAtTime(this.volume * 0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.07);
    } catch {
      // Audio fallback
    }
  }

  // Slip sound for Panjat Pinang
  public playSlip() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.18);

      gain.gain.setValueAtTime(this.volume * 0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.18);
      this.vibrate(40);
    } catch {
      // Audio fallback
    }
  }

  // Grand Independence Fanfare (Lagu 17 Agustus Theme)
  public playGrandFanfare() {
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    try {
      const now = this.ctx.currentTime;
      // "Tujuh belas Agustus tahun empat lima... Itulah hari kemerdekaan kita" motif
      const notes = [
        { f: 523.25, t: 0, d: 0.18 }, // Do
        { f: 523.25, t: 0.2, d: 0.18 }, // Do
        { f: 659.25, t: 0.4, d: 0.25 }, // Mi
        { f: 783.99, t: 0.7, d: 0.3 }, // Sol
        { f: 1046.5, t: 1.05, d: 0.5 }, // High Do
      ];

      notes.forEach(({ f, t, d }) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + t);

        gain.gain.setValueAtTime(this.volume * 0.35, now + t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + t);
        osc.stop(now + t + d);
      });
      this.vibrate([40, 60, 80, 150]);
    } catch {
      // Audio fallback
    }
  }

  // Background Music Loop: "Hari Merdeka" Patriotic Synthesizer
  public playHariMerdekaBGM() {
    this.bgmPlaying = true;
    if (this.isMuted) return;
    this.initCtx();
    if (!this.ctx) return;

    this.stopBGM();

    const melody = [
      // Tujuh belas Agustus tahun empat lima
      { f: 523.25, d: 0.2 },
      { f: 523.25, d: 0.2 },
      { f: 587.33, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 523.25, d: 0.3 },
      { f: 659.25, d: 0.3 },
      { f: 783.99, d: 0.4 },
      // Itulah hari kemerdekaan kita
      { f: 783.99, d: 0.2 },
      { f: 880.0, d: 0.2 },
      { f: 783.99, d: 0.2 },
      { f: 659.25, d: 0.3 },
      { f: 587.33, d: 0.3 },
      { f: 523.25, d: 0.5 },
      // Hari merdeka nusa dan bangsa
      { f: 659.25, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 587.33, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 783.99, d: 0.4 },
      // Hari lahirnya bangsa Indonesia
      { f: 587.33, d: 0.2 },
      { f: 587.33, d: 0.2 },
      { f: 587.33, d: 0.2 },
      { f: 587.33, d: 0.2 },
      { f: 659.25, d: 0.2 },
      { f: 587.33, d: 0.2 },
      { f: 523.25, d: 0.5 },
    ];

    let totalDuration = 0;
    melody.forEach((m) => (totalDuration += m.d + 0.08));

    const playSequence = () => {
      if (this.isMuted || !this.bgmPlaying || !this.ctx) return;
      let timeOffset = this.ctx.currentTime + 0.05;

      melody.forEach((note) => {
        if (!this.ctx || this.isMuted) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(note.f, timeOffset);

        gain.gain.setValueAtTime(this.volume * 0.1, timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.001, timeOffset + note.d);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(timeOffset);
        osc.stop(timeOffset + note.d);

        timeOffset += note.d + 0.08;
      });

      this.bgmTimer = window.setTimeout(playSequence, totalDuration * 1000 + 400);
    };

    playSequence();
  }

  public toggleBGM(): boolean {
    if (this.bgmPlaying && this.bgmTimer) {
      this.stopBGM();
      this.bgmPlaying = false;
    } else {
      this.playHariMerdekaBGM();
    }
    return this.bgmPlaying;
  }

  public isBGMActive(): boolean {
    return this.bgmPlaying;
  }

  public stopBGM() {
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
    this.bgmPlaying = false;
  }
}

export const sound = new IndependenceSoundManager();

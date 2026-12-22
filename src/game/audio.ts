const GAMEPLAY_BGM_SRC =
  '/assets/aistudio/1797502938653_113768919064799142_1314836871382654733_d3a5da09.mp3';
const ENDING_BGM_SRC =
  '/assets/aistudio/1797502919500_113768919064799142_1314836871382654733_36300ef0.mp3';

export class HorrorAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private muffleFilter: BiquadFilterNode | null = null;
  private droneGain: GainNode | null = null;
  private humGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private muted = false;
  private muffled = false;
  private sfxVolume = 0.85;
  private musicVolume = 0.75;
  private lastFootstepAt = 0;
  private lastWifeStepAt = 0;
  private lastHeartbeatAt = 0;
  private lastDragAt = 0;
  private humPhase = 0;
  private pianoInterval: number | null = null;
  private musicBoxInterval: number | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private bgmShouldPlay = false;
  private endingBgmAudio: HTMLAudioElement | null = null;
  private endingBgmShouldPlay = false;

  public init(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.muted ? 0 : 0.78;
    this.muffleFilter = this.ctx.createBiquadFilter();
    this.muffleFilter.type = 'lowpass';
    this.muffleFilter.frequency.value = 20000;
    this.muffleFilter.Q.value = 0.7;
    this.masterGain.connect(this.muffleFilter);
    this.muffleFilter.connect(this.ctx.destination);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.sfxVolume;
    this.sfxGain.connect(this.masterGain);

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.musicVolume;
    this.musicGain.connect(this.masterGain);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = 0.04;
    this.droneGain.connect(this.musicGain);

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.value = 46;
    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 69.3;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(this.droneGain);
    osc1.start();
    osc2.start();

    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = 0;
    this.humGain.connect(this.musicGain);

    this.humOsc = this.ctx.createOscillator();
    this.humOsc.type = 'sine';
    this.humOsc.frequency.value = 293.66;
    const humFilter = this.ctx.createBiquadFilter();
    humFilter.type = 'lowpass';
    humFilter.frequency.value = 650;
    this.humOsc.connect(humFilter);
    humFilter.connect(this.humGain);
    this.humOsc.start();
  }

  private ensureBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.bgmAudio) {
      const el = new Audio(GAMEPLAY_BGM_SRC);
      el.loop = true;
      el.preload = 'auto';
      this.bgmAudio = el;
    }
    this.syncBgmVolume();
    return this.bgmAudio;
  }

  private ensureEndingBgmAudio(): HTMLAudioElement | null {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!this.endingBgmAudio) {
      const el = new Audio(ENDING_BGM_SRC);
      el.loop = true;
      el.preload = 'auto';
      this.endingBgmAudio = el;
    }
    this.syncBgmVolume();
    return this.endingBgmAudio;
  }

  private syncBgmVolume(): void {
    const muffleFactor = this.muffled ? 0.55 : 1.0;
    if (this.bgmAudio) {
      this.bgmAudio.muted = this.muted;
      this.bgmAudio.volume = this.muted
        ? 0
        : Math.max(0, Math.min(1, this.musicVolume * 0.68 * muffleFactor));
    }
    if (this.endingBgmAudio) {
      this.endingBgmAudio.muted = this.muted;
      this.endingBgmAudio.volume = this.muted
        ? 0
        : Math.max(0, Math.min(1, this.musicVolume * 0.74));
    }
  }

  public startGameplayBgm(restart = false): void {
    this.stopEndingBgm();
    this.bgmShouldPlay = true;
    const el = this.ensureBgmAudio();
    if (!el) return;
    if (restart) {
      try {
        el.currentTime = 0;
      } catch {
        // ignore if metadata not yet loaded
      }
    }
    this.syncBgmVolume();
    if (!this.muted && this.musicVolume > 0 && el.paused) {
      void el.play().catch(() => {
        // will retry on next user gesture via ensureActiveBgmPlaying
      });
    }
  }

  public ensureGameplayBgmPlaying(): void {
    if (!this.bgmShouldPlay || this.muted || this.musicVolume <= 0) return;
    const el = this.ensureBgmAudio();
    if (!el) return;
    this.syncBgmVolume();
    if (el.paused) {
      void el.play().catch(() => {});
    }
  }

  public stopGameplayBgm(): void {
    this.bgmShouldPlay = false;
    if (!this.bgmAudio) return;
    this.bgmAudio.pause();
    try {
      this.bgmAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }

  public startEndingBgm(restart = false): void {
    this.stopGameplayBgm();
    this.endingBgmShouldPlay = true;
    const el = this.ensureEndingBgmAudio();
    if (!el) return;
    if (restart) {
      try {
        el.currentTime = 0;
      } catch {
        // ignore if metadata not yet loaded
      }
    }
    this.syncBgmVolume();
    if (!this.muted && this.musicVolume > 0 && el.paused) {
      void el.play().catch(() => {
        // will retry on next user gesture via ensureActiveBgmPlaying
      });
    }
  }

  public ensureEndingBgmPlaying(): void {
    if (!this.endingBgmShouldPlay || this.muted || this.musicVolume <= 0) return;
    const el = this.ensureEndingBgmAudio();
    if (!el) return;
    this.syncBgmVolume();
    if (el.paused) {
      void el.play().catch(() => {});
    }
  }

  public stopEndingBgm(): void {
    this.endingBgmShouldPlay = false;
    if (!this.endingBgmAudio) return;
    this.endingBgmAudio.pause();
    try {
      this.endingBgmAudio.currentTime = 0;
    } catch {
      // ignore
    }
  }

  public ensureActiveBgmPlaying(): void {
    if (this.endingBgmShouldPlay) {
      this.ensureEndingBgmPlaying();
    } else if (this.bgmShouldPlay) {
      this.ensureGameplayBgmPlaying();
    }
  }

  public stopAllBgm(): void {
    this.stopGameplayBgm();
    this.stopEndingBgm();
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.78, this.ctx.currentTime, 0.05);
    }
    this.syncBgmVolume();
    if (!muted) {
      this.ensureActiveBgmPlaying();
    }
  }

  public setSfxVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume, this.ctx.currentTime, 0.04);
    }
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume, this.ctx.currentTime, 0.04);
    }
    this.syncBgmVolume();
    if (this.musicVolume > 0) {
      this.ensureActiveBgmPlaying();
    }
  }

  public getSfxVolume(): number {
    return this.sfxVolume;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public playMusicPreview(): void {
    this.init();
    if (!this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 349.23, 277.18];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.musicGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = f;
      const t = now + idx * 0.24;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
      osc.connect(g);
      g.connect(this.musicGain);
      osc.start(t);
      osc.stop(t + 0.68);
    });
  }

  public setMuffled(muffled: boolean): void {
    this.muffled = muffled;
    this.syncBgmVolume();
    if (!this.muffleFilter || !this.ctx) return;
    this.muffleFilter.frequency.setTargetAtTime(muffled ? 340 : 20000, this.ctx.currentTime, 0.25);
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public updateSpatialLoop(
    dt: number,
    wifeState: 'calm' | 'suspicious' | 'hunting' | 'soothed',
    wifeDistance: number
  ): void {
    if (!this.ctx || !this.humGain || !this.humOsc || !this.masterGain) return;
    const now = this.ctx.currentTime;

    const humNotes = [293.66, 329.63, 349.23, 329.63, 293.66, 261.63, 293.66, 220.0];
    this.humPhase += dt * 1.1;
    const noteIdx = Math.floor(this.humPhase) % humNotes.length;
    const targetFreq = humNotes[noteIdx] + Math.sin(this.humPhase * 7) * 2.5;
    this.humOsc.frequency.setTargetAtTime(targetFreq, now, 0.08);

    const proximity = Math.max(0, 1 - wifeDistance / 13);
    const targetHumVol = this.escapeSilence
      ? 0
      : wifeState === 'calm'
        ? proximity * 0.065
        : wifeState === 'suspicious'
          ? proximity * 0.03
          : 0;
    this.humGain.gain.setTargetAtTime(targetHumVol, now, 0.15);

    const tensionActive = !this.escapeSilence && (wifeState === 'hunting' || (wifeState === 'suspicious' && wifeDistance < 7));
    if (tensionActive && wifeDistance < 15) {
      const interval = wifeState === 'hunting' ? Math.max(0.32, 0.78 - proximity * 0.42) : 0.9;
      if (now - this.lastHeartbeatAt > interval) {
        this.lastHeartbeatAt = now;
        this.playHeartbeat(0.18 + proximity * 0.42);
      }
    }
  }

  private playHeartbeat(volume: number): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const thump = (delay: number, amp: number) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(68, now + delay);
      osc.frequency.exponentialRampToValueAtTime(32, now + delay + 0.14);
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(amp, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.18);
      osc.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + delay);
      osc.stop(now + delay + 0.2);
    };
    thump(0, volume);
    thump(0.16, volume * 0.65);
  }

  public playFootstep(sprinting: boolean, crouching: boolean): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const minInterval = sprinting ? 0.31 : crouching ? 0.62 : 0.46;
    if (now - this.lastFootstepAt < minInterval) return;
    this.lastFootstepAt = now;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(sprinting ? 105 : 78, now);
    osc.frequency.exponentialRampToValueAtTime(36, now + 0.09);

    const vol = crouching ? 0.03 : sprinting ? 0.14 : 0.07;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  public playWifeFootstep(distance: number, state: 'calm' | 'suspicious' | 'hunting' | 'soothed'): void {
    if (!this.ctx || !this.masterGain || state === 'soothed') return;
    if (distance > 22) return;
    const now = this.ctx.currentTime;
    const interval = state === 'hunting' ? 0.34 : state === 'suspicious' ? 0.56 : 0.72;
    if (now - this.lastWifeStepAt < interval) return;
    this.lastWifeStepAt = now;

    const atten = Math.max(0.03, Math.pow(1 - Math.min(1, distance / 22), 1.45));
    const baseGain = (state === 'hunting' ? 0.28 : 0.16) * atten;

    // Heel tap + floorboard creak resonance
    const tap = this.ctx.createOscillator();
    const tapGain = this.ctx.createGain();
    tap.type = 'triangle';
    tap.frequency.setValueAtTime(state === 'hunting' ? 148 : 112, now);
    tap.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    tapGain.gain.setValueAtTime(baseGain, now);
    tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    tap.connect(tapGain);
    tapGain.connect(this.sfxGain ?? this.masterGain);
    tap.start(now);
    tap.stop(now + 0.13);

    // Subtle crisp wooden click
    const click = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    click.type = 'sine';
    click.frequency.setValueAtTime(420, now);
    click.frequency.exponentialRampToValueAtTime(160, now + 0.045);
    clickGain.gain.setValueAtTime(baseGain * 0.45, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    click.connect(clickGain);
    clickGain.connect(this.sfxGain ?? this.masterGain);
    click.start(now);
    click.stop(now + 0.055);
  }

  public playFlashlightClick(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1400, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.03);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playDoorCreak(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.linearRampToValueAtTime(260, now + 0.18);
    osc.frequency.linearRampToValueAtTime(145, now + 0.42);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 6;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.47);
  }

  public playDoorSlam(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.25);
    gain.gain.setValueAtTime(0.42, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playChairScrape(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(115, now + 0.35);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 260;
    filter.Q.value = 8;
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.45);
  }

  public playWasherRumble(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(52, now);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 180;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.3);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 2.25);
  }

  public playAtticCeilingSteps(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [0, 0.38, 0.76, 1.15, 1.55].forEach((offset) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(92, now + offset);
      osc.frequency.exponentialRampToValueAtTime(34, now + offset + 0.12);
      gain.gain.setValueAtTime(0.18, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.16);
    });
  }

  public startPianoWeddingLoop(): void {
    this.stopPianoWeddingLoop();
    if (!this.ctx || !this.masterGain) return;
    const melody = [392.0, 523.25, 523.25, 523.25, 392.0, 587.33, 493.88, 523.25];
    let step = 0;
    const playOne = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = melody[step % melody.length];
      step++;
      gain.gain.setValueAtTime(0.11, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(this.musicGain ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 0.58);
    };
    playOne();
    this.pianoInterval = window.setInterval(playOne, 480);
  }

  public stopPianoWeddingLoop(): void {
    if (this.pianoInterval !== null) {
      clearInterval(this.pianoInterval);
      this.pianoInterval = null;
    }
  }

  public playGlassBreak(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.45;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

    noise.connect(hp);
    hp.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);
  }

  public playPickupChime(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.08, now + idx * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);
      osc.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + idx * 0.08);
      osc.stop(now + idx * 0.08 + 0.36);
    });
  }

  public playMusicBox(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 622.25, 659.25, 622.25, 659.25, 493.88, 587.33, 523.25, 440.0];
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      const t = now + idx * 0.28;
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(this.musicGain ?? this.masterGain);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }

  public startMusicBoxLoop(): void {
    this.stopMusicBoxLoop();
    if (!this.ctx || !this.masterGain) return;
    const notes = [659.25, 622.25, 659.25, 622.25, 659.25, 493.88, 587.33, 523.25, 440.0, 329.63, 440.0, 523.25];
    let idx = 0;
    const playTick = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = notes[idx % notes.length];
      idx++;
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      osc.connect(gain);
      gain.connect(this.musicGain ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 0.54);
    };
    playTick();
    this.musicBoxInterval = window.setInterval(playTick, 330);
  }

  public stopMusicBoxLoop(): void {
    if (this.musicBoxInterval !== null) {
      clearInterval(this.musicBoxInterval);
      this.musicBoxInterval = null;
    }
  }

  public playPowerOff(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.65);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    osc.connect(lp);
    lp.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  public playWhisperEerie(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const bufLen = Math.floor(this.ctx.sampleRate * 1.8);
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      const env = Math.sin((i / bufLen) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.45;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.frequency.linearRampToValueAtTime(980, now + 1.8);
    bp.Q.value = 3.5;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
    noise.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);
  }

  public playJumpscareSting(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const freqs = [311.13, 329.63, 622.25, 880, 1244];
    freqs.forEach((f) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + 0.68);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 0.75);
    });

    const bufLen = this.ctx.sampleRate * 0.55;
    const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.35));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.35, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    noise.connect(nGain);
    nGain.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);
  }

  public playEerieLaugh(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const syllables = [
      { t: 0.0, f1: 580, f2: 430, d: 0.19 },
      { t: 0.21, f1: 620, f2: 440, d: 0.19 },
      { t: 0.43, f1: 560, f2: 390, d: 0.22 },
      { t: 0.67, f1: 510, f2: 330, d: 0.34 },
      { t: 1.02, f1: 440, f2: 260, d: 0.55 },
    ];
    for (const s of syllables) {
      const osc = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(s.f1, now + s.t);
      osc.frequency.exponentialRampToValueAtTime(s.f2, now + s.t + s.d);

      mod.type = 'sine';
      mod.frequency.value = 14;
      modGain.gain.value = 18;
      mod.connect(modGain);
      modGain.connect(osc.frequency);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(980, now + s.t);
      bp.Q.value = 3.2;

      gain.gain.setValueAtTime(0.001, now + s.t);
      gain.gain.linearRampToValueAtTime(0.22, now + s.t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.d);

      osc.connect(bp);
      bp.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + s.t);
      mod.start(now + s.t);
      osc.stop(now + s.t + s.d + 0.03);
      mod.stop(now + s.t + s.d + 0.03);
    }
  }

  public playChildCrying(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const sobs = [
      { t: 0.0, f1: 690, f2: 520, d: 0.42 },
      { t: 0.48, f1: 740, f2: 490, d: 0.48 },
      { t: 1.04, f1: 660, f2: 430, d: 0.62 },
    ];
    for (const s of sobs) {
      const osc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibG = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(s.f1, now + s.t);
      osc.frequency.exponentialRampToValueAtTime(s.f2, now + s.t + s.d);

      vib.type = 'sine';
      vib.frequency.value = 7.5;
      vibG.gain.value = 22;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      bp.type = 'bandpass';
      bp.frequency.value = 880;
      bp.Q.value = 2.4;

      gain.gain.setValueAtTime(0.001, now + s.t);
      gain.gain.linearRampToValueAtTime(0.24, now + s.t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.d);

      osc.connect(bp);
      bp.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + s.t);
      vib.start(now + s.t);
      osc.stop(now + s.t + s.d + 0.03);
      vib.stop(now + s.t + s.d + 0.03);
    }
  }

  public playGaspScream(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(290, now + 0.65);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1100;
    bp.Q.value = 2.0;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);
    osc.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.72);
  }

  public playHeavyBreathing(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    for (let b = 0; b < 3; b++) {
      const t = now + b * 0.92;
      const len = Math.floor(this.ctx.sampleRate * 0.65);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 540 - b * 35;
      bp.Q.value = 2.2;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.22 - b * 0.03, t + 0.16);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      src.start(t);
    }
  }

  public playDragScrape(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    if (now - this.lastDragAt < 0.42) return;
    this.lastDragAt = now;

    const len = Math.floor(this.ctx.sampleRate * 0.34);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 280;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.24, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.33);
    src.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
  }

  public playDoorLock(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [0, 0.14].forEach((off, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(idx === 0 ? 480 : 320, now + off);
      osc.frequency.exponentialRampToValueAtTime(120, now + off + 0.08);
      g.gain.setValueAtTime(0.2, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.09);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.1);
    });
  }

  public playSoftLaugh(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [
      { t: 0.0, f1: 420, f2: 330, d: 0.22 },
      { t: 0.26, f1: 440, f2: 340, d: 0.22 },
      { t: 0.54, f1: 390, f2: 270, d: 0.38 },
    ];
    for (const n of notes) {
      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.f1, now + n.t);
      osc.frequency.exponentialRampToValueAtTime(n.f2, now + n.t + n.d);
      bp.type = 'bandpass';
      bp.frequency.value = 780;
      bp.Q.value = 2.8;
      g.gain.setValueAtTime(0.001, now + n.t);
      g.gain.linearRampToValueAtTime(0.14, now + n.t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.d + 0.03);
    }
  }

  public playStaticNoise(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.9);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * (0.65 - 0.45 * (i / len));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 2400;
    bp.Q.value = 0.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.16, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
  }

  public playStairTumbleThud(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(30, now + 0.22);
    g.gain.setValueAtTime(0.36, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.26);

    const len = Math.floor(this.ctx.sampleRate * 0.16);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.28));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.24, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
  }

  public playKnifeSlashClang(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // 1. Sharp air slash + concrete impact
    const len = Math.floor(this.ctx.sampleRate * 0.28);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.frequency.exponentialRampToValueAtTime(520, now + 0.22);
    bp.Q.value = 1.6;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.32, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    src.start(now);

    // 2. Heavy thud on stone floor
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(145, now + 0.04);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.21);
    tg.gain.setValueAtTime(0.34, now + 0.04);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
    thud.connect(tg);
    tg.connect(this.sfxGain ?? this.masterGain);
    thud.start(now + 0.04);
    thud.stop(now + 0.25);

    // 3. Metallic blade ring against concrete/metal
    [1380, 2140, 3190].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const mg = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + 0.05);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.96, now + 0.55);
      mg.gain.setValueAtTime(0.095 / (idx + 1), now + 0.05);
      mg.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(mg);
      mg.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + 0.05);
      osc.stop(now + 0.58);
    });
  }

  public playChairDrag(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const bp = this.ctx.createBiquadFilter();
    const g = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.linearRampToValueAtTime(98, now + 0.95);
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(184, now);
    osc2.frequency.linearRampToValueAtTime(142, now + 0.95);

    bp.type = 'bandpass';
    bp.frequency.value = 280;
    bp.Q.value = 6.5;

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.18, now + 0.12);
    g.gain.linearRampToValueAtTime(0.14, now + 0.72);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.05);

    osc.connect(bp);
    osc2.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.08);
    osc2.stop(now + 1.08);
  }

  public playChildMusicBoxBrief(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Delicate eerie lullaby that slows slightly then snaps shut abruptly
    const notes = [
      { t: 0.0, f: 783.99, d: 0.42 },
      { t: 0.36, f: 659.25, d: 0.42 },
      { t: 0.72, f: 523.25, d: 0.45 },
      { t: 1.12, f: 587.33, d: 0.45 },
      { t: 1.54, f: 659.25, d: 0.48 },
      { t: 2.02, f: 523.25, d: 0.25 },
    ];
    notes.forEach((n, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = n.f;
      const startT = now + n.t;
      g.gain.setValueAtTime(0.001, startT);
      g.gain.linearRampToValueAtTime(0.11, startT + 0.02);
      if (idx === notes.length - 1) {
        // Abrupt mechanical cut-off on final note
        g.gain.setValueAtTime(0.09, startT + 0.16);
        g.gain.linearRampToValueAtTime(0.0001, startT + 0.18);
      } else {
        g.gain.exponentialRampToValueAtTime(0.001, startT + n.d);
      }
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(startT);
      osc.stop(startT + n.d + 0.03);
    });
  }

  public playWifeSobbing(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const sobs = [
      { t: 0.0, f1: 520, f2: 360, d: 0.45 },
      { t: 0.56, f1: 560, f2: 340, d: 0.52 },
      { t: 1.24, f1: 480, f2: 310, d: 0.65 },
    ];
    for (const s of sobs) {
      const osc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vibG = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(s.f1, now + s.t);
      osc.frequency.exponentialRampToValueAtTime(s.f2, now + s.t + s.d);

      vib.type = 'sine';
      vib.frequency.value = 6.2;
      vibG.gain.value = 16;
      vib.connect(vibG);
      vibG.connect(osc.frequency);

      bp.type = 'bandpass';
      bp.frequency.value = 760;
      bp.Q.value = 2.6;

      gain.gain.setValueAtTime(0.001, now + s.t);
      gain.gain.linearRampToValueAtTime(0.16, now + s.t + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + s.t + s.d);

      osc.connect(bp);
      bp.connect(gain);
      gain.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + s.t);
      vib.start(now + s.t);
      osc.stop(now + s.t + s.d + 0.03);
      vib.stop(now + s.t + s.d + 0.03);
    }
  }

  public playCabinetCreak(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.linearRampToValueAtTime(195, now + 0.24);
    osc.frequency.linearRampToValueAtTime(118, now + 0.58);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 280;
    filter.Q.value = 5.5;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.13, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.62);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.64);
  }

  private chasePulseInterval: number | null = null;
  private escapeSilence = false;

  public setEscapeSilence(silent: boolean): void {
    this.escapeSilence = silent;
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.setTargetAtTime(silent ? 0.0 : 0.04, this.ctx.currentTime, 0.2);
    }
    if (silent && this.humGain && this.ctx) {
      this.humGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.12);
    }
  }

  public playDigDirt(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    for (let s = 0; s < 2; s++) {
      const t = now + s * 0.24;
      const len = Math.floor(this.ctx.sampleRate * 0.22);
      const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(420, t);
      bp.frequency.linearRampToValueAtTime(220, t + 0.2);
      bp.Q.value = 1.4;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.24, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
      src.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      src.start(t);
    }
  }

  public playCardboardRustle(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.28);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.45));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 920;
    bp.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.27);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
  }

  public playMetalSnap(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [680, 1240].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.035);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.45, now + idx * 0.035 + 0.09);
      g.gain.setValueAtTime(0.18, now + idx * 0.035);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.035 + 0.11);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + idx * 0.035);
      osc.stop(now + idx * 0.035 + 0.12);
    });
  }

  public playShotgunAssemble(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Mechanical pump-action rack clack + deep resonant confirmation tone
    [0, 0.14].forEach((off, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(idx === 0 ? 520 : 760, now + off);
      osc.frequency.exponentialRampToValueAtTime(160, now + off + 0.09);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 1100;
      g.gain.setValueAtTime(0.22, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.1);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.12);
    });
    const chord = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    chord.type = 'sine';
    chord.frequency.setValueAtTime(110, now + 0.26);
    cg.gain.setValueAtTime(0.001, now + 0.26);
    cg.gain.linearRampToValueAtTime(0.22, now + 0.34);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    chord.connect(cg);
    cg.connect(this.sfxGain ?? this.masterGain);
    chord.start(now + 0.26);
    chord.stop(now + 1.18);
  }

  public playShotgunBlast(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Explosive low cannon boom + wide noise crack + room echo
    const sub = this.ctx.createOscillator();
    const subG = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(175, now);
    sub.frequency.exponentialRampToValueAtTime(26, now + 0.42);
    subG.gain.setValueAtTime(0.68, now);
    subG.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    sub.connect(subG);
    subG.connect(this.sfxGain ?? this.masterGain);
    sub.start(now);
    sub.stop(now + 0.5);

    const len = Math.floor(this.ctx.sampleRate * 0.95);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.2));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(4800, now);
    lp.frequency.exponentialRampToValueAtTime(320, now + 0.85);
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.75, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    src.connect(lp);
    lp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
  }

  public playKeyDrop(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [2200, 2950, 3600].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.08, now + idx * 0.055);
      g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.25);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.28);
    });
  }

  public startEscapeChasePulse(): void {
    this.stopEscapeChasePulse();
    if (!this.ctx || !this.masterGain) return;
    let beat = 0;
    const pulse = () => {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const thump = this.ctx.createOscillator();
      const tg = this.ctx.createGain();
      thump.type = 'triangle';
      thump.frequency.setValueAtTime(beat % 2 === 0 ? 110 : 88, now);
      thump.frequency.exponentialRampToValueAtTime(34, now + 0.16);
      tg.gain.setValueAtTime(0.28, now);
      tg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      thump.connect(tg);
      tg.connect(this.musicGain ?? this.masterGain);
      thump.start(now);
      thump.stop(now + 0.2);

      // Tense string/alarm dissonance pulse
      const sting = this.ctx.createOscillator();
      const sg = this.ctx.createGain();
      sting.type = 'sawtooth';
      sting.frequency.setValueAtTime(beat % 4 === 0 ? 440 : 466.16, now);
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 820;
      sg.gain.setValueAtTime(0.075, now);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      sting.connect(bp);
      bp.connect(sg);
      sg.connect(this.musicGain ?? this.masterGain);
      sting.start(now);
      sting.stop(now + 0.2);
      beat++;
    };
    pulse();
    this.chasePulseInterval = window.setInterval(pulse, 260);
  }

  public stopEscapeChasePulse(): void {
    if (this.chasePulseInterval !== null) {
      clearInterval(this.chasePulseInterval);
      this.chasePulseInterval = null;
    }
  }

  public playWifeGroan(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(118, now + 0.72);
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 520;
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.22, now + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.76);
    osc.connect(lp);
    lp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.8);
  }

  public playWifeShriekCorrupt(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [415, 622, 830, 1174].forEach((f, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 0.82, now);
      osc.frequency.linearRampToValueAtTime(f * 1.15, now + 0.16);
      osc.frequency.exponentialRampToValueAtTime(f * 0.58, now + 0.95);
      g.gain.setValueAtTime(0.16 / (i * 0.4 + 1), now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.98);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 1.0);
    });
  }

  public playCarDoorAndEngine(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // 1. Heavy car door shut thump
    const door = this.ctx.createOscillator();
    const dg = this.ctx.createGain();
    door.type = 'triangle';
    door.frequency.setValueAtTime(115, now + 0.25);
    door.frequency.exponentialRampToValueAtTime(32, now + 0.44);
    dg.gain.setValueAtTime(0.45, now + 0.25);
    dg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    door.connect(dg);
    dg.connect(this.sfxGain ?? this.masterGain);
    door.start(now + 0.25);
    door.stop(now + 0.5);

    // 2. Ignition starter crank & low engine idle/rev
    const eng = this.ctx.createOscillator();
    const eg = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 240;
    eng.type = 'sawtooth';
    eng.frequency.setValueAtTime(38, now + 0.9);
    eng.frequency.linearRampToValueAtTime(76, now + 1.6);
    eng.frequency.linearRampToValueAtTime(54, now + 2.3);
    eng.frequency.linearRampToValueAtTime(112, now + 5.8);
    eg.gain.setValueAtTime(0.001, now + 0.9);
    eg.gain.linearRampToValueAtTime(0.22, now + 1.35);
    eg.gain.linearRampToValueAtTime(0.18, now + 5.0);
    eg.gain.exponentialRampToValueAtTime(0.001, now + 7.5);
    eng.connect(lp);
    lp.connect(eg);
    eg.connect(this.sfxGain ?? this.masterGain);
    eng.start(now + 0.9);
    eng.stop(now + 7.6);
  }

  private carLoopGain: GainNode | null = null;
  private carLoopNodes: AudioScheduledSourceNode[] = [];
  private extRainGain: GainNode | null = null;
  private extRainSrc: AudioBufferSourceNode | null = null;

  public startCarRainLoop(): void {
    this.stopCarRainLoop();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // 1. Starter crank pulse at t=0 -> settles into smooth midnight engine hum + cabin rain
    const crank = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    crank.type = 'sawtooth';
    crank.frequency.setValueAtTime(62, now);
    crank.frequency.linearRampToValueAtTime(98, now + 0.45);
    crank.frequency.exponentialRampToValueAtTime(48, now + 0.85);
    const clp = this.ctx.createBiquadFilter();
    clp.type = 'lowpass';
    clp.frequency.value = 260;
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.22, now + 0.12);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    crank.connect(clp);
    clp.connect(cg);
    cg.connect(this.sfxGain ?? this.masterGain);
    crank.start(now);
    crank.stop(now + 0.92);

    const loopGain = this.ctx.createGain();
    loopGain.gain.setValueAtTime(0.001, now + 0.45);
    loopGain.gain.linearRampToValueAtTime(1.0, now + 1.3);
    loopGain.connect(this.sfxGain ?? this.masterGain);
    this.carLoopGain = loopGain;

    // Continuous low engine hum
    const eng1 = this.ctx.createOscillator();
    eng1.type = 'triangle';
    eng1.frequency.value = 48;
    const eng2 = this.ctx.createOscillator();
    eng2.type = 'sawtooth';
    eng2.frequency.value = 96;
    const elp = this.ctx.createBiquadFilter();
    elp.type = 'lowpass';
    elp.frequency.value = 145;
    const eg = this.ctx.createGain();
    eg.gain.value = 0.095;
    eng1.connect(elp);
    eng2.connect(elp);
    elp.connect(eg);
    eg.connect(loopGain);
    eng1.start(now + 0.4);
    eng2.start(now + 0.4);

    // Muffled rain patter on windshield & roof
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    const rainSrc = this.ctx.createBufferSource();
    rainSrc.buffer = buf;
    rainSrc.loop = true;
    const rbp = this.ctx.createBiquadFilter();
    rbp.type = 'bandpass';
    rbp.frequency.value = 1050;
    rbp.Q.value = 0.65;
    const rg = this.ctx.createGain();
    rg.gain.value = 0.075;
    rainSrc.connect(rbp);
    rbp.connect(rg);
    rg.connect(loopGain);
    rainSrc.start(now);

    this.carLoopNodes = [eng1, eng2, rainSrc];
  }

  public stopCarRainLoop(): void {
    const g = this.carLoopGain;
    const nodes = this.carLoopNodes;
    this.carLoopGain = null;
    this.carLoopNodes = [];
    if (g && this.ctx) {
      const now = this.ctx.currentTime;
      g.gain.setTargetAtTime(0.0001, now, 0.08);
      window.setTimeout(() => {
        for (const n of nodes) {
          try {
            n.stop();
            n.disconnect();
          } catch {
            // ignore
          }
        }
        try {
          g.disconnect();
        } catch {
          // ignore
        }
      }, 280);
    } else {
      for (const n of nodes) {
        try {
          n.stop();
          n.disconnect();
        } catch {
          // ignore
        }
      }
    }
  }

  public playEngineStop(): void {
    this.stopCarRainLoop();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(86, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.55);
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
    osc.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.62);
  }

  public startExteriorRainLoop(): void {
    this.stopExteriorRainLoop();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const len = this.ctx.sampleRate * 2;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1450;
    bp.Q.value = 0.5;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.11, now + 0.5);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
    this.extRainSrc = src;
    this.extRainGain = g;
  }

  public stopExteriorRainLoop(): void {
    const g = this.extRainGain;
    const src = this.extRainSrc;
    this.extRainGain = null;
    this.extRainSrc = null;
    if (g && this.ctx) {
      g.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      window.setTimeout(() => {
        try {
          src?.stop();
          src?.disconnect();
          g.disconnect();
        } catch {
          // ignore
        }
      }, 300);
    } else if (src) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore
      }
    }
  }

  public playSmsChime(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [987.77, 1318.51].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.11;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.15, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  public playCarDoorExit(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Metallic latch click + heavy car door close thud
    const click = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(920, now);
    click.frequency.exponentialRampToValueAtTime(280, now + 0.06);
    cg.gain.setValueAtTime(0.09, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    click.connect(cg);
    cg.connect(this.sfxGain ?? this.masterGain);
    click.start(now);
    click.stop(now + 0.08);

    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(110, now + 0.42);
    thud.frequency.exponentialRampToValueAtTime(30, now + 0.62);
    tg.gain.setValueAtTime(0.36, now + 0.42);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.66);
    thud.connect(tg);
    tg.connect(this.sfxGain ?? this.masterGain);
    thud.start(now + 0.42);
    thud.stop(now + 0.68);
  }

  public playBatteryInsert(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Slide click + solid metallic spring snap + upward charge tone
    [0, 0.11].forEach((off, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 780 : 1240, now + off);
      osc.frequency.exponentialRampToValueAtTime(idx === 0 ? 320 : 620, now + off + 0.06);
      g.gain.setValueAtTime(0.16, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.07);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.08);
    });

    const chime = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    chime.type = 'sine';
    chime.frequency.setValueAtTime(523.25, now + 0.16);
    chime.frequency.exponentialRampToValueAtTime(783.99, now + 0.34);
    cg.gain.setValueAtTime(0.09, now + 0.16);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    chime.connect(cg);
    cg.connect(this.sfxGain ?? this.masterGain);
    chime.start(now + 0.16);
    chime.stop(now + 0.44);
  }

  public playFlashlightFlickerClick(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.032);
    g.gain.setValueAtTime(0.085, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
    osc.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playPhantomKnock(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [0, 0.24, 0.52].forEach((off, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140 - idx * 8, now + off);
      osc.frequency.exponentialRampToValueAtTime(42, now + off + 0.12);
      g.gain.setValueAtTime(0.26, now + off);
      g.gain.exponentialRampToValueAtTime(0.001, now + off + 0.15);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now + off);
      osc.stop(now + off + 0.16);
    });
  }

  public playHallucinationSting(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [293.66, 311.13, 587.33].forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx === 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.linearRampToValueAtTime(f * 0.94, now + 1.15);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.085, now + 0.12);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 1.28);
    });
  }

  public playWardrobeRipOpen(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Heavy wood latch snap + bang + violent screech
    const bang = this.ctx.createOscillator();
    const bg = this.ctx.createGain();
    bang.type = 'sawtooth';
    bang.frequency.setValueAtTime(165, now);
    bang.frequency.exponentialRampToValueAtTime(32, now + 0.34);
    bg.gain.setValueAtTime(0.5, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    bang.connect(bg);
    bg.connect(this.sfxGain ?? this.masterGain);
    bang.start(now);
    bang.stop(now + 0.4);

    const len = Math.floor(this.ctx.sampleRate * 0.4);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.32));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now);
    bp.Q.value = 1.4;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.42, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    src.start(now);
  }

  public playHideJumpscareBlast(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Massive sub-bass impact slam
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(118, now);
    sub.frequency.exponentialRampToValueAtTime(28, now + 0.65);
    subGain.gain.setValueAtTime(0.62, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    sub.connect(subGain);
    subGain.connect(this.sfxGain ?? this.masterGain);
    sub.start(now);
    sub.stop(now + 0.75);

    // Dissonant piercing horror brass/screech chord
    const freqs = [277.18, 293.66, 554.37, 830.61, 1174.66];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.78, now + 0.92);
      g.gain.setValueAtTime(0.18, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now);
      osc.stop(now + 0.98);
    });

    // High-energy static/scream burst
    const len = Math.floor(this.ctx.sampleRate * 0.8);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.42));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(1450, now);
    hp.Q.value = 0.85;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.45, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);
  }

  public playFloorThrowThud(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(132, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.24);
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playElectricShort(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Sharp electric zap buzz + crackling spark noise burst
    const buzz = this.ctx.createOscillator();
    const buzzGain = this.ctx.createGain();
    const bp = this.ctx.createBiquadFilter();
    buzz.type = 'sawtooth';
    buzz.frequency.setValueAtTime(120, now);
    buzz.frequency.linearRampToValueAtTime(420, now + 0.06);
    buzz.frequency.linearRampToValueAtTime(95, now + 0.19);
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1600, now);
    bp.Q.value = 1.4;
    buzzGain.gain.setValueAtTime(0.001, now);
    buzzGain.gain.linearRampToValueAtTime(0.24, now + 0.015);
    buzzGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    buzz.connect(bp);
    bp.connect(buzzGain);
    buzzGain.connect(this.sfxGain ?? this.masterGain);
    buzz.start(now);
    buzz.stop(now + 0.26);

    const len = Math.floor(this.ctx.sampleRate * 0.22);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const spike = Math.random() > 0.82 ? 1.0 : 0.28;
      d[i] = (Math.random() * 2 - 1) * spike * Math.exp(-i / (len * 0.42));
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2100;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);
  }

  public playPowerSwitchOff(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Heavy breaker clunk
    const clunk = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    clunk.type = 'square';
    clunk.frequency.setValueAtTime(240, now);
    clunk.frequency.exponentialRampToValueAtTime(48, now + 0.09);
    cg.gain.setValueAtTime(0.28, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    clunk.connect(cg);
    cg.connect(this.sfxGain ?? this.masterGain);
    clunk.start(now);
    clunk.stop(now + 0.12);

    // Descending power-down hum
    const hum = this.ctx.createOscillator();
    const hg = this.ctx.createGain();
    const lp = this.ctx.createBiquadFilter();
    hum.type = 'sawtooth';
    hum.frequency.setValueAtTime(140, now + 0.04);
    hum.frequency.exponentialRampToValueAtTime(24, now + 0.92);
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now + 0.04);
    lp.frequency.exponentialRampToValueAtTime(90, now + 0.92);
    hg.gain.setValueAtTime(0.001, now + 0.04);
    hg.gain.linearRampToValueAtTime(0.22, now + 0.09);
    hg.gain.exponentialRampToValueAtTime(0.001, now + 0.96);
    hum.connect(lp);
    lp.connect(hg);
    hg.connect(this.sfxGain ?? this.masterGain);
    hum.start(now + 0.04);
    hum.stop(now + 0.98);
  }

  public playWireConnect(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const snap = this.ctx.createOscillator();
    const sg = this.ctx.createGain();
    snap.type = 'triangle';
    snap.frequency.setValueAtTime(620, now);
    snap.frequency.exponentialRampToValueAtTime(1180, now + 0.045);
    sg.gain.setValueAtTime(0.16, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    snap.connect(sg);
    sg.connect(this.sfxGain ?? this.masterGain);
    snap.start(now);
    snap.stop(now + 0.1);

    const tone = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    tone.type = 'sine';
    tone.frequency.setValueAtTime(587.33, now + 0.05);
    tone.frequency.exponentialRampToValueAtTime(880, now + 0.19);
    tg.gain.setValueAtTime(0.09, now + 0.05);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    tone.connect(tg);
    tg.connect(this.sfxGain ?? this.masterGain);
    tone.start(now + 0.05);
    tone.stop(now + 0.26);
  }

  public playGeneratorStart(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    // Lever pull clunk
    const lever = this.ctx.createOscillator();
    const lg = this.ctx.createGain();
    lever.type = 'square';
    lever.frequency.setValueAtTime(320, now);
    lever.frequency.exponentialRampToValueAtTime(72, now + 0.12);
    lg.gain.setValueAtTime(0.24, now);
    lg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    lever.connect(lg);
    lg.connect(this.sfxGain ?? this.masterGain);
    lever.start(now);
    lever.stop(now + 0.15);

    // Sputtering diesel ignition + ramping hum to power-on chime
    [0.18, 0.36, 0.56].forEach((off, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const chug = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      chug.type = 'sawtooth';
      chug.frequency.setValueAtTime(42 + idx * 14, now + off);
      chug.frequency.linearRampToValueAtTime(64 + idx * 20, now + off + 0.11);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 220;
      cg.gain.setValueAtTime(0.001, now + off);
      cg.gain.linearRampToValueAtTime(0.22, now + off + 0.025);
      cg.gain.exponentialRampToValueAtTime(0.001, now + off + 0.16);
      chug.connect(lp);
      lp.connect(cg);
      cg.connect(this.sfxGain ?? this.masterGain);
      chug.start(now + off);
      chug.stop(now + off + 0.18);
    });

    // Steady ramping generator roar fading smoothly
    const engine = this.ctx.createOscillator();
    const eg = this.ctx.createGain();
    const elp = this.ctx.createBiquadFilter();
    engine.type = 'sawtooth';
    engine.frequency.setValueAtTime(48, now + 0.68);
    engine.frequency.exponentialRampToValueAtTime(92, now + 1.45);
    engine.frequency.linearRampToValueAtTime(76, now + 2.6);
    elp.type = 'lowpass';
    elp.frequency.setValueAtTime(240, now + 0.68);
    elp.frequency.linearRampToValueAtTime(420, now + 1.5);
    eg.gain.setValueAtTime(0.001, now + 0.68);
    eg.gain.linearRampToValueAtTime(0.2, now + 1.1);
    eg.gain.exponentialRampToValueAtTime(0.001, now + 2.8);
    engine.connect(elp);
    elp.connect(eg);
    eg.connect(this.sfxGain ?? this.masterGain);
    engine.start(now + 0.68);
    engine.stop(now + 2.85);

    // Bright power restored harmonic chord
    [392.0, 493.88, 587.33].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + 1.05 + idx * 0.08;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.95);
      osc.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(t);
      osc.stop(t + 1.0);
    });
  }

  public playToiletFlush(): void {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Handle click
    const click = this.ctx.createOscillator();
    const cg = this.ctx.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(620, now);
    click.frequency.exponentialRampToValueAtTime(140, now + 0.06);
    cg.gain.setValueAtTime(0.14, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    click.connect(cg);
    cg.connect(this.sfxGain ?? this.masterGain);
    click.start(now);
    click.stop(now + 0.08);

    // Swirling rushing water burst (filtered noise)
    const len = Math.floor(this.ctx.sampleRate * 2.1);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(980, now + 0.05);
    bp.frequency.exponentialRampToValueAtTime(340, now + 1.15);
    bp.frequency.linearRampToValueAtTime(680, now + 1.9);
    bp.Q.value = 1.1;

    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.001, now + 0.05);
    ng.gain.linearRampToValueAtTime(0.32, now + 0.24);
    ng.gain.linearRampToValueAtTime(0.24, now + 0.95);
    ng.gain.exponentialRampToValueAtTime(0.001, now + 2.08);

    noise.connect(bp);
    bp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    noise.start(now + 0.05);

    // Soft wet plop when teddy bear drops out
    const plop = this.ctx.createOscillator();
    const pg = this.ctx.createGain();
    plop.type = 'sine';
    plop.frequency.setValueAtTime(195, now + 1.05);
    plop.frequency.exponentialRampToValueAtTime(65, now + 1.24);
    pg.gain.setValueAtTime(0.24, now + 1.05);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 1.26);
    plop.connect(pg);
    pg.connect(this.sfxGain ?? this.masterGain);
    plop.start(now + 1.05);
    plop.stop(now + 1.28);
  }

  public playBoltCutterSnap(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Heavy metallic jaw crunch
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(360, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    osc.stop(now + 0.17);

    // High steel link clink/snap
    const ring = this.ctx.createOscillator();
    const rg = this.ctx.createGain();
    ring.type = 'triangle';
    ring.frequency.setValueAtTime(1680, now + 0.04);
    ring.frequency.exponentialRampToValueAtTime(640, now + 0.28);
    rg.gain.setValueAtTime(0.2, now + 0.04);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    ring.connect(rg);
    rg.connect(this.sfxGain ?? this.masterGain);
    ring.start(now + 0.04);
    ring.stop(now + 0.32);

    // Falling chain rattle
    for (let i = 0; i < 4; i++) {
      const t = now + 0.18 + i * 0.075;
      const cl = this.ctx.createOscillator();
      const cg = this.ctx.createGain();
      cl.type = 'square';
      cl.frequency.setValueAtTime(920 + i * 180, t);
      cl.frequency.exponentialRampToValueAtTime(320, t + 0.045);
      cg.gain.setValueAtTime(0.07, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      cl.connect(cg);
      cg.connect(this.sfxGain ?? this.masterGain);
      cl.start(t);
      cl.stop(t + 0.06);
    }
  }

  public playElectricZap(burst = false): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const dur = burst ? 0.38 : 0.95;

    // Rapid crackling sawtooth arc buzz
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(burst ? 165 : 130, now);
    lfo.type = 'square';
    lfo.frequency.setValueAtTime(burst ? 42 : 55, now);
    lfoGain.gain.setValueAtTime(burst ? 210 : 320, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.Q.value = 1.6;

    g.gain.setValueAtTime(burst ? 0.14 : 0.34, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    osc.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.02);
    lfo.stop(now + dur + 0.02);

    // High-voltage white-noise snap cracks
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() < (burst ? 0.18 : 0.28) ? (Math.random() * 2 - 1) : (Math.random() * 0.2 - 0.1);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1400;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(burst ? 0.18 : 0.38, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    noise.connect(hp);
    hp.connect(ng);
    ng.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);
  }

  public playWifeScream(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Layered vocal-like eerie shriek dropping sharply in pitch
    const freqs = [660, 990];
    freqs.forEach((base, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const vib = this.ctx.createOscillator();
      const vg = this.ctx.createGain();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = idx === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(base * 0.85, now);
      osc.frequency.linearRampToValueAtTime(base * 1.18, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(base * 0.56, now + 1.15);

      vib.frequency.setValueAtTime(28 + idx * 6, now);
      vg.gain.setValueAtTime(42, now);
      vib.connect(vg);
      vg.connect(osc.frequency);

      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.frequency.exponentialRampToValueAtTime(720, now + 1.15);
      bp.Q.value = 2.4;

      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.28 : 0.14, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 1.18);

      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxGain ?? this.masterGain);
      osc.start(now);
      vib.start(now);
      osc.stop(now + 1.2);
      vib.stop(now + 1.2);
    });
  }

  public playDartFire(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.22);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2600, now);
    bp.frequency.exponentialRampToValueAtTime(620, now + 0.18);
    bp.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    noise.connect(bp);
    bp.connect(g);
    g.connect(this.sfxGain ?? this.masterGain);
    noise.start(now);

    const whoosh = this.ctx.createOscillator();
    const wg = this.ctx.createGain();
    whoosh.type = 'sine';
    whoosh.frequency.setValueAtTime(680, now);
    whoosh.frequency.exponentialRampToValueAtTime(220, now + 0.14);
    wg.gain.setValueAtTime(0.12, now);
    wg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    whoosh.connect(wg);
    wg.connect(this.sfxGain ?? this.masterGain);
    whoosh.start(now);
    whoosh.stop(now + 0.17);
  }

  public playDartHit(): void {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const thud = this.ctx.createOscillator();
    const tg = this.ctx.createGain();
    thud.type = 'triangle';
    thud.frequency.setValueAtTime(240, now);
    thud.frequency.exponentialRampToValueAtTime(68, now + 0.14);
    tg.gain.setValueAtTime(0.28, now);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    thud.connect(tg);
    tg.connect(this.sfxGain ?? this.masterGain);
    thud.start(now);
    thud.stop(now + 0.18);

    // Subtle drowsy gasp
    const gasp = this.ctx.createOscillator();
    const gg = this.ctx.createGain();
    gasp.type = 'sine';
    gasp.frequency.setValueAtTime(520, now + 0.08);
    gasp.frequency.exponentialRampToValueAtTime(260, now + 0.55);
    gg.gain.setValueAtTime(0.001, now + 0.08);
    gg.gain.linearRampToValueAtTime(0.11, now + 0.16);
    gg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    gasp.connect(gg);
    gg.connect(this.sfxGain ?? this.masterGain);
    gasp.start(now + 0.08);
    gasp.stop(now + 0.62);
  }

  public dispose(): void {
    this.stopAllBgm();
    this.bgmAudio = null;
    this.endingBgmAudio = null;
    this.stopPianoWeddingLoop();
    this.stopMusicBoxLoop();
    this.stopEscapeChasePulse();
    this.stopCarRainLoop();
    this.stopExteriorRainLoop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

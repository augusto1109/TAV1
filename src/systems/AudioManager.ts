import { EventBus, GameEvents } from '../core/EventBus';
import { SaveManager } from '../core/SaveManager';

class AudioManagerClass {
  private ctx: AudioContext | null = null;
  private bgmInterval: number | null = null;
  private currentBgmTheme: 'menu' | 'forest' | null = null;
  private bgmStep = 0;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getEffectiveSfxVolume(): number {
    const { sfxVolume, muted } = SaveManager.getSettings();
    return muted ? 0 : sfxVolume;
  }

  private getEffectiveBgmVolume(): number {
    const { bgmVolume, muted } = SaveManager.getSettings();
    return muted ? 0 : bgmVolume;
  }

  public toggleMute(): boolean {
    const current = SaveManager.getSettings().muted;
    const next = !current;
    SaveManager.updateSettings({ muted: next });
    EventBus.emit(GameEvents.AUDIO_MUTE_CHANGED, next);
    return next;
  }

  public playJump(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.13);

    gain.gain.setValueAtTime(0.22 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  public playDash(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.15);

    gain.gain.setValueAtTime(0.2 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playTrampoline(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(740, now + 0.22);

    gain.gain.setValueAtTime(0.25 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playBoxBreak(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    [180, 110].forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.04;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(45, now + 0.11);

      gain.gain.setValueAtTime(0.18 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    });
  }

  public playUpgradeUnlock(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.5];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.24 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.38);
    });
  }

  public playLand(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.08);

    gain.gain.setValueAtTime(0.18 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  public playChip(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const notes = [587.33, 880, 1174.66, 1567.98];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.045;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.2 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    });
  }

  public playSwitch(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();

    osc1.type = 'square';
    osc1.frequency.setValueAtTime(320, now);
    osc1.frequency.setValueAtTime(640, now + 0.06);
    osc1.frequency.setValueAtTime(960, now + 0.12);

    gain1.gain.setValueAtTime(0.15 * vol, now);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.start(now);
    osc1.stop(now + 0.25);
  }

  public playHurt(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(75, now + 0.22);

    gain.gain.setValueAtTime(0.25 * vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  public playCheckpoint(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.18 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.32);
    });
  }

  public playAlert(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    [0, 0.12].forEach((offset) => {
      const now = ctx.currentTime + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(240, now);

      gain.gain.setValueAtTime(0.12 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.1);
    });
  }

  public playWin(): void {
    const vol = this.getEffectiveSfxVolume();
    const ctx = this.getContext();
    if (!ctx || vol <= 0) return;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.22 * vol, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.45);
    });
  }

  public startBgm(theme: 'menu' | 'forest'): void {
    if (this.currentBgmTheme === theme && this.bgmInterval !== null) {
      return;
    }
    this.stopBgm();
    this.currentBgmTheme = theme;
    this.bgmStep = 0;

    const menuScale = [220, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 246.94];
    const forestScale = [196.0, 246.94, 293.66, 392.0, 329.63, 293.66, 246.94, 220.0];

    const stepTimeMs = theme === 'menu' ? 480 : 380;

    this.bgmInterval = window.setInterval(() => {
      const vol = this.getEffectiveBgmVolume();
      const ctx = this.getContext();
      if (!ctx || vol <= 0) return;

      const scale = this.currentBgmTheme === 'menu' ? menuScale : forestScale;
      const freq = scale[this.bgmStep % scale.length];
      this.bgmStep++;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.055 * vol, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + stepTimeMs / 1000);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + stepTimeMs / 1000 + 0.02);
    }, stepTimeMs);
  }

  public stopBgm(): void {
    if (this.bgmInterval !== null) {
      clearInterval(this.bgmInterval);
      this.bgmInterval = null;
    }
    this.currentBgmTheme = null;
  }
}

export const AudioManager = new AudioManagerClass();

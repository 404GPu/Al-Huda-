/**
 * Haptic & Tactile Feedback Service for Al-Huda (Nur Companion)
 * Provides standardized physical vibration patterns for mobile and touch devices,
 * with Web Audio API synthetic click fallback.
 */

export type HapticStrength = 'light' | 'medium' | 'heavy';

class HapticsService {
  private enabled: boolean = true;
  private audioCtx: AudioContext | null = null;

  constructor() {
    this.initFromStorage();
  }

  private initFromStorage() {
    try {
      const stored = localStorage.getItem('nur_haptics_enabled');
      this.enabled = stored !== null ? stored === 'true' : true;
    } catch {
      this.enabled = true;
    }
  }

  public setEnabled(status: boolean) {
    this.enabled = status;
    try {
      localStorage.setItem('nur_haptics_enabled', status.toString());
    } catch (e) {
      console.error('Failed to save haptics setting', e);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private canVibrate(): boolean {
    return this.enabled && typeof window !== 'undefined' && 'navigator' in window && 'vibrate' in navigator;
  }

  /**
   * Subtle tick for tab switches, toggles, item selections
   */
  public selection() {
    if (!this.enabled) return;
    if (this.canVibrate()) {
      navigator.vibrate(8);
    }
  }

  /**
   * Light haptic bump for general button presses, card clicks
   */
  public light() {
    if (!this.enabled) return;
    if (this.canVibrate()) {
      navigator.vibrate(15);
    }
  }

  /**
   * Medium haptic feedback for Tasbih counts, refresh actions, bookmarking
   */
  public medium() {
    if (!this.enabled) return;
    if (this.canVibrate()) {
      navigator.vibrate(28);
    }
  }

  /**
   * Heavy feedback for resets, major actions
   */
  public heavy() {
    if (!this.enabled) return;
    if (this.canVibrate()) {
      navigator.vibrate(55);
    }
  }

  /**
   * Rhythmic pulse for completing a target (e.g. 33 Dhikr complete, prayer time, bookmark saved)
   */
  public success() {
    if (!this.enabled) return;
    if (this.canVibrate()) {
      navigator.vibrate([20, 40, 20, 40, 35]);
    }
    this.playSyntheticClick(800, 0.05);
  }

  /**
   * Warning vibration pattern
   */
  public warning() {
    if (!this.enabled) return;
    if (this.canVibrate()) {
      navigator.vibrate([40, 60, 40]);
    }
  }

  /**
   * Plays a subtle, pleasant synthetic tactile audio click as fallback/accent
   */
  private playSyntheticClick(freq = 600, duration = 0.02) {
    try {
      if (!this.audioCtx) {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextClass) {
          this.audioCtx = new AudioContextClass();
        }
      }
      if (this.audioCtx && this.audioCtx.state === 'running') {
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.audioCtx.currentTime);
        gain.gain.setValueAtTime(0.015, this.audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.audioCtx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.audioCtx.destination);

        osc.start();
        osc.stop(this.audioCtx.currentTime + duration);
      }
    } catch {
      // Audio context might be restricted before user gesture
    }
  }
}

export const haptics = new HapticsService();

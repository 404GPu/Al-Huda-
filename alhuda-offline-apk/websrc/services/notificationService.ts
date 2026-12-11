import { PrayerTimes } from '../types';
import { haptics } from './haptics';

export interface PrayerAlertSettings {
  Fajr: boolean;
  Sunrise: boolean;
  Dhuhr: boolean;
  Asr: boolean;
  Maghrib: boolean;
  Isha: boolean;
}

export interface AdhkarAlertSettings {
  morning: boolean;
  evening: boolean;
  morningTiming: 'after_fajr' | 'at_sunrise' | 'fixed_0700';
  eveningTiming: 'after_asr' | 'at_maghrib' | 'fixed_1730';
}

export const DEFAULT_PRAYER_ALERTS: PrayerAlertSettings = {
  Fajr: true,
  Sunrise: false,
  Dhuhr: true,
  Asr: true,
  Maghrib: true,
  Isha: true,
};

export const DEFAULT_ADHKAR_ALERTS: AdhkarAlertSettings = {
  morning: true,
  evening: true,
  morningTiming: 'after_fajr',
  eveningTiming: 'after_asr',
};

class NotificationService {
  private alerts: PrayerAlertSettings;
  private adhkarAlerts: AdhkarAlertSettings;
  private offsetMinutes: number; // e.g. 0 = At prayer time, 10 = 10 mins before
  private playSound: boolean;
  private checkInterval: NodeJS.Timeout | null = null;
  private lastTriggered: Record<string, string> = {}; // { "Fajr-2026-08-08": "triggered" }

  constructor() {
    this.alerts = this.loadAlertSettings();
    this.adhkarAlerts = this.loadAdhkarAlertSettings();
    this.offsetMinutes = Number(localStorage.getItem('nur_alert_offset')) || 0;
    this.playSound = localStorage.getItem('nur_alert_sound') !== 'false';
  }

  private loadAlertSettings(): PrayerAlertSettings {
    const saved = localStorage.getItem('nur_prayer_alerts');
    if (saved) {
      try {
        return { ...DEFAULT_PRAYER_ALERTS, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return { ...DEFAULT_PRAYER_ALERTS };
  }

  private loadAdhkarAlertSettings(): AdhkarAlertSettings {
    const saved = localStorage.getItem('nur_adhkar_alerts');
    if (saved) {
      try {
        return { ...DEFAULT_ADHKAR_ALERTS, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return { ...DEFAULT_ADHKAR_ALERTS };
  }

  public getAlertSettings(): PrayerAlertSettings {
    return { ...this.alerts };
  }

  public setAlertSetting(prayer: keyof PrayerAlertSettings, enabled: boolean) {
    this.alerts[prayer] = enabled;
    localStorage.setItem('nur_prayer_alerts', JSON.stringify(this.alerts));
  }

  public setAllAlertSettings(settings: PrayerAlertSettings) {
    this.alerts = { ...settings };
    localStorage.setItem('nur_prayer_alerts', JSON.stringify(this.alerts));
  }

  public getAdhkarAlertSettings(): AdhkarAlertSettings {
    return { ...this.adhkarAlerts };
  }

  public setAdhkarAlertSettings(settings: AdhkarAlertSettings) {
    this.adhkarAlerts = { ...settings };
    localStorage.setItem('nur_adhkar_alerts', JSON.stringify(this.adhkarAlerts));
  }

  public getOffsetMinutes(): number {
    return this.offsetMinutes;
  }

  public setOffsetMinutes(mins: number) {
    this.offsetMinutes = mins;
    localStorage.setItem('nur_alert_offset', mins.toString());
  }

  public isSoundEnabled(): boolean {
    return this.playSound;
  }

  public setSoundEnabled(enabled: boolean) {
    this.playSound = enabled;
    localStorage.setItem('nur_alert_sound', enabled.toString());
  }

  public isSupported(): boolean {
    return typeof window !== 'undefined' && 'Notification' in window;
  }

  public getPermissionStatus(): NotificationPermission | 'unsupported' {
    if (!this.isSupported()) return 'unsupported';
    return Notification.permission;
  }

  public async requestPermission(): Promise<boolean> {
    if (!this.isSupported()) return false;
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        haptics.success();
        this.playNotificationChime();
        return true;
      }
    } catch (e) {
      console.error('Failed to request notification permission:', e);
    }
    return false;
  }

  public playNotificationChime() {
    if (!this.playSound) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.3); // E5
      osc.frequency.exponentialRampToValueAtTime(783.99, ctx.currentTime + 0.6); // G5

      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 1.2);
    } catch (e) {
      console.warn('Audio context playback failed:', e);
    }
  }

  public sendNotification(title: string, options?: NotificationOptions) {
    if (this.getPermissionStatus() === 'granted') {
      try {
        const notif = new Notification(title, {
          icon: '/favicon.ico',
          badge: '/favicon.ico',
          tag: 'nur-prayer-alert',
          renotify: true,
          ...options,
        });

        notif.onclick = () => {
          window.focus();
        };

        haptics.heavy();
        this.playNotificationChime();
      } catch (e) {
        console.error('Error creating browser notification:', e);
      }
    }
  }

  public sendTestNotification() {
    this.sendNotification('🕌 Nur Companion Test Alert', {
      body: 'Notifications are working! You will receive alerts for your scheduled prayer times.',
      silent: false,
    });
  }

  public sendTestAdhkarNotification(type: 'Morning' | 'Evening') {
    if (type === 'Morning') {
      this.sendNotification('🌅 Morning Adhkar Reminder', {
        body: 'Begin your day with morning remembrance & divine protection. Tap to open Daily Adhkar.',
        silent: false,
      });
    } else {
      this.sendNotification('🌙 Evening Adhkar Reminder', {
        body: 'Recite your evening remembrances for peace & refuge as night approaches. Tap to view.',
        silent: false,
      });
    }
  }

  public startPrayerScheduler(prayers: PrayerTimes | null, locationName?: string) {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }

    if (!prayers) return;

    // Run check every 15 seconds
    this.checkInterval = setInterval(() => {
      this.checkPrayerTimes(prayers, locationName);
    }, 15000);

    // Initial immediate check
    this.checkPrayerTimes(prayers, locationName);
  }

  private checkPrayerTimes(prayers: PrayerTimes, locationName?: string) {
    if (this.getPermissionStatus() !== 'granted') return;

    const globalNotificationsEnabled = localStorage.getItem('nur_notifications') === 'true';
    if (!globalNotificationsEnabled) return;

    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const targetPrayers: (keyof PrayerAlertSettings)[] = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

    targetPrayers.forEach((pName) => {
      if (!this.alerts[pName]) return;

      const timeStr = prayers[pName];
      if (!timeStr) return;

      // Parse timeStr (format: "HH:MM")
      const [hours, minutes] = timeStr.split(':').map(Number);
      const prayerDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes, 0);

      // Apply offset if configured
      const alertDate = new Date(prayerDate.getTime() - this.offsetMinutes * 60 * 1000);

      const diffMs = now.getTime() - alertDate.getTime();
      const diffSec = diffMs / 1000;

      // If current time is within 0 to 45 seconds after the scheduled alert time
      if (diffSec >= 0 && diffSec <= 45) {
        const alertKey = `${pName}-${todayStr}-${this.offsetMinutes}`;
        if (!this.lastTriggered[alertKey]) {
          this.lastTriggered[alertKey] = 'triggered';

          const locText = locationName ? ` in ${locationName}` : '';
          const bodyText = this.offsetMinutes > 0
            ? `${pName} prayer is in ${this.offsetMinutes} minutes${locText}. (${timeStr})`
            : `It is now time for ${pName} prayer${locText}. (${timeStr})`;

          this.sendNotification(`🕌 Time for ${pName} Prayer`, {
            body: bodyText,
            requireInteraction: true,
          });
        }
      }
    });

    this.checkAdhkarAlerts(prayers, now, todayStr);
  }

  private checkAdhkarAlerts(prayers: PrayerTimes, now: Date, todayStr: string) {
    // 1. Morning Adhkar
    if (this.adhkarAlerts.morning) {
      let targetTimeStr = '07:00';
      if (this.adhkarAlerts.morningTiming === 'after_fajr' && prayers.Fajr) {
        const [h, m] = prayers.Fajr.split(':').map(Number);
        const fDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m + 20, 0);
        targetTimeStr = `${fDate.getHours().toString().padStart(2, '0')}:${fDate.getMinutes().toString().padStart(2, '0')}`;
      } else if (this.adhkarAlerts.morningTiming === 'at_sunrise' && prayers.Sunrise) {
        targetTimeStr = prayers.Sunrise;
      }

      const [h, m] = targetTimeStr.split(':').map(Number);
      const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
      const diffSec = (now.getTime() - targetDate.getTime()) / 1000;

      if (diffSec >= 0 && diffSec <= 45) {
        const key = `morning-adhkar-${todayStr}`;
        if (!this.lastTriggered[key]) {
          this.lastTriggered[key] = 'triggered';
          this.sendNotification('🌅 Morning Adhkar Reminder', {
            body: 'Begin your day with morning remembrance & divine protection. Tap to open Daily Adhkar.',
            requireInteraction: true,
          });
        }
      }
    }

    // 2. Evening Adhkar
    if (this.adhkarAlerts.evening) {
      let targetTimeStr = '17:30';
      if (this.adhkarAlerts.eveningTiming === 'after_asr' && prayers.Asr) {
        const [h, m] = prayers.Asr.split(':').map(Number);
        const aDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m + 20, 0);
        targetTimeStr = `${aDate.getHours().toString().padStart(2, '0')}:${aDate.getMinutes().toString().padStart(2, '0')}`;
      } else if (this.adhkarAlerts.eveningTiming === 'at_maghrib' && prayers.Maghrib) {
        targetTimeStr = prayers.Maghrib;
      }

      const [h, m] = targetTimeStr.split(':').map(Number);
      const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, m, 0);
      const diffSec = (now.getTime() - targetDate.getTime()) / 1000;

      if (diffSec >= 0 && diffSec <= 45) {
        const key = `evening-adhkar-${todayStr}`;
        if (!this.lastTriggered[key]) {
          this.lastTriggered[key] = 'triggered';
          this.sendNotification('🌙 Evening Adhkar Reminder', {
            body: 'Recite your evening remembrances for peace & refuge as night approaches. Tap to view.',
            requireInteraction: true,
          });
        }
      }
    }
  }

  public stopPrayerScheduler() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }
}

export const notificationService = new NotificationService();

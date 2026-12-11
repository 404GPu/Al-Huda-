
import React, { useState, useEffect } from 'react';
import { useTheme } from '../ThemeContext';
import { haptics } from '../services/haptics';
import { notificationService, PrayerAlertSettings, AdhkarAlertSettings } from '../services/notificationService';

const CALCULATION_METHODS = [
  { id: 1, name: "University of Islamic Sciences, Karachi" },
  { id: 2, name: "Islamic Society of North America (ISNA)" },
  { id: 3, name: "Muslim World League (MWL)" },
  { id: 4, name: "Umm Al-Qura University, Makkah" },
  { id: 5, name: "Egyptian General Authority of Survey" },
  { id: 8, name: "Gulf Region" },
  { id: 11, name: "Majlis Ugama Islam Singapura, Singapore" },
  { id: 13, name: "Diyanet İşleri Başkanlığı, Turkey" },
];

const Settings: React.FC = () => {
  const { theme, setTheme } = useTheme();
  const [method, setMethod] = useState(Number(localStorage.getItem('nur_calc_method')) || 2);
  const [timeFormat, setTimeFormat] = useState(localStorage.getItem('nur_time_format') || '12h');
  const [notifications, setNotifications] = useState(localStorage.getItem('nur_notifications') === 'true');
  const [prayerAlerts, setPrayerAlerts] = useState<PrayerAlertSettings>(notificationService.getAlertSettings());
  const [adhkarAlerts, setAdhkarAlerts] = useState<AdhkarAlertSettings>(notificationService.getAdhkarAlertSettings());
  const [alertOffset, setAlertOffset] = useState<number>(notificationService.getOffsetMinutes());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(notificationService.isSoundEnabled());
  const [permissionStatus, setPermissionStatus] = useState<string>(notificationService.getPermissionStatus());
  const [hapticEnabled, setHapticEnabled] = useState(haptics.isEnabled());
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    setPermissionStatus(notificationService.getPermissionStatus());
  }, []);

  const handleRequestPermission = async () => {
    const granted = await notificationService.requestPermission();
    setPermissionStatus(notificationService.getPermissionStatus());
    if (granted) {
      setNotifications(true);
    }
  };

  const togglePrayerAlert = (prayer: keyof PrayerAlertSettings) => {
    const updated = { ...prayerAlerts, [prayer]: !prayerAlerts[prayer] };
    setPrayerAlerts(updated);
    notificationService.setAllAlertSettings(updated);
    haptics.selection();
  };

  const updateAdhkarAlerts = (newSettings: Partial<AdhkarAlertSettings>) => {
    const updated = { ...adhkarAlerts, ...newSettings };
    setAdhkarAlerts(updated);
    notificationService.setAdhkarAlertSettings(updated);
    haptics.selection();
  };

  const saveSettings = () => {
    localStorage.setItem('nur_calc_method', method.toString());
    localStorage.setItem('nur_time_format', timeFormat);
    localStorage.setItem('nur_notifications', notifications.toString());
    notificationService.setAllAlertSettings(prayerAlerts);
    notificationService.setAdhkarAlertSettings(adhkarAlerts);
    notificationService.setOffsetMinutes(alertOffset);
    notificationService.setSoundEnabled(soundEnabled);
    haptics.setEnabled(hapticEnabled);
    haptics.success();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const toggleHapticsSetting = () => {
    const next = !hapticEnabled;
    setHapticEnabled(next);
    haptics.setEnabled(next);
    if (next) {
      haptics.medium();
    }
  };

  const clearData = (key: string, label: string) => {
    haptics.warning();
    if (window.confirm(`Are you sure you want to clear your ${label}?`)) {
      localStorage.removeItem(key);
      haptics.heavy();
      alert(`${label} cleared successfully.`);
    }
  };

  return (
    <div className="animate-fadeIn max-w-2xl mx-auto space-y-6 pb-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100">Settings</h2>
          <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">Configure layout, reading modes, and location methods.</p>
        </div>
        {savedSuccess && (
          <div className="bg-emerald-500 text-white px-4 py-2 rounded-full text-xs font-bold animate-bounce shadow-lg">
            Saved Preferences!
          </div>
        )}
      </div>

      {/* Appearance & Night Reading Mode Section */}
      <section className="ios-glass ios-card p-6 border border-white/60 dark:border-white/10 shadow-xl space-y-5">
        <div className="flex items-center gap-3 border-b border-stone-200/40 dark:border-white/5 pb-4">
          <div className="w-9 h-9 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center font-bold">
            <i className="fa-solid fa-moon"></i>
          </div>
          <div>
            <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">Appearance & Theme</h3>
            <p className="text-[11px] text-stone-400 dark:text-stone-400 font-medium">Optimized for daytime study and OLED night reading</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Light Mode Card */}
          <button
            onClick={() => setTheme('light')}
            className={`p-5 rounded-2xl border transition-all flex flex-col items-start gap-3 text-left active:scale-95 ${
              theme === 'light'
                ? 'border-emerald-500 bg-emerald-500/10 shadow-md ring-2 ring-emerald-500/30'
                : 'border-white/40 dark:border-white/5 bg-white/40 dark:bg-stone-900/40 hover:bg-white/60'
            }`}
          >
            <div className="flex justify-between items-center w-full">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-500 flex items-center justify-center font-bold">
                <i className="fa-solid fa-sun text-base"></i>
              </div>
              {theme === 'light' && (
                <span className="text-[9px] font-extrabold bg-emerald-600 text-white px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Active
                </span>
              )}
            </div>
            <div>
              <p className="font-extrabold text-stone-900 dark:text-stone-100">Daylight Theme</p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Clean, bright layout for daylight study.</p>
            </div>
          </button>

          {/* Night Reading Mode Card */}
          <button
            onClick={() => setTheme('night')}
            className={`p-5 rounded-2xl border transition-all flex flex-col items-start gap-3 text-left active:scale-95 ${
              theme === 'night'
                ? 'border-amber-400 bg-stone-950/90 shadow-md text-amber-300 ring-2 ring-amber-400/30'
                : 'border-white/40 dark:border-white/5 bg-white/40 dark:bg-stone-900/40 hover:bg-stone-900/60'
            }`}
          >
            <div className="flex justify-between items-center w-full">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center font-bold">
                <i className="fa-solid fa-moon text-base"></i>
              </div>
              {theme === 'night' && (
                <span className="text-[9px] font-extrabold bg-amber-400 text-stone-950 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Active
                </span>
              )}
            </div>
            <div>
              <p className="font-extrabold text-stone-800 dark:text-amber-200">Night Sanctuary</p>
              <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-0.5">Deep OLED dark tones designed to protect eyes during late-night recitation.</p>
            </div>
          </button>
        </div>
      </section>

      {/* Prayer Settings */}
      <section className="ios-glass ios-card p-6 border border-white/60 dark:border-white/10 shadow-xl space-y-5">
        <div className="flex items-center gap-3 border-b border-stone-200/40 dark:border-white/5 pb-4">
          <div className="w-9 h-9 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center font-bold">
            <i className="fa-solid fa-clock"></i>
          </div>
          <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">Prayer & Time</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-[10px] font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-widest mb-2">Calculation Method</label>
            <select 
              value={method}
              onChange={(e) => setMethod(Number(e.target.value))}
              className="w-full bg-white/80 dark:bg-stone-900/80 border border-white/60 dark:border-white/10 rounded-2xl px-4 py-3 text-sm text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {CALCULATION_METHODS.map(m => (
                <option key={m.id} value={m.id} className="bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100">{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-widest mb-2">Time Format</label>
            <div className="flex gap-3">
              {['12h', '24h'].map(format => (
                <button
                  key={format}
                  onClick={() => setTimeFormat(format)}
                  className={`flex-1 py-3 rounded-2xl font-bold transition-all border text-sm active:scale-95 ${
                    timeFormat === format 
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md' 
                      : 'bg-white/60 dark:bg-white/5 border-white/40 dark:border-white/10 text-stone-600 dark:text-stone-300'
                  }`}
                >
                  {format === '12h' ? '12-Hour (AM/PM)' : '24-Hour'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Haptics & Tactile Feedback */}
      <section className="ios-glass ios-card p-6 border border-white/60 dark:border-white/10 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center font-bold">
              <i className="fa-solid fa-hand-pointer"></i>
            </div>
            <div>
              <p className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">Haptic Tactile Feedback</p>
              <p className="text-[11px] text-stone-400 dark:text-stone-400">Physical vibration for buttons, dhikr counts, & bookmarks.</p>
            </div>
          </div>
          <button 
            onClick={toggleHapticsSetting}
            className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${hapticEnabled ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-800'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${hapticEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>

        {hapticEnabled && (
          <div className="pt-2 border-t border-stone-200/40 dark:border-white/5 flex items-center justify-between">
            <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">Test vibration response:</span>
            <button
              onClick={() => haptics.success()}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600/10 text-emerald-700 dark:text-amber-400 border border-emerald-500/20 text-xs font-bold active:scale-95 transition-transform"
            >
              <i className="fa-solid fa-vibrate mr-1.5"></i>
              Test Pulse
            </button>
          </div>
        )}
      </section>

      {/* Notifications */}
      <section className="ios-glass ios-card p-6 border border-white/60 dark:border-white/10 shadow-xl space-y-5">
        <div className="flex items-center justify-between border-b border-stone-200/40 dark:border-white/5 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-amber-500/10 text-amber-500 rounded-xl flex items-center justify-center font-bold">
              <i className="fa-solid fa-bell"></i>
            </div>
            <div>
              <p className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">Prayer Notifications & Alerts</p>
              <p className="text-[11px] text-stone-400 dark:text-stone-400">Receive alerts when prayer times are approaching or due.</p>
            </div>
          </div>
          <button 
            onClick={() => {
              haptics.selection();
              const next = !notifications;
              setNotifications(next);
              if (next && permissionStatus !== 'granted') {
                handleRequestPermission();
              }
            }}
            className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${notifications ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-800'}`}
          >
            <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${notifications ? 'translate-x-6' : 'translate-x-0'}`}></div>
          </button>
        </div>

        {/* Browser Permission Banner & Test Button */}
        <div className="p-4 rounded-2xl bg-stone-100 dark:bg-stone-900/60 border border-stone-200/60 dark:border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${permissionStatus === 'granted' ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50' : 'bg-amber-500 animate-pulse'}`}></div>
            <div>
              <span className="text-xs font-bold text-stone-800 dark:text-stone-200">
                Browser Permission: {permissionStatus === 'granted' ? 'Enabled' : permissionStatus === 'denied' ? 'Blocked in Browser' : 'Action Required'}
              </span>
              <p className="text-[11px] text-stone-500 dark:text-stone-400">
                {permissionStatus === 'granted' 
                  ? 'Push notifications are active and ready.' 
                  : 'Grant browser permission to receive prayer time popups.'}
              </p>
            </div>
          </div>

          {permissionStatus === 'granted' ? (
            <button
              onClick={() => {
                haptics.medium();
                notificationService.sendTestNotification();
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-amber-400 border border-emerald-500/20 text-xs font-bold hover:bg-emerald-500/20 transition-colors self-start sm:self-auto"
            >
              <i className="fa-solid fa-paper-plane mr-1.5"></i>
              Test Notification
            </button>
          ) : (
            <button
              onClick={handleRequestPermission}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition-colors shadow-sm self-start sm:self-auto"
            >
              <i className="fa-solid fa-shield-check mr-1.5"></i>
              Enable Browser Push
            </button>
          )}
        </div>

        {notifications && (
          <>
            {/* Specific Prayer Toggles */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-extrabold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                Select Prayers to Notify
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {[
                  { id: 'Fajr', label: 'Fajr', icon: 'fa-sun-rising' },
                  { id: 'Sunrise', label: 'Sunrise', icon: 'fa-sun' },
                  { id: 'Dhuhr', label: 'Dhuhr', icon: 'fa-sun-bright' },
                  { id: 'Asr', label: 'Asr', icon: 'fa-cloud-sun' },
                  { id: 'Maghrib', label: 'Maghrib', icon: 'fa-sun-sunset' },
                  { id: 'Isha', label: 'Isha', icon: 'fa-moon' },
                ].map((item) => {
                  const isKey = item.id as keyof PrayerAlertSettings;
                  const isEnabled = prayerAlerts[isKey];
                  return (
                    <button
                      key={item.id}
                      onClick={() => togglePrayerAlert(isKey)}
                      className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between active:scale-95 ${
                        isEnabled
                          ? 'border-emerald-500 bg-emerald-500/10 dark:bg-amber-400/10 shadow-sm'
                          : 'border-stone-200/60 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/30 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <i className={`fa-solid ${item.icon} text-xs ${isEnabled ? 'text-emerald-600 dark:text-amber-400' : 'text-stone-400'}`}></i>
                        <span className={`text-xs font-bold ${isEnabled ? 'text-stone-900 dark:text-stone-100' : 'text-stone-500'}`}>
                          {item.label}
                        </span>
                      </div>
                      <div className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        isEnabled ? 'bg-emerald-600 dark:bg-amber-400 text-white dark:text-stone-950' : 'bg-stone-200 dark:bg-stone-800 text-transparent'
                      }`}>
                        <i className="fa-solid fa-check"></i>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Alert Timing Offset */}
            <div className="space-y-3 pt-3 border-t border-stone-200/40 dark:border-white/5">
              <div className="flex justify-between items-center">
                <div>
                  <span className="text-xs font-extrabold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                    Alert Timing Offset
                  </span>
                  <p className="text-[11px] text-stone-500 dark:text-stone-400">Trigger notification in advance of prayer time.</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {[
                  { value: 0, label: 'At Prayer Time' },
                  { value: 5, label: '5 mins before' },
                  { value: 10, label: '10 mins before' },
                  { value: 15, label: '15 mins before' },
                  { value: 30, label: '30 mins before' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setAlertOffset(opt.value);
                      notificationService.setOffsetMinutes(opt.value);
                      haptics.selection();
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                      alertOffset === opt.value
                        ? 'bg-amber-500 text-white shadow-sm'
                        : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Morning & Evening Adhkar Reminders */}
            <div className="space-y-4 pt-4 border-t border-stone-200/40 dark:border-white/5">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-stone-400 dark:text-stone-500 block">
                  Daily Adhkar & Remembrance Alerts
                </span>
                <p className="text-[11px] text-stone-500 dark:text-stone-400">Receive reminders for morning and evening Adhkar.</p>
              </div>

              <div className="space-y-3">
                {/* Morning Adhkar */}
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center text-xs font-bold">
                        <i className="fa-solid fa-sun"></i>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Morning Adhkar Alert</p>
                        <p className="text-[10px] text-stone-400">Remembrance for protection and morning blessings</p>
                      </div>
                    </div>
                    <button
                      onClick={() => updateAdhkarAlerts({ morning: !adhkarAlerts.morning })}
                      className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${adhkarAlerts.morning ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-800'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${adhkarAlerts.morning ? 'translate-x-5' : 'translate-x-0'}`}></div>
                    </button>
                  </div>

                  {adhkarAlerts.morning && (
                    <div className="pt-2 border-t border-stone-200/40 dark:border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'after_fajr', label: '20m after Fajr' },
                          { id: 'at_sunrise', label: 'At Sunrise' },
                          { id: 'fixed_0700', label: 'Fixed 07:00 AM' },
                        ].map((t) => (
                          <button
                            key={t.id}
                            onClick={() => updateAdhkarAlerts({ morningTiming: t.id as any })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                              adhkarAlerts.morningTiming === t.id
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-300 dark:hover:bg-stone-700'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {permissionStatus === 'granted' && (
                        <button
                          onClick={() => {
                            haptics.selection();
                            notificationService.sendTestAdhkarNotification('Morning');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20 text-[11px] font-bold hover:bg-amber-500/20 transition-colors self-start sm:self-auto"
                        >
                          <i className="fa-solid fa-paper-plane mr-1"></i> Test
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Evening Adhkar */}
                <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-900/40 border border-stone-200/60 dark:border-stone-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-500 dark:text-indigo-400 flex items-center justify-center text-xs font-bold">
                        <i className="fa-solid fa-moon"></i>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-stone-800 dark:text-stone-200">Evening Adhkar Alert</p>
                        <p className="text-[10px] text-stone-400">Remembrance for peace & refuge as night falls</p>
                      </div>
                    </div>
                    <button
                      onClick={() => updateAdhkarAlerts({ evening: !adhkarAlerts.evening })}
                      className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${adhkarAlerts.evening ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-800'}`}
                    >
                      <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${adhkarAlerts.evening ? 'translate-x-5' : 'translate-x-0'}`}></div>
                    </button>
                  </div>

                  {adhkarAlerts.evening && (
                    <div className="pt-2 border-t border-stone-200/40 dark:border-stone-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {[
                          { id: 'after_asr', label: '20m after Asr' },
                          { id: 'at_maghrib', label: 'At Maghrib' },
                          { id: 'fixed_1730', label: 'Fixed 05:30 PM' },
                        ].map((t) => (
                          <button
                            key={t.id}
                            onClick={() => updateAdhkarAlerts({ eveningTiming: t.id as any })}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                              adhkarAlerts.eveningTiming === t.id
                                ? 'bg-indigo-600 dark:bg-indigo-500 text-white shadow-xs'
                                : 'bg-stone-200/70 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-300 dark:hover:bg-stone-700'
                            }`}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {permissionStatus === 'granted' && (
                        <button
                          onClick={() => {
                            haptics.selection();
                            notificationService.sendTestAdhkarNotification('Evening');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-400 border border-indigo-500/20 text-[11px] font-bold hover:bg-indigo-500/20 transition-colors self-start sm:self-auto"
                        >
                          <i className="fa-solid fa-paper-plane mr-1"></i> Test
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Audio Chime Toggle */}
            <div className="flex items-center justify-between pt-3 border-t border-stone-200/40 dark:border-white/5">
              <div>
                <p className="font-bold text-stone-800 dark:text-stone-200 text-xs">Play Alert Audio Chime</p>
                <p className="text-[10px] text-stone-400">Play a gentle melodic tone when the notification fires.</p>
              </div>
              <button
                onClick={() => {
                  const next = !soundEnabled;
                  setSoundEnabled(next);
                  notificationService.setSoundEnabled(next);
                  if (next) notificationService.playNotificationChime();
                  haptics.selection();
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${soundEnabled ? 'bg-emerald-500' : 'bg-stone-300 dark:bg-stone-800'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${soundEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
              </button>
            </div>
          </>
        )}
      </section>

      {/* Data Management */}
      <section className="ios-glass ios-card p-6 border border-white/60 dark:border-white/10 shadow-xl space-y-4">
        <div className="flex items-center gap-3 border-b border-stone-200/40 dark:border-white/5 pb-4">
          <div className="w-9 h-9 bg-red-500/10 text-red-500 rounded-xl flex items-center justify-center font-bold">
            <i className="fa-solid fa-trash-can"></i>
          </div>
          <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-base">Data & Storage</h3>
        </div>
        <div className="space-y-3">
          <button 
            onClick={() => clearData('nur_bookmarks', 'Quran Bookmarks')}
            className="w-full flex items-center justify-between p-4 bg-white/40 dark:bg-white/5 rounded-2xl hover:bg-white/60 dark:hover:bg-white/10 transition-colors group"
          >
            <span className="text-xs font-bold text-stone-700 dark:text-stone-300">Clear Quran Bookmarks</span>
            <i className="fa-solid fa-chevron-right text-xs text-stone-400 group-hover:text-red-500 transition-colors"></i>
          </button>
          <button 
            onClick={() => {
              if (window.confirm("This will clear all settings, bookmarks, and custom data. Continue?")) {
                localStorage.clear();
                window.location.reload();
              }
            }}
            className="w-full flex items-center justify-between p-4 bg-red-500/10 rounded-2xl hover:bg-red-500/20 transition-colors group"
          >
            <span className="text-xs font-bold text-red-600 dark:text-red-400">Reset Application Data</span>
            <i className="fa-solid fa-triangle-exclamation text-xs text-red-500"></i>
          </button>
        </div>
      </section>

      {/* Save Button */}
      <div className="sticky bottom-20 md:static pt-2">
        <button
          onClick={saveSettings}
          className="w-full bg-emerald-600 text-white py-4 rounded-full font-extrabold text-base shadow-2xl shadow-emerald-600/30 hover:bg-emerald-700 transition-all active:scale-95"
        >
          Save All Settings
        </button>
      </div>

      <div className="text-center pt-2">
        <p className="text-[10px] font-extrabold text-stone-400 dark:text-stone-500 uppercase tracking-[0.3em]">Nur Companion v1.2.0</p>
      </div>
    </div>
  );
};

export default Settings;

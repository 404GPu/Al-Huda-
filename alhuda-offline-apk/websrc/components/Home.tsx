
import React, { useState, useEffect } from 'react';
import { PrayerTimes, View } from '../types';
import { getDailyInspiration } from '../services/geminiService';
import { DailyHadeeth } from './DailyHadeeth';
import { DailyDhikr } from './DailyDhikr';
import { useLongPress } from '../hooks/useLongPress';
import { haptics } from '../services/haptics';
import { notificationService } from '../services/notificationService';

const PrayerCardItem: React.FC<{
  name: string;
  time: string;
  formattedTime: string;
  isNext: boolean;
  icon: string;
  onLongPress: (name: string, time: string) => void;
}> = ({ name, time, formattedTime, isNext, icon, onLongPress }) => {
  const lp = useLongPress({
    onLongPress: () => onLongPress(name, formattedTime),
    ms: 500
  });

  return (
    <div 
      {...lp}
      className={`nur-card nur-card-hover p-5 flex flex-col items-center text-center relative overflow-hidden select-none cursor-pointer ${
        isNext 
          ? 'border-emerald-500 dark:border-amber-400 ring-2 ring-emerald-500/20 bg-emerald-500/10 dark:bg-amber-400/10' 
          : ''
      }`}
    >
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-2.5 transition-transform ${
        isNext 
          ? 'bg-emerald-600 dark:bg-amber-400 text-white dark:text-stone-950 shadow-sm' 
          : 'bg-stone-100 dark:bg-white/5 text-stone-500 dark:text-stone-400'
      }`}>
        <i className={`fa-solid ${icon} text-base`}></i>
      </div>
      <p className="text-[11px] text-stone-400 dark:text-stone-400 font-bold uppercase tracking-wider mb-0.5">{name}</p>
      <p className="text-base font-extrabold tracking-tight text-stone-900 dark:text-stone-100">{formattedTime}</p>
      {isNext && (
        <span className="mt-2.5 text-[9px] bg-emerald-600 dark:bg-amber-400 text-white dark:text-stone-950 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm">
          Up Next
        </span>
      )}
    </div>
  );
};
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

interface HomeProps {
  onNavigate: (view: View) => void;
}

interface Inspiration {
  source: string;
  arabic: string;
  translation: string;
  reflection: string;
  theme: string;
}

const Home: React.FC<HomeProps> = ({ onNavigate }) => {
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [city, setCity] = useState<string>(localStorage.getItem('nur_city') || "");
  const [country, setCountry] = useState<string>(localStorage.getItem('nur_country') || "");
  const [isSearching, setIsSearching] = useState(false);
  
  const [prayers, setPrayers] = useState<PrayerTimes | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [hijriDate, setHijriDate] = useState<string>("");
  const [nextPrayer, setNextPrayer] = useState<{ name: string; time: string; diff: string } | null>(null);
  
  const settings = {
    method: Number(localStorage.getItem('nur_calc_method')) || 2,
    timeFormat: localStorage.getItem('nur_time_format') || '12h',
    notificationsEnabled: localStorage.getItem('nur_notifications') === 'true'
  };
  
  const [inspiration, setInspiration] = useState<Inspiration | null>(null);
  const [loadingInspiration, setLoadingInspiration] = useState(true);
  const [longPressPrayer, setLongPressPrayer] = useState<{ name: string; time: string } | null>(null);
  const [showInspirationModal, setShowInspirationModal] = useState(false);

  const inspirationLongPress = useLongPress({
    onLongPress: () => {
      if (inspiration) {
        setShowInspirationModal(true);
      }
    },
    ms: 500
  });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch Daily Inspiration
  useEffect(() => {
    const fetchInspiration = async () => {
      const savedInspiration = localStorage.getItem('nur_daily_inspiration');
      const savedDate = localStorage.getItem('nur_daily_inspiration_date');
      const today = new Date().toDateString();

      if (savedInspiration && savedDate === today) {
        try {
          // Explicitly cast JSON.parse result to fix 'unknown' type errors
          setInspiration(JSON.parse(savedInspiration) as Inspiration);
        } catch (e) {
          console.error("Failed to parse saved inspiration", e);
        }
        setLoadingInspiration(false);
      } else {
        setLoadingInspiration(true);
        try {
          const data = await getDailyInspiration();
          if (data) {
            setInspiration(data as Inspiration);
            localStorage.setItem('nur_daily_inspiration', JSON.stringify(data));
            localStorage.setItem('nur_daily_inspiration_date', today);
          }
        } catch (error) {
          console.error("Failed to fetch daily inspiration:", error);
        } finally {
          setLoadingInspiration(false);
        }
      }
    };

    fetchInspiration();
  }, []);

  // Get Geolocation on first load if no manual city is set
  useEffect(() => {
    if (!city && !location) {
      if ('geolocation' in navigator) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          },
          (err) => {
            console.warn("Geolocation denied or unavailable, using fallback location:", err);
            // Default to London, UK as a fallback location so prayer times load
            setLocation({ lat: 51.5074, lng: -0.1278 });
          },
          { timeout: 8000 }
        );
      } else {
        setLocation({ lat: 51.5074, lng: -0.1278 });
      }
    }
  }, [city, location]);

  // Fetch Prayer Times
  useEffect(() => {
    let url = "";
    if (city && country) {
      url = `https://api.aladhan.com/v1/timingsByCity?city=${city}&country=${country}&method=${settings.method}`;
    } else if (location) {
      url = `https://api.aladhan.com/v1/timings?latitude=${location.lat}&longitude=${location.lng}&method=${settings.method}`;
    }

    if (url) {
      fetch(url)
        .then(res => res.json())
        .then(data => {
          if (data && data.data) {
            setPrayers(data.data.timings);
            setHijriDate(`${data.data.date.hijri.day} ${data.data.date.hijri.month.en} ${data.data.date.hijri.year}`);
            if (!city) {
              setCity(data.data.location?.city || "");
              setCountry(data.data.location?.country || "");
            }
          }
        });
    }
  }, [location, city, country, settings.method]);

  // Start notification scheduler for active prayers
  useEffect(() => {
    if (prayers) {
      notificationService.startPrayerScheduler(prayers, city);
    }
    return () => {
      notificationService.stopPrayerScheduler();
    };
  }, [prayers, city]);

  // Calculate Next Prayer
  useEffect(() => {
    if (!prayers) return;

    const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const now = new Date();
    let found = false;

    for (const name of prayerOrder) {
      const prayerTimeStr = prayers[name as keyof PrayerTimes];
      if (!prayerTimeStr) continue;

      const [hours, minutes] = prayerTimeStr.split(':').map(Number);
      const prayerDate = new Date();
      prayerDate.setHours(hours, minutes, 0, 0);

      if (prayerDate > now) {
        const diffMs = prayerDate.getTime() - now.getTime();
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const diffSecs = Math.floor((diffMs % (1000 * 60)) / 1000);
        
        let displayTime = prayerTimeStr;
        if (settings.timeFormat === '12h') {
          const [h, m] = displayTime.split(':').map(Number);
          const suffix = h >= 12 ? 'PM' : 'AM';
          const h12 = h % 12 || 12;
          displayTime = `${h12}:${m < 10 ? '0' + m : m} ${suffix}`;
        }

        setNextPrayer({
          name,
          time: displayTime,
          diff: `${diffHrs}h ${diffMins}m ${diffSecs}s`
        });
        
        if (diffMs < 1000 && settings.notificationsEnabled) {
          triggerNotification(name);
        }
        
        found = true;
        break;
      }
    }

    if (!found) {
      setNextPrayer({ name: 'Fajr', time: prayers.Fajr, diff: 'Tomorrow' });
    }
  }, [prayers, currentTime, settings.notificationsEnabled, settings.timeFormat]);

  const triggerNotification = (prayerName: string) => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      new Notification("Time for Prayer", {
        body: `It's time for ${prayerName}. May Allah accept your prayers.`,
        icon: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/svgs/solid/mosque.svg"
      });
    }
  };

  const handleManualSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newCity = formData.get('city') as string;
    const newCountry = formData.get('country') as string;
    if (newCity && newCountry) {
      setCity(newCity);
      setCountry(newCountry);
      localStorage.setItem('nur_city', newCity);
      localStorage.setItem('nur_country', newCountry);
      setIsSearching(false);
    }
  };

  const formatTime = (timeStr: string) => {
    if (settings.timeFormat === '24h') return timeStr;
    const [h, m] = timeStr.split(':').map(Number);
    const suffix = h >= 12 ? 'PM' : 'AM';
    const h12 = h % 12 || 12;
    return `${h12}:${m < 10 ? '0' + m : m} ${suffix}`;
  };

  const prayerIcons: Record<string, string> = {
    Fajr: 'fa-cloud-sun',
    Sunrise: 'fa-sun',
    Dhuhr: 'fa-sun-bright',
    Asr: 'fa-sun-haze',
    Maghrib: 'fa-moon',
    Isha: 'fa-star-and-crescent'
  };

  return (
    <div className="space-y-8 animate-fadeIn pb-6">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-950 p-7 md:p-10 text-white shadow-xl border border-emerald-800/50">
        {/* Background Decorative Pattern */}
        <div className="absolute inset-0 islamic-pattern opacity-30 mix-blend-overlay"></div>
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-400/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-amber-400/20 text-amber-300 rounded-full text-xs font-bold uppercase tracking-wider border border-amber-300/30">
                {hijriDate || 'Calculating Date...'}
              </span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mb-2">Assalamu Alaikum</h2>
            <div className="flex items-baseline gap-2.5 mb-5">
              <p className="text-5xl md:text-6xl font-light tracking-tight font-mono text-amber-100">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: settings.timeFormat === '12h' })}
              </p>
              <span className="text-xl text-emerald-300/90 font-mono">{currentTime.toLocaleTimeString([], { second: '2-digit' })}</span>
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              <button 
                onClick={() => setIsSearching(!isSearching)}
                className="bg-white/10 hover:bg-white/20 transition-all px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border border-white/20 active:scale-95"
              >
                <i className="fa-solid fa-location-dot text-amber-400"></i>
                {city ? `${city}, ${country}` : 'Set Location'}
              </button>
              
              <button 
                onClick={() => onNavigate('settings')}
                className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all active:scale-95 ${
                  settings.notificationsEnabled 
                    ? 'bg-amber-500/90 border-amber-400 text-white shadow-md' 
                    : 'bg-white/10 border-white/20 text-emerald-100'
                }`}
              >
                <i className={`fa-solid ${settings.notificationsEnabled ? 'fa-bell text-amber-200' : 'fa-bell-slash'}`}></i>
                {settings.notificationsEnabled ? 'Alerts Active' : 'Alerts Disabled'}
              </button>
            </div>
          </div>

          {nextPrayer && (
            <div className="mt-2 md:mt-0 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 shadow-lg flex flex-col items-center min-w-[200px] text-center">
              <span className="text-amber-300 text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 bg-amber-400/20 rounded-full border border-amber-300/30 mb-2">
                Up Next
              </span>
              <h4 className="text-2xl font-extrabold tracking-tight">{nextPrayer.name}</h4>
              <p className="text-2xl font-light font-mono my-1.5">{nextPrayer.time}</p>
              <p className="text-emerald-200 font-mono text-xs font-bold bg-black/20 px-3 py-1 rounded-full border border-white/10">{nextPrayer.diff}</p>
            </div>
          )}
        </div>
        
        {isSearching && (
          <form onSubmit={handleManualSearch} className="mt-6 bg-white dark:bg-stone-900 p-5 rounded-2xl text-stone-900 dark:text-stone-100 shadow-xl flex flex-col md:flex-row gap-4 animate-slideDown relative z-20 border border-stone-200 dark:border-stone-800">
            <div className="flex-1">
              <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-1">City</label>
              <input name="city" required placeholder="e.g. London" className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm" />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-stone-500 dark:text-stone-400 uppercase tracking-wider mb-1">Country</label>
              <input name="country" required placeholder="e.g. UK" className="w-full px-4 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full md:w-auto bg-emerald-600 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition-colors shadow-md text-sm">Update Location</button>
            </div>
          </form>
        )}
      </section>

      {/* Prayer Times Grid */}
      <section>
        <div className="flex justify-between items-center mb-4 px-1">
          <h3 className="text-xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100">Today's Schedule</h3>
          <span className="text-xs text-emerald-600 dark:text-amber-400 font-bold bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 rounded-full border border-emerald-200/60 dark:border-emerald-800/60 cursor-pointer hover:scale-105 transition-transform" onClick={() => onNavigate('settings')}>
            {CALCULATION_METHODS.find(m => m.id === settings.method)?.name?.split(',')[0] || 'ISNA'}
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3.5">
          {prayers ? Object.entries(prayers).filter(([k]) => ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(k)).map(([name, time]) => (
            <PrayerCardItem
              key={name}
              name={name}
              time={time}
              formattedTime={formatTime(time)}
              isNext={nextPrayer?.name === name}
              icon={prayerIcons[name]}
              onLongPress={(pName, pTime) => setLongPressPrayer({ name: pName, time: pTime })}
            />
          )) : (
            [...Array(6)].map((_, i) => (
              <div key={i} className="nur-card h-32 rounded-2xl animate-pulse"></div>
            ))
          )}
        </div>
      </section>

      {/* Daily Motivation */}
      <section 
        {...inspirationLongPress}
        className="nur-card p-6 md:p-8 relative overflow-hidden shadow-md select-none cursor-pointer"
      >
        <div className="absolute top-2 right-3 text-[9px] text-stone-400 dark:text-stone-500 font-medium tracking-wide flex items-center gap-1 opacity-70">
          <i className="fa-solid fa-hand-pointer text-[8px]"></i>
          <span>Press & hold for menu</span>
        </div>
        {loadingInspiration ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-3">
            <i className="fa-solid fa-sparkles text-amber-500 animate-pulse text-3xl"></i>
            <p className="text-stone-600 dark:text-stone-300 font-medium text-sm animate-pulse">Gathering daily wisdom...</p>
          </div>
        ) : inspiration ? (
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-5">
               <span className="px-3 py-1 bg-amber-500/10 text-amber-700 dark:text-amber-300 border border-amber-500/20 rounded-full text-xs font-bold uppercase tracking-wider">
                 Daily Inspiration
               </span>
               <span className="text-stone-400 dark:text-stone-500 font-bold text-xs uppercase tracking-wider">
                 {inspiration.theme}
               </span>
            </div>
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="flex-1 space-y-5">
                <p className="text-3xl md:text-4xl font-quran text-stone-900 dark:text-[#fef3c7] leading-relaxed text-right md:text-left" dir="rtl">
                  {inspiration.arabic}
                </p>
                <div className="space-y-2">
                  <p className="text-stone-700 dark:text-stone-200 italic font-medium text-base md:text-lg">"{inspiration.translation}"</p>
                  <p className="text-emerald-700 dark:text-amber-400 text-xs font-bold uppercase tracking-widest">— {inspiration.source}</p>
                </div>
              </div>
              <div className="md:w-1/3 bg-stone-50 dark:bg-stone-800/60 p-5 rounded-2xl border border-stone-200/80 dark:border-white/5">
                <h5 className="text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wider mb-2 flex items-center gap-2">
                   <i className="fa-solid fa-lightbulb"></i> Reflection
                </h5>
                <p className="text-stone-600 dark:text-stone-300 text-xs leading-relaxed">
                  {inspiration.reflection}
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-6">
            <p className="text-stone-800 dark:text-stone-100 font-medium text-lg">"Allah does not burden a soul beyond that it can bear..."</p>
            <p className="text-stone-500 italic mt-2">- Surah Al-Baqarah 2:286</p>
          </div>
        )}
      </section>

      {/* Daily Hadeeth Section */}
      <section>
        <DailyHadeeth />
      </section>

      {/* Daily Dhikr / Adhkar Section */}
      <section>
        <DailyDhikr onNavigate={onNavigate} />
      </section>

      {/* Quick Links */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button 
          onClick={() => onNavigate('library')}
          className="nur-card nur-card-hover p-5 flex items-center gap-5 text-left active:scale-[0.98]"
        >
          <div className="w-14 h-14 bg-emerald-700 text-white rounded-2xl flex items-center justify-center shadow-md shadow-emerald-700/20">
             <i className="fa-solid fa-book-bookmark text-2xl"></i>
          </div>
          <div>
            <h4 className="font-extrabold text-lg text-stone-900 dark:text-stone-100 tracking-tight">Islamic Library</h4>
            <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Duas, 99 Names, Hadiths & Worship Guides.</p>
          </div>
        </button>

        <button 
          onClick={() => onNavigate('qibla')}
          className="nur-card nur-card-hover p-5 flex items-center gap-5 text-left active:scale-[0.98]"
        >
          <div className="w-14 h-14 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-md shadow-emerald-600/20">
             <i className="fa-solid fa-compass text-2xl"></i>
          </div>
          <div>
            <h4 className="font-extrabold text-lg text-stone-900 dark:text-stone-100 tracking-tight">Qibla Finder</h4>
            <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Real-time compass pointing directly to the Kaaba.</p>
          </div>
        </button>

        <button 
          onClick={() => onNavigate('tasbih')}
          className="nur-card nur-card-hover p-5 flex items-center gap-5 text-left active:scale-[0.98]"
        >
          <div className="w-14 h-14 bg-amber-500 text-white rounded-2xl flex items-center justify-center shadow-md shadow-amber-500/20">
             <i className="fa-solid fa-fingerprint text-2xl"></i>
          </div>
          <div>
            <h4 className="font-extrabold text-lg text-stone-900 dark:text-stone-100 tracking-tight">Digital Tasbih</h4>
            <p className="text-stone-500 dark:text-stone-400 text-xs mt-0.5">Tactile dhikr counter with customizable target limits.</p>
          </div>
        </button>
      </section>

      {/* Long Press Prayer Modal */}
      {longPressPrayer && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#152219] rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 transform transition-all animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-clock text-amber-500"></i>
                <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                  {longPressPrayer.name} Prayer
                </h4>
              </div>
              <button 
                onClick={() => {
                  haptics.selection();
                  setLongPressPrayer(null);
                }}
                className="w-7 h-7 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700"
              >
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>

            <div className="p-4 bg-emerald-500/10 dark:bg-stone-900/60 rounded-2xl border border-emerald-500/20 text-center">
              <p className="text-stone-500 dark:text-stone-400 text-[10px] font-bold uppercase tracking-wider mb-1">Scheduled Time</p>
              <p className="text-3xl font-extrabold text-stone-900 dark:text-stone-100">{longPressPrayer.time}</p>
              <p className="text-xs text-emerald-700 dark:text-amber-400 mt-1 font-semibold">{city ? `${city}, ${country}` : 'Current Location'}</p>
            </div>

            <div className="space-y-2">
              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(`${longPressPrayer.name} prayer time in ${city || 'my location'}: ${longPressPrayer.time}`);
                    haptics.success();
                    setLongPressPrayer(null);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-copy text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy Prayer Time</span>
              </button>

              <button
                onClick={() => {
                  haptics.selection();
                  setLongPressPrayer(null);
                  onNavigate('settings');
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-[#fa-sliders] fa-sliders text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Change Calculation Method / Alerts</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Long Press Daily Inspiration Modal */}
      {showInspirationModal && inspiration && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#152219] rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 transform transition-all animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-sparkles text-amber-500"></i>
                <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                  Daily Inspiration Actions
                </h4>
              </div>
              <button 
                onClick={() => {
                  haptics.selection();
                  setShowInspirationModal(false);
                }}
                className="w-7 h-7 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700"
              >
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>

            <div className="p-3 bg-stone-50 dark:bg-stone-900/60 rounded-2xl border border-stone-200/50 dark:border-stone-800">
              <p className="text-right font-quran text-lg text-stone-900 dark:text-amber-100 leading-relaxed truncate" dir="rtl">
                {inspiration.arabic}
              </p>
              <p className="text-xs text-stone-600 dark:text-stone-300 italic mt-1 line-clamp-2">
                "{inspiration.translation}"
              </p>
            </div>

            <div className="space-y-2">
              <button
                onClick={async () => {
                  try {
                    const fullText = `"${inspiration.translation}"\n\n${inspiration.arabic}\n— ${inspiration.source}\n\nReflection: ${inspiration.reflection}`;
                    await navigator.clipboard.writeText(fullText);
                    haptics.success();
                    setShowInspirationModal(false);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-copy text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy Inspiration & Reflection</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(inspiration.arabic);
                    haptics.success();
                    setShowInspirationModal(false);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-language text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy Arabic Text</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;

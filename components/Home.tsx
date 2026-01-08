
import React, { useState, useEffect, useMemo } from 'react';
import { PrayerTimes } from '../types';

interface HomeProps {
  onNavigate: (view: any) => void;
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
  const [notificationsEnabled, setNotificationsEnabled] = useState(localStorage.getItem('nur_notifications') === 'true');

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Get Geolocation on first load if no manual city is set
  useEffect(() => {
    if (!city) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        (err) => console.error("Geolocation error:", err)
      );
    }
  }, [city]);

  // Fetch Prayer Times
  useEffect(() => {
    let url = "";
    if (city && country) {
      url = `https://api.aladhan.com/v1/timingsByCity?city=${city}&country=${country}&method=2`;
    } else if (location) {
      url = `https://api.aladhan.com/v1/timings?latitude=${location.lat}&longitude=${location.lng}&method=2`;
    }

    if (url) {
      fetch(url)
        .then(res => res.json())
        .then(data => {
          setPrayers(data.data.timings);
          setHijriDate(`${data.data.date.hijri.day} ${data.data.date.hijri.month.en} ${data.data.date.hijri.year}`);
          if (!city) {
            setCity(data.data.location?.city || "");
            setCountry(data.data.location?.country || "");
          }
        });
    }
  }, [location, city, country]);

  // Calculate Next Prayer
  useEffect(() => {
    if (!prayers) return;

    const prayerOrder = ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
    const now = new Date();
    let found = false;

    for (const name of prayerOrder) {
      const [hours, minutes] = prayers[name as keyof PrayerTimes].split(':').map(Number);
      const prayerDate = new Date();
      prayerDate.setHours(hours, minutes, 0, 0);

      if (prayerDate > now) {
        const diffMs = prayerDate.getTime() - now.getTime();
        const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
        const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
        const diffSecs = Math.floor((diffMs % (1000 * 60)) / 1000);
        
        setNextPrayer({
          name,
          time: prayers[name as keyof PrayerTimes],
          diff: `${diffHrs}h ${diffMins}m ${diffSecs}s`
        });
        
        // Trigger notification if it's exactly time (within 1 second)
        if (diffMs < 1000 && notificationsEnabled) {
          triggerNotification(name);
        }
        
        found = true;
        break;
      }
    }

    if (!found) {
      setNextPrayer({ name: 'Fajr', time: prayers.Fajr, diff: 'Tomorrow' });
    }
  }, [prayers, currentTime, notificationsEnabled]);

  const triggerNotification = (prayerName: string) => {
    if (!("Notification" in window)) return;
    if (Notification.permission === "granted") {
      new Notification("Time for Prayer", {
        body: `It's time for ${prayerName}. May Allah accept your prayers.`,
        icon: "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/svgs/solid/mosque.svg"
      });
    }
  };

  const handleToggleNotifications = () => {
    if (!notificationsEnabled) {
      Notification.requestPermission().then(permission => {
        if (permission === "granted") {
          setNotificationsEnabled(true);
          localStorage.setItem('nur_notifications', 'true');
        }
      });
    } else {
      setNotificationsEnabled(false);
      localStorage.setItem('nur_notifications', 'false');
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

  const prayerIcons: Record<string, string> = {
    Fajr: 'fa-cloud-sun',
    Sunrise: 'fa-sun',
    Dhuhr: 'fa-sun-bright',
    Asr: 'fa-sun-haze',
    Maghrib: 'fa-moon',
    Isha: 'fa-star-and-crescent'
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl islamic-pattern p-8 md:p-12 text-white shadow-2xl">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center">
          <div>
            <p className="text-emerald-200 font-medium uppercase tracking-widest text-sm mb-2">{hijriDate || 'Calculating Date...'}</p>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Assalamu Alaikum</h2>
            <div className="flex items-baseline gap-2 mb-4">
              <p className="text-6xl font-light tracking-tighter">
                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
              <span className="text-xl text-emerald-300">{currentTime.toLocaleTimeString([], { second: '2-digit' })}</span>
            </div>
            
            <div className="flex flex-wrap gap-4">
              <button 
                onClick={() => setIsSearching(!isSearching)}
                className="bg-emerald-800/50 hover:bg-emerald-700 transition-colors px-4 py-2 rounded-xl text-sm flex items-center gap-2 border border-emerald-700"
              >
                <i className="fa-solid fa-location-dot"></i>
                {city ? `${city}, ${country}` : 'Set Location'}
              </button>
              
              <button 
                onClick={handleToggleNotifications}
                className={`px-4 py-2 rounded-xl text-sm flex items-center gap-2 border transition-colors ${
                  notificationsEnabled 
                    ? 'bg-amber-500 border-amber-400 text-white' 
                    : 'bg-emerald-800/50 border-emerald-700 text-emerald-100'
                }`}
              >
                <i className={`fa-solid ${notificationsEnabled ? 'fa-bell' : 'fa-bell-slash'}`}></i>
                {notificationsEnabled ? 'Notifications On' : 'Enable Notifications'}
              </button>
            </div>
          </div>

          {nextPrayer && (
            <div className="mt-8 md:mt-0 bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/20 flex flex-col items-center min-w-[200px]">
              <p className="text-emerald-200 text-xs font-bold uppercase tracking-widest mb-1">Up Next</p>
              <h4 className="text-2xl font-bold">{nextPrayer.name}</h4>
              <p className="text-3xl font-light my-2">{nextPrayer.time}</p>
              <p className="text-emerald-300 font-mono text-sm">{nextPrayer.diff}</p>
            </div>
          )}
        </div>
        
        {isSearching && (
          <form onSubmit={handleManualSearch} className="mt-8 bg-white/95 p-6 rounded-2xl text-stone-900 shadow-xl flex flex-col md:flex-row gap-4 animate-slideDown relative z-20">
            <div className="flex-1">
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">City</label>
              <input name="city" required placeholder="e.g. London" className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div className="flex-1">
              <label className="block text-xs font-bold text-stone-500 uppercase mb-1">Country</label>
              <input name="country" required placeholder="e.g. UK" className="w-full px-4 py-2 rounded-lg border border-stone-200 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div className="flex items-end">
              <button type="submit" className="w-full md:w-auto bg-emerald-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-emerald-700">Update</button>
            </div>
          </form>
        )}

        <div className="absolute top-0 right-0 p-8 opacity-20 hidden md:block pointer-events-none">
           <i className="fa-solid fa-mosque text-[12rem]"></i>
        </div>
      </section>

      {/* Prayer Times Grid */}
      <section>
        <div className="flex justify-between items-end mb-6">
          <h3 className="text-2xl font-bold text-stone-800">Today's Schedule</h3>
          <span className="text-sm text-emerald-600 font-semibold cursor-pointer hover:underline">
            Calculation: Islamic Society of N.A.
          </span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
          {prayers ? Object.entries(prayers).filter(([k]) => ['Fajr', 'Sunrise', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(k)).map(([name, time]) => (
            <div key={name} className={`bg-white p-6 rounded-2xl shadow-sm border transition-all text-center group ${nextPrayer?.name === name ? 'border-emerald-500 ring-2 ring-emerald-50' : 'border-stone-100 hover:border-emerald-200'}`}>
              <i className={`fa-solid ${prayerIcons[name]} text-2xl mb-3 transition-transform group-hover:scale-110 ${nextPrayer?.name === name ? 'text-emerald-600 animate-pulse' : 'text-stone-300'}`}></i>
              <p className="text-xs text-stone-500 font-bold uppercase mb-1">{name}</p>
              <p className="text-lg font-bold text-stone-800">{time}</p>
              {nextPrayer?.name === name && <span className="mt-2 block text-[10px] bg-emerald-100 text-emerald-700 py-1 rounded-full font-bold uppercase tracking-tighter">Current Target</span>}
            </div>
          )) : (
            [...Array(6)].map((_, i) => (
              <div key={i} className="bg-stone-200/50 animate-pulse h-32 rounded-2xl"></div>
            ))
          )}
        </div>
      </section>

      {/* Daily Motivation */}
      <section className="bg-amber-50 rounded-3xl p-8 border border-amber-100 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row gap-6 items-center">
          <div className="text-center md:text-left flex-1">
            <h4 className="text-amber-800 font-bold text-lg mb-2">Verse of the Day</h4>
            <p className="text-xl font-quran text-stone-800 leading-relaxed mb-4">
              "Allah does not burden a soul beyond that it can bear..."
            </p>
            <p className="text-stone-600 italic">- Surah Al-Baqarah 2:286</p>
          </div>
          <button className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md shrink-0">
             Explore Meaning
          </button>
        </div>
        <i className="fa-solid fa-quote-right absolute top-4 right-8 text-amber-200/50 text-6xl"></i>
      </section>

      {/* Quick Links */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button 
          onClick={() => onNavigate('qibla')}
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex items-center gap-6 group hover:shadow-md transition-shadow text-left"
        >
          <div className="w-16 h-16 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
             <i className="fa-solid fa-compass text-3xl"></i>
          </div>
          <div>
            <h4 className="font-bold text-lg">Qibla Finder</h4>
            <p className="text-stone-500 text-sm">Find the direction of the Kaaba from your current spot.</p>
          </div>
        </button>
        <button 
          onClick={() => onNavigate('duas')} // Update to a specific view if needed
          className="bg-white p-6 rounded-2xl shadow-sm border border-stone-100 flex items-center gap-6 group hover:shadow-md transition-shadow text-left"
        >
          <div className="w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
             <i className="fa-solid fa-hand-holding-heart text-3xl"></i>
          </div>
          <div>
            <h4 className="font-bold text-lg">Zakat Calculator</h4>
            <p className="text-stone-500 text-sm">Easily calculate your annual Zakat with current rates.</p>
          </div>
        </button>
      </section>
    </div>
  );
};

export default Home;

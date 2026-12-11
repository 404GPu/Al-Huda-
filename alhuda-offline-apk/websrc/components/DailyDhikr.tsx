import React, { useState, useEffect } from 'react';
import { DailyDhikrItem, View } from '../types';
import { getDailyDhikr, DAILY_DHIKR_FALLBACKS } from '../services/geminiService';
import { haptics } from '../services/haptics';
import { useLongPress } from '../hooks/useLongPress';

interface DailyDhikrProps {
  className?: string;
  onNavigate?: (view: View) => void;
}

export const DailyDhikr: React.FC<DailyDhikrProps> = ({ className = '', onNavigate }) => {
  const [dhikr, setDhikr] = useState<DailyDhikrItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeCategory, setActiveCategory] = useState<'Morning' | 'Evening' | 'General'>(() => {
    const hour = new Date().getHours();
    return hour < 12 ? 'Morning' : (hour < 18 ? 'General' : 'Evening');
  });
  const [count, setCount] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [showTransliteration, setShowTransliteration] = useState<boolean>(true);
  const [showLongPressModal, setShowLongPressModal] = useState<boolean>(false);

  const fetchDhikr = async (category: 'Morning' | 'Evening' | 'General', forceFresh = false) => {
    setLoading(true);
    setCount(0);
    setIsCompleted(false);

    const cacheKey = `nur_daily_dhikr_${category}_${new Date().toISOString().split('T')[0]}`;
    if (!forceFresh) {
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          setDhikr(parsed);
          setLoading(false);
          return;
        } catch (e) {}
      }
    }

    try {
      const res = await getDailyDhikr(category);
      if (res) {
        setDhikr(res);
        localStorage.setItem(cacheKey, JSON.stringify(res));
      } else {
        const fallback = DAILY_DHIKR_FALLBACKS.find(d => d.category === category) || DAILY_DHIKR_FALLBACKS[0];
        setDhikr(fallback);
      }
    } catch (error) {
      console.error("Error fetching daily dhikr:", error);
      const fallback = DAILY_DHIKR_FALLBACKS.find(d => d.category === category) || DAILY_DHIKR_FALLBACKS[0];
      setDhikr(fallback);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDhikr(activeCategory);
  }, [activeCategory]);

  const handleIncrement = () => {
    if (!dhikr) return;
    if (isCompleted) {
      haptics.selection();
      return;
    }

    const nextCount = count + 1;
    setCount(nextCount);

    if (nextCount >= dhikr.repeatCount) {
      setIsCompleted(true);
      haptics.success();
    } else {
      haptics.light();
    }
  };

  const longPressProps = useLongPress({
    onLongPress: () => {
      if (dhikr) {
        setShowLongPressModal(true);
      }
    },
    ms: 500
  });

  return (
    <div 
      {...longPressProps}
      className={`nur-card p-6 md:p-8 relative overflow-hidden shadow-md select-none ${className}`}
    >
      {/* Top Header & Time Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-stone-200/60 dark:border-stone-800">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
            <i className="fa-solid fa-sun-cloud text-base"></i>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm tracking-tight">Daily Remembrance</h3>
              <span className="text-[9px] bg-amber-500/15 text-amber-700 dark:text-amber-300 font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider">
                Adhkar
              </span>
            </div>
            <p className="text-[11px] text-stone-500 dark:text-stone-400">Authentic morning & evening remembrance from Sunnah</p>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center bg-stone-100 dark:bg-stone-900/90 p-1 rounded-2xl border border-stone-200/60 dark:border-stone-800 self-start sm:self-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              haptics.selection();
              setActiveCategory('Morning');
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeCategory === 'Morning' 
                ? 'bg-amber-500 text-white shadow-sm' 
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <span>🌅</span>
            <span>Morning</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              haptics.selection();
              setActiveCategory('Evening');
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeCategory === 'Evening' 
                ? 'bg-amber-500 text-white shadow-sm' 
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <span>🌙</span>
            <span>Evening</span>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              haptics.selection();
              setActiveCategory('General');
            }}
            className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeCategory === 'General' 
                ? 'bg-amber-500 text-white shadow-sm' 
                : 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200'
            }`}
          >
            <span>✨</span>
            <span>General</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="py-10 flex flex-col items-center justify-center space-y-3">
          <i className="fa-solid fa-spinner fa-spin text-amber-500 text-2xl"></i>
          <p className="text-xs text-stone-400 font-medium">Retrieving daily dhikr...</p>
        </div>
      ) : dhikr ? (
        <div className="space-y-5">
          {/* Main Dhikr Display */}
          <div className="p-5 md:p-6 bg-amber-500/5 dark:bg-stone-900/60 rounded-3xl border border-amber-500/10 dark:border-stone-800 space-y-4">
            {/* Arabic Text */}
            <p className="text-right font-quran text-2xl md:text-3xl leading-[3.8rem] md:leading-[4.2rem] text-stone-900 dark:text-[#fef3c7] font-semibold" dir="rtl">
              {dhikr.arabic}
            </p>

            {/* Transliteration */}
            {showTransliteration && dhikr.transliteration && (
              <p className="text-xs text-amber-800/80 dark:text-amber-200/70 font-mono italic leading-relaxed">
                "{dhikr.transliteration}"
              </p>
            )}

            {/* Translation */}
            <p className="text-xs md:text-sm text-stone-700 dark:text-stone-300 font-medium leading-relaxed">
              {dhikr.translation}
            </p>
          </div>

          {/* Virtue & Reward Box */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 dark:bg-emerald-950/30 border border-emerald-500/20 text-emerald-900 dark:text-emerald-200 flex gap-3 items-start">
            <i className="fa-solid fa-sparkles text-emerald-600 dark:text-emerald-400 text-sm mt-0.5 flex-shrink-0"></i>
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 block">
                Virtue & Spiritual Benefit
              </span>
              <p className="text-xs font-semibold leading-relaxed">
                {dhikr.virtue}
              </p>
            </div>
          </div>

          {/* Interactive Repetition & Actions Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {/* Source Reference Pill */}
            <span className="text-[11px] font-semibold text-stone-400 dark:text-stone-400 flex items-center gap-1.5">
              <i className="fa-solid fa-book-bookmark text-amber-500 text-xs"></i>
              <span>{dhikr.source}</span>
            </span>

            {/* Repetition Counter Button */}
            <div className="flex items-center gap-2">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setShowTransliteration(!showTransliteration);
                  haptics.selection();
                }}
                className="px-3 py-1.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 text-xs font-bold hover:bg-stone-200 dark:hover:bg-stone-700 transition-colors"
                title="Toggle Transliteration"
              >
                <i className="fa-solid fa-language mr-1 text-amber-500"></i>
                {showTransliteration ? 'Hide ABC' : 'Show ABC'}
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleIncrement();
                }}
                className={`px-4 py-2 rounded-2xl font-bold text-xs flex items-center gap-2 transition-all shadow-sm active:scale-95 ${
                  isCompleted 
                    ? 'bg-emerald-600 text-white shadow-emerald-500/20' 
                    : 'bg-amber-500 hover:bg-amber-600 text-white shadow-amber-500/20'
                }`}
              >
                {isCompleted ? (
                  <>
                    <i className="fa-solid fa-circle-check text-sm"></i>
                    <span>Completed ({dhikr.repeatCount}/{dhikr.repeatCount})</span>
                  </>
                ) : (
                  <>
                    <i className="fa-solid fa-[#fa-hand-pointer] fa-hand-pointer text-xs"></i>
                    <span>Recite ({count} / {dhikr.repeatCount})</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Long Press Actions Modal */}
      {showLongPressModal && dhikr && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#152219] rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 transform transition-all animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-bolt text-amber-500"></i>
                <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">
                  Dhikr Quick Actions
                </h4>
              </div>
              <button 
                onClick={() => {
                  haptics.selection();
                  setShowLongPressModal(false);
                }}
                className="w-7 h-7 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-500 dark:text-stone-400 flex items-center justify-center hover:bg-stone-200 dark:hover:bg-stone-700"
              >
                <i className="fa-solid fa-xmark text-xs"></i>
              </button>
            </div>

            <div className="space-y-2">
              <button
                onClick={async () => {
                  try {
                    const text = `"${dhikr.translation}"\n\n${dhikr.arabic}\n\nVirtue: ${dhikr.virtue}\n— Source: ${dhikr.source}`;
                    await navigator.clipboard.writeText(text);
                    haptics.success();
                    setShowLongPressModal(false);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-amber-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-copy text-amber-500 w-5"></i>
                <span>Copy Full Dhikr & Virtue</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(dhikr.arabic);
                    haptics.success();
                    setShowLongPressModal(false);
                  } catch (e) {}
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-amber-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-language text-amber-500 w-5"></i>
                <span>Copy Arabic Only</span>
              </button>

              {onNavigate && (
                <button
                  onClick={() => {
                    haptics.selection();
                    setShowLongPressModal(false);
                    onNavigate('tasbih');
                  }}
                  className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-amber-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
                >
                  <i className="fa-solid fa-calculator text-amber-500 w-5"></i>
                  <span>Open in Tasbih Digital Counter</span>
                </button>
              )}

              <button
                onClick={() => {
                  haptics.medium();
                  setShowLongPressModal(false);
                  fetchDhikr(activeCategory, true);
                }}
                className="w-full p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-amber-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-arrows-rotate text-amber-500 w-5"></i>
                <span>Suggest Another {activeCategory} Dhikr</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

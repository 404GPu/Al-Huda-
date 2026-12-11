import React, { useState, useEffect } from 'react';
import { Hadeeth } from '../types';
import { getDailyHadeeth, AUTHENTIC_HADEETH_FALLBACKS } from '../services/geminiService';
import { haptics } from '../services/haptics';
import { useLongPress } from '../hooks/useLongPress';

interface DailyHadeethProps {
  className?: string;
}

export const DailyHadeeth: React.FC<DailyHadeethProps> = ({ className = "" }) => {
  const [hadeeth, setHadeeth] = useState<Hadeeth | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [isBookmarked, setIsBookmarked] = useState<boolean>(false);
  const [showExplanation, setShowExplanation] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [showLongPressModal, setShowLongPressModal] = useState<boolean>(false);

  // Long Press Hook
  const longPressProps = useLongPress({
    onLongPress: () => {
      if (hadeeth) {
        setShowLongPressModal(true);
      }
    },
    ms: 500
  });

  // Load daily Hadeeth from cache or API
  useEffect(() => {
    fetchDailyHadeeth();
  }, []);

  const fetchDailyHadeeth = async (forceRefresh: boolean = false) => {
    const today = new Date().toDateString();
    const savedHadeeth = localStorage.getItem('nur_daily_hadeeth');
    const savedDate = localStorage.getItem('nur_daily_hadeeth_date');

    if (!forceRefresh && savedHadeeth && savedDate === today) {
      try {
        const parsed = JSON.parse(savedHadeeth) as Hadeeth;
        setHadeeth(parsed);
        checkIfBookmarked(parsed);
        setLoading(false);
        return;
      } catch (e) {
        console.error("Failed to parse cached daily hadeeth", e);
      }
    }

    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    try {
      const data = await getDailyHadeeth();
      if (data) {
        setHadeeth(data);
        checkIfBookmarked(data);
        localStorage.setItem('nur_daily_hadeeth', JSON.stringify(data));
        localStorage.setItem('nur_daily_hadeeth_date', today);
      }
    } catch (err) {
      console.error("Error fetching daily Hadeeth", err);
      // Fallback
      const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
      const fallback = AUTHENTIC_HADEETH_FALLBACKS[dayOfYear % AUTHENTIC_HADEETH_FALLBACKS.length];
      setHadeeth(fallback);
      checkIfBookmarked(fallback);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const checkIfBookmarked = (item: Hadeeth) => {
    try {
      const saved = localStorage.getItem('nur_bookmarked_hadeeths');
      if (saved) {
        const bookmarks = JSON.parse(saved) as Hadeeth[];
        const exists = bookmarks.some(b => b.arabic === item.arabic || b.book === item.book);
        setIsBookmarked(exists);
      } else {
        setIsBookmarked(false);
      }
    } catch (e) {
      setIsBookmarked(false);
    }
  };

  const toggleBookmark = () => {
    if (!hadeeth) return;
    try {
      const saved = localStorage.getItem('nur_bookmarked_hadeeths');
      let bookmarks: Hadeeth[] = saved ? JSON.parse(saved) : [];

      if (isBookmarked) {
        bookmarks = bookmarks.filter(b => b.arabic !== hadeeth.arabic && b.book !== hadeeth.book);
        setIsBookmarked(false);
        haptics.light();
      } else {
        bookmarks.push({ ...hadeeth, id: Date.now().toString() });
        setIsBookmarked(true);
        haptics.success();
      }
      localStorage.setItem('nur_bookmarked_hadeeths', JSON.stringify(bookmarks));
    } catch (e) {
      console.error("Failed to update bookmarked hadeeths", e);
    }
  };

  const copyToClipboard = async () => {
    if (!hadeeth) return;
    const textToCopy = `"${hadeeth.translation}"\n\n${hadeeth.arabic}\n\n— ${hadeeth.narrator} [${hadeeth.book}]`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      haptics.medium();
      setTimeout(() => setCopied(false), 2200);
    } catch (err) {
      console.error("Copy failed", err);
    }
  };

  return (
    <div 
      {...longPressProps}
      className={`nur-card p-6 md:p-8 relative overflow-hidden shadow-md transition-all select-none cursor-pointer ${className}`}
    >
      {/* Long Press Helper Badge */}
      <div className="absolute top-2 right-3 text-[9px] text-stone-400 dark:text-stone-500 font-medium tracking-wide flex items-center gap-1 opacity-70">
        <i className="fa-solid fa-hand-pointer text-[8px]"></i>
        <span>Press & hold for menu</span>
      </div>

      {/* Decorative Islamic Background Pattern */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none"></div>

      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 relative z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-600/10 dark:bg-amber-400/10 text-emerald-700 dark:text-amber-400 flex items-center justify-center font-bold">
            <i className="fa-solid fa-book-open-reader text-sm"></i>
          </div>
          <div>
            <h3 className="text-base font-extrabold tracking-tight text-stone-900 dark:text-stone-100 flex items-center gap-2">
              Daily Hadeeth
            </h3>
            <p className="text-[11px] text-stone-500 dark:text-stone-400 font-medium">Authentic Prophetic Traditions</p>
          </div>
        </div>

        {hadeeth && (
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 rounded-full text-[10px] font-bold uppercase tracking-wider">
              {hadeeth.grade || "Sahih"}
            </span>
            <span className="px-2.5 py-0.5 bg-amber-500/10 text-amber-800 dark:text-amber-300 border border-amber-500/20 rounded-full text-[10px] font-bold tracking-wide">
              {hadeeth.topic || "Sunnah"}
            </span>
          </div>
        )}
      </div>

      {/* Content Area */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-10 space-y-3">
          <i className="fa-solid fa-scroll text-emerald-600 dark:text-amber-400 animate-pulse text-3xl"></i>
          <p className="text-stone-600 dark:text-stone-400 text-xs font-medium animate-pulse">Loading daily authentic Hadeeth...</p>
        </div>
      ) : hadeeth ? (
        <div className="space-y-5 relative z-10">
          {/* Arabic Text */}
          <div className="p-4 md:p-5 rounded-2xl bg-emerald-950/5 dark:bg-stone-900/60 border border-emerald-800/10 dark:border-stone-800">
            <p className="text-2xl md:text-3xl font-quran text-stone-900 dark:text-amber-100 leading-loose text-right" dir="rtl">
              {hadeeth.arabic}
            </p>
          </div>

          {/* Translation and Attribution */}
          <div className="space-y-2">
            <p className="text-stone-800 dark:text-stone-200 text-sm md:text-base leading-relaxed font-normal">
              "{hadeeth.translation}"
            </p>
            
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
              <p className="text-emerald-700 dark:text-amber-400 font-semibold">
                — {hadeeth.narrator}
              </p>
              <p className="text-stone-400 dark:text-stone-500 font-mono text-[11px]">
                [{hadeeth.book}]
              </p>
            </div>
          </div>

          {/* Scholarly Lesson / Practical Takeaway */}
          {showExplanation && hadeeth.explanation && (
            <div className="bg-stone-50 dark:bg-stone-800/50 p-4 rounded-xl border border-stone-200/80 dark:border-stone-700/60 transition-all">
              <div className="flex items-center gap-2 mb-1.5 text-amber-800 dark:text-amber-300 font-bold text-xs uppercase tracking-wider">
                <i className="fa-solid fa-seedling text-emerald-600 dark:text-amber-400"></i>
                <span>Practical Lesson & Reflection</span>
              </div>
              <p className="text-stone-600 dark:text-stone-300 text-xs leading-relaxed">
                {hadeeth.explanation}
              </p>
            </div>
          )}

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-stone-200/60 dark:border-stone-800">
            <div className="flex items-center gap-2">
              <button
                onClick={copyToClipboard}
                className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-bold flex items-center gap-1.5 transition-colors active:scale-95"
                title="Copy Hadeeth"
              >
                <i className={`fa-solid ${copied ? 'fa-check text-emerald-600' : 'fa-copy'}`}></i>
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                onClick={toggleBookmark}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors active:scale-95 ${
                  isBookmarked
                    ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30'
                    : 'bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300'
                }`}
                title="Bookmark Hadeeth"
              >
                <i className={`fa-solid ${isBookmarked ? 'fa-bookmark text-amber-500' : 'fa-bookmark-o'}`}></i>
                <span>{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={() => {
                  haptics.selection();
                  setShowExplanation(!showExplanation);
                }}
                className="px-3 py-1.5 rounded-lg bg-stone-100 dark:bg-stone-800 hover:bg-stone-200 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-300 text-xs font-bold flex items-center gap-1.5 transition-colors active:scale-95"
                title="Toggle Lesson"
              >
                <i className={`fa-solid ${showExplanation ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                <span>{showExplanation ? 'Hide Lesson' : 'View Lesson'}</span>
              </button>
            </div>

            <button
              onClick={() => {
                haptics.medium();
                fetchDailyHadeeth(true);
              }}
              disabled={refreshing}
              className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 text-xs font-bold flex items-center gap-1.5 transition-colors active:scale-95 shadow-sm disabled:opacity-50"
              title="Get another authentic Hadeeth"
            >
              <i className={`fa-solid fa-arrows-rotate ${refreshing ? 'animate-spin' : ''}`}></i>
              <span>Refresh</span>
            </button>
          </div>
        </div>
      ) : null}

      {/* Long Press Quick Action Sheet */}
      {showLongPressModal && hadeeth && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#152219] rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 transform transition-all animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-bolt text-amber-500"></i>
                <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">Hadeeth Quick Actions</h4>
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
                onClick={() => {
                  copyToClipboard();
                  setShowLongPressModal(false);
                }}
                className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-copy text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy Full Hadeeth & Source</span>
              </button>

              <button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(hadeeth.arabic);
                    haptics.success();
                    setShowLongPressModal(false);
                  } catch (e) {}
                }}
                className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-language text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Copy Arabic Text Only</span>
              </button>

              <button
                onClick={() => {
                  toggleBookmark();
                  setShowLongPressModal(false);
                }}
                className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className={`fa-solid ${isBookmarked ? 'fa-bookmark text-amber-500' : 'fa-bookmark-o text-stone-400'} w-5`}></i>
                <span>{isBookmarked ? 'Remove from Saved' : 'Save to Bookmarks'}</span>
              </button>

              <button
                onClick={() => {
                  haptics.medium();
                  setShowLongPressModal(false);
                  fetchDailyHadeeth(true);
                }}
                className="w-full p-3 rounded-2xl bg-stone-50 dark:bg-stone-900/80 hover:bg-emerald-500/10 text-stone-800 dark:text-stone-200 font-semibold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-arrows-rotate text-emerald-600 dark:text-amber-400 w-5"></i>
                <span>Fetch Another Hadeeth</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

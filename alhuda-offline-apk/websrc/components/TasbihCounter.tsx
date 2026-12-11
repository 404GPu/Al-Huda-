
import React, { useState, useMemo, useEffect } from 'react';
import { haptics } from '../services/haptics';
import { useLongPress } from '../hooks/useLongPress';

type ThemeId = 'emerald' | 'royal' | 'rose';

interface ThemeConfig {
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  glow: string;
  bg: string;
}

const THEMES: Record<ThemeId, ThemeConfig> = {
  emerald: {
    name: 'Emerald Green',
    primary: 'bg-emerald-600',
    secondary: 'bg-emerald-700',
    accent: 'text-emerald-300',
    glow: 'shadow-emerald-200',
    bg: 'bg-emerald-50'
  },
  royal: {
    name: 'Royal Blue',
    primary: 'bg-blue-700',
    secondary: 'bg-blue-800',
    accent: 'text-blue-300',
    glow: 'shadow-blue-200',
    bg: 'bg-blue-50'
  },
  rose: {
    name: 'Deep Rose',
    primary: 'bg-rose-700',
    secondary: 'bg-rose-800',
    accent: 'text-rose-200',
    glow: 'shadow-rose-200',
    bg: 'bg-rose-50'
  }
};

const PRESET_DHIKR = ["SubhanAllah", "Alhamdulillah", "Allahu Akbar", "La ilaha illa Allah"];

const TasbihCounter: React.FC = () => {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [total, setTotal] = useState(0);
  const [dhikr, setDhikr] = useState("SubhanAllah");
  const [activeTheme, setActiveTheme] = useState<ThemeId>('emerald');
  const [isPressed, setIsPressed] = useState(false);
  
  // Custom Dhikr States
  const [customDhikrs, setCustomDhikrs] = useState<string[]>(() => {
    const saved = localStorage.getItem('nur_custom_dhikrs');
    return saved ? JSON.parse(saved) : [];
  });
  const [showAddDhikr, setShowAddDhikr] = useState(false);
  const [newDhikrInput, setNewDhikrInput] = useState("");
  const [showLongPressModal, setShowLongPressModal] = useState(false);

  // Long press handler for main button
  const buttonLongPress = useLongPress({
    onLongPress: () => {
      setShowLongPressModal(true);
    },
    onClick: () => {
      increment();
    },
    ms: 500
  });

  const addBatchCount = (amount: number) => {
    let newCount = count + amount;
    let addedCycles = Math.floor(newCount / target);
    newCount = newCount % target;

    setCount(newCount);
    if (addedCycles > 0) {
      setTotal(prev => prev + addedCycles);
      haptics.success();
    } else {
      haptics.heavy();
    }
  };

  const theme = useMemo(() => THEMES[activeTheme], [activeTheme]);

  useEffect(() => {
    localStorage.setItem('nur_custom_dhikrs', JSON.stringify(customDhikrs));
  }, [customDhikrs]);

  const increment = () => {
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 150);

    const nextCount = count + 1;
    if (nextCount >= target) {
      setCount(0);
      setTotal(prev => prev + 1);
      haptics.success();
    } else {
      setCount(nextCount);
      haptics.medium();
    }
  };

  const reset = () => {
    haptics.heavy();
    if (window.confirm("Reset current cycle and total count?")) {
      setCount(0);
      setTotal(0);
    }
  };

  const handleAddCustomDhikr = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDhikrInput.trim()) {
      const trimmed = newDhikrInput.trim();
      if (!customDhikrs.includes(trimmed) && !PRESET_DHIKR.includes(trimmed)) {
        setCustomDhikrs([...customDhikrs, trimmed]);
      }
      setDhikr(trimmed);
      setCount(0);
      setNewDhikrInput("");
      setShowAddDhikr(false);
      haptics.medium();
    }
  };

  const removeCustomDhikr = (phrase: string) => {
    haptics.selection();
    setCustomDhikrs(customDhikrs.filter(d => d !== phrase));
    if (dhikr === phrase) setDhikr(PRESET_DHIKR[0]);
  };

  return (
    <div className="flex flex-col items-center gap-6 py-8 animate-fadeIn perspective-1000 max-w-2xl mx-auto">
      <style>{`
        .perspective-1000 { perspective: 1000px; }
        .preserve-3d { transform-style: preserve-3d; }
        .tasbih-3d-shadow {
          box-shadow: 
            0 10px 0 0 rgba(0,0,0,0.2),
            0 20px 30px 0 rgba(0,0,0,0.1);
        }
        .tasbih-3d-active {
          transform: translateY(8px) rotateX(10deg);
          box-shadow: 
            0 2px 0 0 rgba(0,0,0,0.2),
            0 5px 10px 0 rgba(0,0,0,0.1);
        }
        .custom-scrollbar::-webkit-scrollbar { height: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #e5e7eb; border-radius: 10px; }
      `}</style>

      <div className="text-center">
        <h2 className="text-3xl font-bold text-stone-800 dark:text-stone-100 mb-2">Tasbih Counter</h2>
        <p className="text-stone-500 dark:text-stone-400">Customize your dhikr and track your progress.</p>
      </div>

      {/* Theme & Options Bar */}
      <div className="flex flex-wrap justify-center gap-4 w-full">
        <div className="flex gap-2 p-1.5 bg-stone-100 dark:bg-stone-800/80 rounded-2xl shadow-inner">
          {(Object.keys(THEMES) as ThemeId[]).map(t => (
            <button
              key={t}
              onClick={() => setActiveTheme(t)}
              className={`w-8 h-8 rounded-full border-2 transition-all transform hover:scale-110 ${THEMES[t].primary} ${activeTheme === t ? 'border-white ring-2 ring-emerald-200' : 'border-transparent'}`}
            />
          ))}
        </div>
      </div>

      {/* Dhikr Selector */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between px-2">
          <span className="text-[10px] font-bold text-stone-400 dark:text-stone-500 uppercase tracking-widest">Select Dhikr</span>
          <button 
            onClick={() => setShowAddDhikr(!showAddDhikr)}
            className="text-[10px] font-bold text-emerald-600 dark:text-amber-400 hover:text-emerald-700 uppercase tracking-widest flex items-center gap-1"
          >
            <i className={`fa-solid ${showAddDhikr ? 'fa-times' : 'fa-plus'}`}></i>
            {showAddDhikr ? 'Cancel' : 'Add Custom'}
          </button>
        </div>

        {showAddDhikr && (
          <form onSubmit={handleAddCustomDhikr} className="flex gap-2 p-2 bg-emerald-50 dark:bg-[#152319] rounded-2xl animate-slideDown">
            <input 
              autoFocus
              className="flex-1 bg-white dark:bg-[#1c2e22] text-stone-900 dark:text-stone-100 border border-emerald-100 dark:border-emerald-800 px-4 py-2 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              placeholder="Type phrase (e.g. Astaghfirullah)..."
              value={newDhikrInput}
              onChange={(e) => setNewDhikrInput(e.target.value)}
            />
            <button type="submit" className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-emerald-700 transition-colors">
              Add
            </button>
          </form>
        )}

        <div className="flex gap-2 overflow-x-auto pb-2 px-1 custom-scrollbar">
          {[...PRESET_DHIKR, ...customDhikrs].map(d => (
            <div key={d} className="relative group flex-shrink-0">
              <button
                onClick={() => {setDhikr(d); setCount(0);}}
                className={`px-5 py-2.5 rounded-2xl text-sm font-bold transition-all whitespace-nowrap flex items-center gap-2 ${dhikr === d ? 'bg-emerald-600 dark:bg-emerald-700 text-white shadow-md' : 'bg-white dark:bg-[#121b14] border border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-300 hover:border-emerald-300'}`}
              >
                {d}
              </button>
              {customDhikrs.includes(d) && (
                <button 
                  onClick={(e) => { e.stopPropagation(); removeCustomDhikr(d); }}
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-[10px] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center shadow-sm"
                >
                  <i className="fa-solid fa-xmark"></i>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3D Counter Component */}
      <div className="relative group perspective-1000 preserve-3d my-4">
        <button
          {...buttonLongPress}
          className={`
            relative w-72 h-72 md:w-80 md:h-80 rounded-full 
            ${theme.primary} transition-all duration-150 preserve-3d
            flex flex-col items-center justify-center cursor-pointer select-none
            ${isPressed ? 'tasbih-3d-active' : 'tasbih-3d-shadow transform rotateX(15deg)'}
          `}
        >
          <div className="absolute inset-0 rounded-full border-[10px] border-black/10 pointer-events-none"></div>
          <div className="absolute inset-4 rounded-full border-[1px] border-white/10 pointer-events-none"></div>
          <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-white/10 rounded-full pointer-events-none"></div>
          <div className="absolute inset-0 islamic-pattern opacity-10 pointer-events-none rounded-full"></div>

          <span className={`${theme.accent} text-sm font-bold uppercase tracking-widest mb-2 z-10 transition-opacity text-center px-6 truncate max-w-full ${isPressed ? 'opacity-50' : 'opacity-100'}`}>
            {dhikr}
          </span>
          <span className="text-7xl md:text-8xl font-bold text-white z-10 tabular-nums drop-shadow-lg">
            {count}
          </span>
          <span className="text-white/60 text-[9px] mt-3 font-bold tracking-[0.25em] z-10 flex items-center gap-1.5 bg-black/20 px-3 py-1 rounded-full">
            <i className="fa-solid fa-hand-pointer text-[8px]"></i>
            TAP OR PRESS & HOLD
          </span>
        </button>

        {/* Progress Ring */}
        <svg className="absolute -top-6 -left-6 w-[calc(100%+48px)] h-[calc(100%+48px)] -rotate-90 pointer-events-none opacity-40 group-hover:opacity-80 transition-opacity" viewBox="0 0 100 100">
           <circle
             cx="50" cy="50" r="48"
             fill="none"
             stroke="currentColor"
             strokeWidth="1"
             className="text-stone-200"
           />
           <circle
             cx="50" cy="50" r="48"
             fill="none"
             stroke="currentColor"
             strokeWidth="2"
             strokeDasharray={`${(count / target) * 301.6} 301.6`}
             strokeLinecap="round"
             className={`transition-all duration-500 text-amber-500 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]`}
           />
        </svg>
      </div>

      {/* Target & Stats */}
      <div className="grid grid-cols-2 gap-4 w-full">
        <div className="ios-glass p-6 rounded-3xl border border-white/60 dark:border-white/10 text-center shadow-lg transition-all hover:scale-[1.02] flex flex-col justify-center">
           <div className="flex items-center justify-center gap-2 mb-2 text-stone-400 dark:text-stone-400">
             <i className="fa-solid fa-layer-group text-emerald-600 dark:text-amber-400"></i>
             <span className="text-[10px] font-bold uppercase tracking-widest">Total Cycles</span>
           </div>
           <p className="text-4xl font-extrabold text-stone-900 dark:text-stone-100">{total}</p>
        </div>
        
        <div className="ios-glass p-6 rounded-3xl border border-white/60 dark:border-white/10 text-center shadow-lg transition-all hover:scale-[1.02]">
           <div className="flex items-center justify-center gap-2 mb-2 text-stone-400 dark:text-stone-400">
             <i className="fa-solid fa-bullseye text-amber-500"></i>
             <span className="text-[10px] font-bold uppercase tracking-widest">Set Target</span>
           </div>
           <div className="flex items-center justify-center gap-2">
             <input 
               type="number"
               className="text-3xl font-extrabold text-stone-900 dark:text-stone-100 bg-stone-200/50 dark:bg-white/10 w-24 rounded-2xl focus:outline-none text-center py-1 border border-white/40 dark:border-white/10"
               value={target}
               onChange={(e) => setTarget(Math.max(1, Number(e.target.value)))}
               min="1"
             />
           </div>
           <div className="flex justify-center gap-2 mt-3">
             {[33, 99, 100].map(v => (
               <button 
                key={v}
                onClick={() => setTarget(v)}
                className={`text-[10px] font-bold px-3 py-1 rounded-full transition-all active:scale-95 ${target === v ? 'bg-amber-500 text-white shadow-sm' : 'bg-stone-200/50 dark:bg-white/10 text-stone-500 dark:text-stone-400 hover:bg-stone-300/50'}`}
               >
                 {v}
               </button>
             ))}
           </div>
        </div>
      </div>

      <div className="flex items-center gap-8 mt-2">
        <button
          onClick={reset}
          className="flex items-center gap-2 text-stone-400 hover:text-red-500 font-bold uppercase text-[10px] tracking-widest transition-colors"
        >
          <i className="fa-solid fa-rotate-left"></i>
          Reset All
        </button>
        <div className="h-4 w-[1px] bg-stone-200"></div>
        <button
          onClick={() => {
             const shareText = `I have completed ${total} cycles of "${dhikr}" using Nur Islamic Companion! 🕋✨`;
             if (navigator.share) {
               navigator.share({ title: 'Nur Tasbih', text: shareText });
             } else {
               alert(shareText);
             }
          }}
          className="flex items-center gap-2 text-emerald-600 hover:text-emerald-700 font-bold uppercase text-[10px] tracking-widest transition-colors"
        >
          <i className="fa-solid fa-share-nodes"></i>
          Share Progress
        </button>
      </div>

      {/* Long Press Quick Actions Modal */}
      {showLongPressModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 bg-stone-900/60 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-white dark:bg-[#152219] rounded-3xl p-6 shadow-2xl border border-stone-200 dark:border-stone-800 space-y-4 transform transition-all animate-slideUp">
            <div className="flex items-center justify-between pb-3 border-b border-stone-200/60 dark:border-stone-800">
              <div className="flex items-center gap-2">
                <i className="fa-solid fa-bolt text-amber-500"></i>
                <h4 className="font-extrabold text-stone-900 dark:text-stone-100 text-sm">Tasbih Quick Controls</h4>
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
                  addBatchCount(10);
                  setShowLongPressModal(false);
                }}
                className="w-full p-3.5 rounded-2xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="fa-solid fa-angles-up text-emerald-600 dark:text-emerald-400"></i>
                  <span>Fast Burst (+10 Count)</span>
                </div>
                <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full">+10</span>
              </button>

              <button
                onClick={() => {
                  addBatchCount(33);
                  setShowLongPressModal(false);
                }}
                className="w-full p-3.5 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold text-xs flex items-center justify-between transition-colors"
              >
                <div className="flex items-center gap-3">
                  <i className="fa-solid fa-circle-check text-amber-600 dark:text-amber-400"></i>
                  <span>Complete Full Cycle (+33)</span>
                </div>
                <span className="text-[10px] bg-amber-500 text-white px-2 py-0.5 rounded-full">+33</span>
              </button>

              <div className="p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-900/80 space-y-2">
                <span className="text-[10px] font-extrabold text-stone-400 uppercase tracking-wider block">Set Target Limit</span>
                <div className="flex gap-2">
                  {[33, 99, 100, 500, 1000].map(v => (
                    <button
                      key={v}
                      onClick={() => {
                        setTarget(v);
                        haptics.selection();
                        setShowLongPressModal(false);
                      }}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all ${target === v ? 'bg-emerald-600 text-white' : 'bg-stone-200/60 dark:bg-stone-800 text-stone-700 dark:text-stone-300'}`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  reset();
                  setShowLongPressModal(false);
                }}
                className="w-full p-3.5 rounded-2xl bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-bold text-xs flex items-center gap-3 transition-colors text-left"
              >
                <i className="fa-solid fa-rotate-left w-5"></i>
                <span>Reset Current Cycle & Total</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TasbihCounter;

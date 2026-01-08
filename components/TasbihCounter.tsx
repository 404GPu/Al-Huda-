
import React, { useState } from 'react';

const TasbihCounter: React.FC = () => {
  const [count, setCount] = useState(0);
  const [target, setTarget] = useState(33);
  const [total, setTotal] = useState(0);
  const [dhikr, setDhikr] = useState("SubhanAllah");

  const increment = () => {
    if (count + 1 >= target) {
      setCount(0);
      setTotal(prev => prev + 1);
      // Optional: Add haptic feedback here if on mobile
      if ('vibrate' in navigator) navigator.vibrate(100);
    } else {
      setCount(count + 1);
    }
  };

  const reset = () => {
    setCount(0);
    setTotal(0);
  };

  return (
    <div className="flex flex-col items-center gap-8 py-8 animate-fadeIn">
      <div className="text-center">
        <h2 className="text-3xl font-bold text-stone-800 mb-2">Tasbih Counter</h2>
        <p className="text-stone-500">Digital beads for your daily remembrance.</p>
      </div>

      <div className="flex gap-2 p-1 bg-stone-200 rounded-2xl">
        {["SubhanAllah", "Alhamdulillah", "Allahu Akbar"].map(d => (
          <button
            key={d}
            onClick={() => {setDhikr(d); setCount(0);}}
            className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${dhikr === d ? 'bg-white shadow-sm text-emerald-700' : 'text-stone-500 hover:text-stone-700'}`}
          >
            {d}
          </button>
        ))}
      </div>

      <div className="relative">
        {/* Large Counter Button */}
        <button
          onClick={increment}
          className="w-64 h-64 md:w-80 md:h-80 rounded-full bg-emerald-600 shadow-2xl shadow-emerald-200 border-[12px] border-emerald-700/30 flex flex-col items-center justify-center transition-all active:scale-95 group overflow-hidden"
        >
          <div className="absolute inset-0 islamic-pattern opacity-10 pointer-events-none"></div>
          <span className="text-emerald-300 text-sm font-bold uppercase tracking-widest mb-2 z-10">{dhikr}</span>
          <span className="text-7xl md:text-8xl font-bold text-white z-10 tabular-nums">{count}</span>
          <span className="text-emerald-200 text-sm mt-4 font-medium z-10">TAP TO COUNT</span>
        </button>

        {/* Small Progress Ring Overlay (optional visual) */}
        <svg className="absolute top-0 left-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 100 100">
           <circle
             cx="50" cy="50" r="46"
             fill="none"
             stroke="rgba(255,255,255,0.1)"
             strokeWidth="8"
           />
           <circle
             cx="50" cy="50" r="46"
             fill="none"
             stroke="#fbbf24"
             strokeWidth="4"
             strokeDasharray={`${(count / target) * 289} 289`}
             strokeLinecap="round"
             className="transition-all duration-300"
           />
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-8 w-full max-w-sm">
        <div className="bg-white p-4 rounded-2xl border border-stone-100 text-center shadow-sm">
           <p className="text-xs font-bold text-stone-400 uppercase mb-1">Total Rounds</p>
           <p className="text-2xl font-bold text-stone-800">{total}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-stone-100 text-center shadow-sm relative group">
           <p className="text-xs font-bold text-stone-400 uppercase mb-1">Target</p>
           <select 
             className="text-2xl font-bold text-stone-800 bg-transparent focus:outline-none cursor-pointer"
             value={target}
             onChange={(e) => setTarget(Number(e.target.value))}
           >
             <option value={33}>33</option>
             <option value={99}>99</option>
             <option value={100}>100</option>
             <option value={1000}>1000</option>
           </select>
        </div>
      </div>

      <button
        onClick={reset}
        className="flex items-center gap-2 text-stone-400 hover:text-red-500 font-bold uppercase text-xs tracking-widest transition-colors"
      >
        <i className="fa-solid fa-rotate-left"></i>
        Reset Progress
      </button>
    </div>
  );
};

export default TasbihCounter;

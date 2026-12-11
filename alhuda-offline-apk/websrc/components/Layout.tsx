
import React from 'react';
import { View } from '../types';
import { useTheme } from '../ThemeContext';
import { haptics } from '../services/haptics';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  onViewChange: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  const { theme, toggleTheme } = useTheme();

  const handleNavClick = (view: View) => {
    if (view !== activeView) {
      haptics.selection();
    }
    onViewChange(view);
  };

  const handleThemeToggle = () => {
    haptics.medium();
    toggleTheme();
  };

  const navItems: { id: View; icon: string; label: string }[] = [
    { id: 'home', icon: 'fa-house', label: 'Home' },
    { id: 'quran', icon: 'fa-book-quran', label: 'Quran' },
    { id: 'library', icon: 'fa-book-bookmark', label: 'Library' },
    { id: 'scholar', icon: 'fa-mosque', label: 'Scholar' },
    { id: 'tasbih', icon: 'fa-fingerprint', label: 'Tasbih' },
    { id: 'qibla', icon: 'fa-compass', label: 'Qibla' },
    { id: 'settings', icon: 'fa-gear', label: 'Settings' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 dark:bg-[#070d0a] text-stone-900 dark:text-stone-100 transition-colors duration-300 ios-ambient-bg relative overflow-x-hidden">
      {/* Background Subtle Accent Gradients */}
      <div className="fixed top-[-100px] left-[-100px] w-96 h-96 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none z-0"></div>
      <div className="fixed bottom-[-100px] right-[-100px] w-96 h-96 bg-amber-500/5 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none z-0"></div>

      {/* Desktop Sidebar Panel */}
      <aside className="hidden md:flex flex-col w-72 h-screen sticky top-0 z-40 p-5 flex-shrink-0">
        <div className="flex-1 rounded-[2rem] nur-nav flex flex-col overflow-hidden relative border border-slate-200/80 dark:border-white/10 shadow-xl">
          {/* Brand Header */}
          <div className="p-6 border-b border-stone-200/60 dark:border-white/5 relative overflow-hidden bg-emerald-950 text-white">
            <div className="relative z-10 flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-2xl bg-amber-400/20 border border-amber-300/30 flex items-center justify-center text-amber-300 font-quran text-2xl font-bold shadow-sm">
                نور
              </div>
              <div>
                <h1 className="text-xl font-extrabold tracking-tight">Nur Companion</h1>
                <p className="text-[11px] text-emerald-300/80 font-medium">Islamic Daily Suite</p>
              </div>
            </div>
          </div>
          
          {/* Navigation Items */}
          <nav className="flex-1 py-5 px-3.5 space-y-1.5 overflow-y-auto no-scrollbar">
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-all duration-200 group ${
                    isActive 
                      ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20 font-semibold scale-[1.01]' 
                      : 'text-stone-600 dark:text-stone-300 hover:bg-stone-200/50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                      isActive ? 'bg-white/20 text-white' : 'bg-stone-200/60 dark:bg-white/5 text-stone-500 dark:text-stone-400 group-hover:text-emerald-600'
                    }`}>
                      <i className={`fa-solid ${item.icon} text-sm`}></i>
                    </div>
                    <span className="text-sm tracking-tight">{item.label}</span>
                  </div>
                  {isActive && (
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-300 shadow-sm"></div>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Theme Switcher Widget */}
          <div className="p-3.5 border-t border-stone-200/60 dark:border-white/5">
            <button
              onClick={handleThemeToggle}
              className={`w-full flex items-center justify-between p-3 rounded-xl transition-all border ${
                theme === 'night'
                  ? 'bg-stone-900/90 border-amber-500/30 text-amber-300 shadow-sm'
                  : 'bg-emerald-50/80 border-emerald-200/60 text-emerald-900 hover:bg-emerald-100/80'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${theme === 'night' ? 'bg-amber-400/20 text-amber-300' : 'bg-emerald-600 text-white'}`}>
                  <i className={`fa-solid ${theme === 'night' ? 'fa-moon' : 'fa-sun'} text-xs`}></i>
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold leading-tight">{theme === 'night' ? 'Night Sanctuary' : 'Daylight Mode'}</p>
                  <p className="text-[10px] opacity-75">OLED Quran theme</p>
                </div>
              </div>
              <div className={`w-7 h-4 rounded-full p-0.5 transition-colors ${theme === 'night' ? 'bg-amber-400' : 'bg-emerald-600'}`}>
                <div className={`w-3 h-3 bg-white dark:bg-stone-950 rounded-full transform transition-transform ${theme === 'night' ? 'translate-x-3' : 'translate-x-0'}`}></div>
              </div>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 overflow-y-auto pb-28 md:pb-8 relative z-10">
        {/* Mobile Header */}
        <header className="md:hidden sticky top-0 z-40 p-3">
          <div className="nur-nav rounded-2xl px-4 py-3 flex justify-between items-center shadow-md">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white font-quran font-bold flex items-center justify-center text-lg shadow-sm">
                نور
              </div>
              <div>
                <h1 className="text-base font-extrabold tracking-tight leading-none text-stone-900 dark:text-stone-100">Nur</h1>
                <p className="text-[9px] font-bold uppercase tracking-widest text-emerald-600 dark:text-amber-400">Islamic Companion</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button 
                onClick={handleThemeToggle} 
                className="px-3 py-1.5 rounded-full nur-card text-xs font-semibold flex items-center gap-1.5 active:scale-95 transition-transform"
                aria-label="Toggle Theme"
              >
                <i className={`fa-solid ${theme === 'night' ? 'fa-moon text-amber-300' : 'fa-sun text-amber-500'}`}></i>
                <span className="text-[11px] font-bold">{theme === 'night' ? 'Night' : 'Day'}</span>
              </button>
              <button 
                onClick={() => handleNavClick('settings')} 
                className="w-8 h-8 rounded-full nur-card flex items-center justify-center active:scale-95 transition-transform text-stone-700 dark:text-stone-200"
              >
                <i className="fa-solid fa-gear text-xs"></i>
              </button>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto p-4 md:p-8 space-y-6">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Floating Nav */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50 pointer-events-none">
        <nav className="nur-nav pointer-events-auto rounded-2xl p-2 flex justify-around items-center max-w-md mx-auto shadow-xl">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`relative flex flex-col items-center justify-center px-3 py-1.5 rounded-xl transition-all duration-200 active:scale-95 ${
                  isActive 
                    ? 'text-emerald-600 dark:text-amber-400 font-bold' 
                    : 'text-stone-400 dark:text-stone-500 hover:text-stone-600'
                }`}
              >
                {isActive && (
                  <div className="absolute inset-0 bg-emerald-500/10 dark:bg-amber-400/15 rounded-xl -z-10 animate-fadeIn"></div>
                )}
                <i className={`fa-solid ${item.icon} text-base ${isActive ? 'scale-110' : ''} transition-transform`}></i>
                <span className="text-[9px] font-semibold mt-1 tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
};

export default Layout;

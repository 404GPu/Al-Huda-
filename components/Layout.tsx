
import React from 'react';
import { View } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: View;
  onViewChange: (view: View) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onViewChange }) => {
  const navItems: { id: View; icon: string; label: string }[] = [
    { id: 'home', icon: 'fa-house', label: 'Home' },
    { id: 'qibla', icon: 'fa-compass', label: 'Qibla' },
    { id: 'quran', icon: 'fa-book-quran', label: 'Quran' },
    { id: 'scholar', icon: 'fa-mosque', label: 'Scholar' },
    { id: 'tasbih', icon: 'fa-fingerprint', label: 'Tasbih' },
    { id: 'duas', icon: 'fa-hands-praying', label: 'Duas' },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-stone-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-emerald-900 text-emerald-50 h-screen sticky top-0 shadow-xl overflow-hidden">
        <div className="p-8 islamic-pattern">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <span className="text-amber-400 font-quran">نور</span> Nur
          </h1>
          <p className="text-emerald-300 text-xs mt-1 uppercase tracking-widest font-medium">Islamic Companion</p>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all ${
                activeView === item.id 
                  ? 'bg-emerald-800 text-amber-400 shadow-inner' 
                  : 'hover:bg-emerald-800/50 text-emerald-200'
              }`}
            >
              <i className={`fa-solid ${item.icon} text-lg w-6`}></i>
              <span className="font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 text-xs text-emerald-400 border-t border-emerald-800">
          <p>© 2024 Nur Companion</p>
          <p>Guided by Wisdom</p>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto pb-24 md:pb-8">
        <header className="md:hidden bg-emerald-900 p-4 text-emerald-50 sticky top-0 z-50 flex justify-between items-center shadow-md">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <span className="text-amber-400 font-quran">نور</span> Nur
          </h1>
          <div className="w-8 h-8 bg-emerald-800 rounded-full flex items-center justify-center">
             <i className="fa-solid fa-user text-xs"></i>
          </div>
        </header>
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-stone-200 px-6 py-3 flex justify-between items-center z-50">
        <div className="flex justify-between w-full">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              className={`flex flex-col items-center gap-1 transition-colors ${
                activeView === item.id ? 'text-emerald-700' : 'text-stone-400'
              }`}
            >
              <i className={`fa-solid ${item.icon} text-xl`}></i>
              <span className="text-[10px] font-bold uppercase tracking-tighter">{item.label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
};

export default Layout;

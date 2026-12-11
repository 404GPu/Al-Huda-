import React, { createContext, useContext, useState, useEffect } from 'react';
import { ThemeMode } from './types';

interface ThemeContextType {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('nur_theme');
    if (saved === 'night' || saved === 'light') return saved;
    return 'light';
  });

  useEffect(() => {
    localStorage.setItem('nur_theme', theme);
    const root = document.documentElement;
    const body = document.body;
    if (theme === 'night') {
      root.classList.add('dark', 'night-mode');
      body.classList.add('bg-[#0b120d]', 'text-stone-100');
      body.classList.remove('bg-stone-50', 'text-stone-900');
    } else {
      root.classList.remove('dark', 'night-mode');
      body.classList.add('bg-stone-50', 'text-stone-900');
      body.classList.remove('bg-[#0b120d]', 'text-stone-100');
    }
  }, [theme]);

  const toggleTheme = () => {
    setThemeState(prev => (prev === 'light' ? 'night' : 'light'));
  };

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

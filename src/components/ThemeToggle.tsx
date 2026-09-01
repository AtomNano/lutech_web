import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ className?: string; size?: 'sm' | 'md' }> = ({ 
  className = '',
  size = 'md'
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      id="global-theme-toggle-btn"
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
      title={theme === 'dark' ? 'Mode Terang (Light Mode)' : 'Mode Gelap (Dark Mode)'}
      className={`relative inline-flex items-center gap-1.5 px-3 py-2 rounded-xl transition-all duration-300 font-semibold border ${
        theme === 'dark'
          ? 'bg-neutral-900 border-neutral-800 text-amber-400 hover:bg-neutral-800 hover:border-amber-500/40 shadow-sm'
          : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100 hover:border-amber-400 shadow-sm'
      } ${size === 'sm' ? 'text-xs py-1.5 px-2.5' : 'text-xs'} ${className}`}
    >
      {theme === 'dark' ? (
        <>
          <Sun className="w-4 h-4 text-amber-400 animate-spin-slow" />
          <span className="hidden sm:inline">Terang</span>
        </>
      ) : (
        <>
          <Moon className="w-4 h-4 text-neutral-700" />
          <span className="hidden sm:inline">Gelap</span>
        </>
      )}
    </button>
  );
};

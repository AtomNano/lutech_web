import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC<{ 
  className?: string; 
  size?: 'sm' | 'md';
  showLabel?: boolean;
}> = ({ 
  className = '',
  size = 'md',
  showLabel = false,
}) => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      id="global-theme-toggle-btn"
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Ganti ke Mode Terang' : 'Ganti ke Mode Gelap'}
      title={theme === 'dark' ? 'Mode Terang (Light Mode)' : 'Mode Gelap (Dark Mode)'}
      className={`relative inline-flex items-center justify-center rounded-xl transition-all duration-200 border cursor-pointer select-none active:scale-95 ${
        theme === 'dark'
          ? 'bg-neutral-900/90 border-neutral-800 text-amber-400 hover:bg-neutral-800 hover:border-amber-500/40 hover:text-amber-300'
          : 'bg-white border-neutral-200 text-neutral-700 hover:bg-neutral-100 hover:text-neutral-950 hover:border-neutral-300'
      } ${
        showLabel 
          ? 'px-3 py-2 gap-2 text-xs font-semibold' 
          : size === 'sm' 
            ? 'w-8 h-8' 
            : 'w-9 h-9 sm:w-10 sm:h-10'
      } ${className}`}
    >
      {theme === 'dark' ? (
        <>
          <Sun className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-amber-400 transition-transform duration-300 hover:rotate-45`} />
          {showLabel && <span>Terang</span>}
        </>
      ) : (
        <>
          <Moon className={`${size === 'sm' ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-neutral-700 transition-transform duration-300 hover:-rotate-12`} />
          {showLabel && <span>Gelap</span>}
        </>
      )}
    </button>
  );
};

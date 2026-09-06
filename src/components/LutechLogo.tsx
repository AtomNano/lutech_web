import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface LutechLogoProps {
  className?: string;
  variant?: 'full' | 'icon' | 'monogram' | 'horizontal';
  theme?: 'dark' | 'light' | 'gold';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
}

export const LutechLogo: React.FC<LutechLogoProps> = ({
  className = '',
  variant = 'full',
  theme: explicitTheme,
  size = 'md',
  showSubtitle = true,
}) => {
  const { theme: activeContextTheme } = useTheme();
  const currentTheme = explicitTheme || activeContextTheme || 'dark';
  const isLight = currentTheme === 'light';

  // Size mapping
  const iconSizes = {
    sm: 'w-7 h-7',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
    xl: 'w-20 h-20',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-3xl',
    xl: 'text-4xl',
  };

  const subtitleSizes = {
    sm: 'text-[7px] tracking-[0.2em]',
    md: 'text-[9px] tracking-[0.25em]',
    lg: 'text-[11px] tracking-[0.3em]',
    xl: 'text-xs tracking-[0.35em]',
  };

  // Monogram Logo (Hexagon with LT)
  if (variant === 'monogram') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        <svg
          viewBox="0 0 100 115"
          className={iconSizes[size]}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Hexagon Outline */}
          <path
            d="M50 5 L92 29.5 V78.5 L50 103 L8 78.5 V29.5 Z"
            stroke={isLight ? '#cbd5e1' : '#2B2B2B'}
            strokeWidth="8"
            strokeLinejoin="round"
            fill={isLight ? '#ffffff' : '#0D0D0D'}
          />
          {/* L in Deep Slate (Light) or White (Dark) */}
          <path
            d="M32 35 V75 H52"
            stroke={isLight ? '#0f172a' : '#FFFFFF'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* T in Golden Amber */}
          <path
            d="M48 45 H78 M63 45 V75"
            stroke={isLight ? '#d97706' : '#FFC107'}
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  // Vector Icon for Laptop + Crossed Tools Speech Bubble
  const renderLaptopIcon = (customSize?: string) => (
    <svg
      viewBox="0 0 120 100"
      className={customSize || iconSizes[size]}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Laptop Screen Frame */}
      <rect
        x="12"
        y="14"
        width="82"
        height="56"
        rx="5"
        stroke={isLight ? '#0f172a' : '#FFFFFF'}
        strokeWidth="6"
        fill={isLight ? '#0f172a' : '#0D0D0D'}
      />
      {/* Screen Inner Display Area */}
      <rect
        x="19"
        y="21"
        width="68"
        height="42"
        rx="2"
        fill={isLight ? '#1e293b' : '#141414'}
      />

      {/* Laptop Gold Base with Center Notch */}
      <path
        d="M2 74 C2 71 5 70 8 70 H104 C107 70 110 71 110 74 L114 83 C115 85 113 87 110 87 H2 C-1 87 -3 85 -2 83 Z"
        fill={isLight ? '#f59e0b' : '#FFC107'}
      />
      {/* Base Notch Accent */}
      <path
        d="M48 70 H64 V73 C64 74.5 62.5 76 61 76 H51 C49.5 76 48 74.5 48 73 Z"
        fill={isLight ? '#0f172a' : '#0D0D0D'}
      />

      {/* Speech Bubble / Tool Badge Top Right */}
      <g transform="translate(68, 4)">
        {/* Circular Bubble with Tail */}
        <circle
          cx="22"
          cy="22"
          r="19"
          fill={isLight ? '#0f172a' : '#0D0D0D'}
          stroke={isLight ? '#0f172a' : '#FFFFFF'}
          strokeWidth="4"
        />
        {/* Tail point */}
        <path
          d="M7 29 L2 38 L14 34 Z"
          fill={isLight ? '#0f172a' : '#0D0D0D'}
          stroke={isLight ? '#0f172a' : '#FFFFFF'}
          strokeWidth="3"
        />
        
        {/* Crossed Wrenches / Tools */}
        <g transform="translate(13, 13) scale(0.75)">
          {/* Wrench 1 */}
          <path
            d="M4 20 L16 8 M16 8 L19 5 C20 4 22 4 23 5 C24 6 24 8 23 9 L20 12 M4 20 L2 22 C1 23 1 25 2 26 C3 27 5 27 6 26 L8 24"
            stroke={isLight ? '#fbbf24' : '#FFC107'}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Wrench 2 */}
          <path
            d="M20 20 L8 8 M8 8 L5 5 C4 4 2 4 1 5 C0 6 0 8 1 9 L4 12 M20 20 L22 22 C23 23 23 25 22 26 C21 27 19 27 18 26 L16 24"
            stroke={isLight ? '#fbbf24' : '#FFC107'}
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </svg>
  );

  if (variant === 'icon') {
    return (
      <div className={`inline-flex items-center justify-center ${className}`}>
        {renderLaptopIcon()}
      </div>
    );
  }

  // Full / Horizontal Brand Logo
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className="shrink-0 transition-transform duration-300 group-hover:scale-105">
        {renderLaptopIcon()}
      </div>

      <div className="flex flex-col justify-center">
        {/* Main Brand Name "LUTECH" */}
        <div className="flex items-center tracking-wider leading-none">
          <span className={`font-black ${textSizes[size]} font-heading ${isLight ? 'text-neutral-900' : 'text-white'}`}>
            LU
          </span>
          <span className={`font-black ${textSizes[size]} font-heading ${isLight ? 'text-amber-600' : 'text-[#FFC107]'}`}>
            TECH
          </span>
        </div>

        {/* Subtitle "— SERVICE & SOLUTION —" */}
        {showSubtitle && (
          <div className="flex items-center gap-1.5 mt-1">
            <span className={`h-[1.5px] w-2.5 ${isLight ? 'bg-amber-600' : 'bg-[#FFC107]'} opacity-80`} />
            <span className={`font-bold uppercase ${subtitleSizes[size]} ${isLight ? 'text-neutral-500' : 'text-neutral-300'} font-heading tracking-widest`}>
              SERVICE & SOLUTION
            </span>
            <span className={`h-[1.5px] w-2.5 ${isLight ? 'bg-amber-600' : 'bg-[#FFC107]'} opacity-80`} />
          </div>
        )}
      </div>
    </div>
  );
};

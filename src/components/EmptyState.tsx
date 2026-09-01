import React from 'react';
import { 
  LucideIcon, 
  SearchX, 
  Video, 
  Layers, 
  Wrench, 
  ArrowRight, 
  RefreshCw, 
  PhoneCall, 
  Sparkles,
  Inbox
} from 'lucide-react';

interface EmptyStateProps {
  icon?: LucideIcon;
  badgeText?: string;
  title: string;
  description: string;
  primaryAction?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
  secondaryAction?: {
    label: string;
    onClick?: () => void;
    href?: string;
    icon?: LucideIcon;
  };
  suggestions?: string[];
  onSelectSuggestion?: (suggestion: string) => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon = Inbox,
  badgeText,
  title,
  description,
  primaryAction,
  secondaryAction,
  suggestions,
  onSelectSuggestion,
  className = '',
}) => {
  return (
    <div className={`w-full max-w-2xl mx-auto p-8 sm:p-10 rounded-3xl bg-neutral-900/90 dark:bg-[#141414] border border-neutral-800 dark:border-[#2B2B2B] shadow-2xl text-center space-y-6 backdrop-blur-md ${className}`}>
      
      {/* Icon with Ambient Halo */}
      <div className="relative mx-auto w-20 h-20 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-[#FFC107]/10 blur-xl animate-pulse" />
        <div className="relative w-16 h-16 rounded-2xl bg-neutral-800/80 dark:bg-neutral-900 border border-[#FFC107]/30 text-[#FFC107] flex items-center justify-center shadow-lg">
          <Icon className="w-8 h-8 stroke-[1.75]" />
        </div>
      </div>

      {/* Text Content */}
      <div className="space-y-2 max-w-lg mx-auto">
        {badgeText && (
          <span className="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#FFC107]/10 text-[#FFC107] border border-[#FFC107]/20 mb-1">
            {badgeText}
          </span>
        )}
        <h3 className="font-heading font-bold text-xl sm:text-2xl text-white tracking-tight">
          {title}
        </h3>
        <p className="text-sm text-neutral-400 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Suggested Quick Picks (if applicable) */}
      {suggestions && suggestions.length > 0 && onSelectSuggestion && (
        <div className="pt-2 border-t border-neutral-800/80 max-w-md mx-auto space-y-2">
          <p className="text-xs font-semibold text-neutral-400">Coba cek nomor tiket contoh berikut:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {suggestions.map((sugg) => (
              <button
                key={sugg}
                type="button"
                onClick={() => onSelectSuggestion(sugg)}
                className="px-3 py-1.5 rounded-lg bg-neutral-800/80 hover:bg-neutral-800 border border-neutral-700 hover:border-[#FFC107]/60 text-[#FFC107] font-mono text-xs transition-all active:scale-95"
              >
                {sugg}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      {(primaryAction || secondaryAction) && (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          {primaryAction && (
            <button
              type="button"
              onClick={primaryAction.onClick}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-neutral-950 font-bold text-sm shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              {primaryAction.icon && <primaryAction.icon className="w-4 h-4" />}
              <span>{primaryAction.label}</span>
            </button>
          )}

          {secondaryAction && (
            secondaryAction.href ? (
              <a
                href={secondaryAction.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-sm border border-neutral-700 hover:border-neutral-600 flex items-center justify-center gap-2 transition-all"
              >
                {secondaryAction.icon && <secondaryAction.icon className="w-4 h-4 text-emerald-400" />}
                <span>{secondaryAction.label}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={secondaryAction.onClick}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-sm border border-neutral-700 hover:border-neutral-600 flex items-center justify-center gap-2 transition-all"
              >
                {secondaryAction.icon && <secondaryAction.icon className="w-4 h-4" />}
                <span>{secondaryAction.label}</span>
              </button>
            )
          )}
        </div>
      )}

    </div>
  );
};

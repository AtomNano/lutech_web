import React, { useState } from 'react';
import { Download, X, Smartphone, Share, CheckCircle2, Sparkles } from 'lucide-react';
import { usePwaInstall } from '../hooks/usePwaInstall';

export const PwaInstallPrompt: React.FC = () => {
  const { canInstall, isInstalled, isIos, isDismissed, installPwa, dismissPrompt } = usePwaInstall();
  const [showIosGuide, setShowIosGuide] = useState(false);

  // If already installed or dismissed, do not render banner
  if (isInstalled || isDismissed) {
    return null;
  }

  // If neither Android/Desktop prompt is ready nor iOS user
  if (!canInstall && !isIos) {
    return null;
  }

  return (
    <>
      {/* Floating PWA Install Banner */}
      <div className="fixed bottom-5 right-5 left-5 sm:left-auto sm:max-w-md z-40 animate-in fade-in slide-in-from-bottom-5 duration-300">
        <div className="bg-neutral-900/95 dark:bg-black/95 backdrop-blur-md border border-amber-500/30 rounded-2xl p-4 shadow-2xl shadow-black/80 flex items-start gap-3.5">
          
          {/* App Icon */}
          <div className="w-12 h-12 rounded-xl bg-neutral-800 border border-amber-500/40 flex items-center justify-center shrink-0 overflow-hidden shadow-xs">
            <img 
              src="/icons/icon-192x192.png" 
              alt="Lutech App Icon" 
              className="w-full h-full object-cover"
              onError={(e) => {
                // Fallback to Smartphone icon if image still caching
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
            <Smartphone className="w-6 h-6 text-amber-400" />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 pr-1">
            <div className="flex items-center gap-1.5 mb-1">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Sparkles className="w-2.5 h-2.5" />
                Aplikasi Resmi
              </span>
              <h4 className="text-sm font-bold text-white tracking-tight truncate">
                Install LUTECH Padang
              </h4>
            </div>
            <p className="text-xs text-neutral-300 dark:text-neutral-400 leading-relaxed line-clamp-2">
              Akses cepat lacak servis, notifikasi status unit, dan konsultasi AI langsung dari layar HP Anda tanpa buka browser.
            </p>

            {/* Action Buttons */}
            <div className="flex items-center gap-2 mt-3">
              {canInstall && (
                <button
                  onClick={installPwa}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Pasang Sekarang</span>
                </button>
              )}

              {isIos && !canInstall && (
                <button
                  onClick={() => setShowIosGuide(true)}
                  className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs active:scale-95"
                >
                  <Share className="w-3.5 h-3.5" />
                  <span>Petunjuk iPhone / iPad</span>
                </button>
              )}

              <button
                onClick={() => dismissPrompt(72)}
                className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Nanti Saja
              </button>
            </div>
          </div>

          {/* Close button */}
          <button
            onClick={() => dismissPrompt(24)}
            className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Tutup banner"
          >
            <X className="w-4 h-4" />
          </button>

        </div>
      </div>

      {/* iOS Installation Instruction Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-neutral-900 border border-amber-500/40 rounded-3xl p-6 max-w-sm w-full shadow-2xl relative">
            <button
              onClick={() => setShowIosGuide(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full bg-neutral-800 text-neutral-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Pasang di iPhone / iPad</h3>
                <p className="text-xs text-neutral-400">Ikuti 2 langkah mudah berikut:</p>
              </div>
            </div>

            <ol className="space-y-3 text-xs text-neutral-300">
              <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-neutral-800/80 border border-neutral-700/60">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-black font-bold flex items-center justify-center shrink-0 text-[11px]">1</span>
                <div>
                  Tekan tombol <strong>Bagikan (Share)</strong> <Share className="inline w-3.5 h-3.5 text-blue-400 mx-1" /> di bilah menu bawah browser Safari.
                </div>
              </li>
              <li className="flex items-start gap-2.5 p-2.5 rounded-xl bg-neutral-800/80 border border-neutral-700/60">
                <span className="w-5 h-5 rounded-full bg-amber-500 text-black font-bold flex items-center justify-center shrink-0 text-[11px]">2</span>
                <div>
                  Gulir ke bawah dan pilih <strong>"Tambah ke Layar Utama" (Add to Home Screen)</strong> 📲.
                </div>
              </li>
            </ol>

            <button
              onClick={() => {
                setShowIosGuide(false);
                dismissPrompt(72);
              }}
              className="w-full mt-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Mengerti, Tutup Panduan</span>
            </button>
          </div>
        </div>
      )}
    </>
  );
};

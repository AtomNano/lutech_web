import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  User, 
  ArrowRight, 
  X, 
  Eye, 
  EyeOff, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Sparkles,
  Info
} from 'lucide-react';
import { StaffUser } from '../types';
import { StorageService } from '../services/storage';

interface AdminLoginProps {
  onSuccess: (user: StaffUser) => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onCancel }) => {
  const staffList = StorageService.getStaffUsers();
  
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  
  // Rate limit / lockout state
  const [isLocked, setIsLocked] = useState(false);
  const [lockCountdown, setLockCountdown] = useState(0);

  // Check initial lock status
  useEffect(() => {
    const attempts = StorageService.getLoginAttempts();
    if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
      setIsLocked(true);
      setLockCountdown(Math.ceil((attempts.lockedUntil - Date.now()) / 1000));
    }
  }, []);

  // Lock countdown timer
  useEffect(() => {
    if (!isLocked || lockCountdown <= 0) return;

    const timer = setInterval(() => {
      setLockCountdown((prev) => {
        if (prev <= 1) {
          setIsLocked(false);
          StorageService.resetLoginAttempts();
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isLocked, lockCountdown]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.getModifierState('CapsLock')) {
      setIsCapsLockOn(true);
    } else {
      setIsCapsLockOn(false);
    }
  };

  const handleQuickSelectStaff = (staff: StaffUser) => {
    setIdentifier(staff.username);
    setPassword(staff.password || '');
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    if (!identifier.trim()) {
      setError('Silakan masukkan Username atau Email staf.');
      return;
    }

    if (!password) {
      setError('Silakan masukkan kata sandi.');
      return;
    }

    const authResult = StorageService.authenticateStaff(identifier, password);

    if (authResult.success && authResult.user) {
      setError('');
      onSuccess(authResult.user);
    } else {
      setError(authResult.error || 'Autentikasi gagal.');
      if (authResult.remainingAttempts !== undefined) {
        setRemainingAttempts(authResult.remainingAttempts);
      }
      
      const attempts = StorageService.getLoginAttempts();
      if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
        setIsLocked(true);
        setLockCountdown(Math.ceil((attempts.lockedUntil - Date.now()) / 1000));
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[75vh] px-4 py-8">
      <div className="w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xl dark:shadow-2xl relative animate-in zoom-in-95 duration-300">
        
        {/* Close Button */}
        <button
          onClick={onCancel}
          className="absolute top-5 right-5 p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800/80 text-neutral-600 hover:text-neutral-950 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-neutral-700 transition-colors cursor-pointer"
          title="Tutup"
        >
          <X className="w-5 h-5" />
        </button>
        
        {/* Icon & Brand Header */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center mb-3 shadow-xs">
            <ShieldCheck className="w-7 h-7 text-amber-600 dark:text-amber-500" />
          </div>
          <h2 className="text-2xl font-heading font-black text-neutral-950 dark:text-white tracking-tight">Portal Staf LUTECH</h2>
          <p className="text-neutral-600 dark:text-neutral-400 text-xs sm:text-sm mt-1 max-w-xs">
            Masuk dengan akun terverifikasi untuk mengelola servis & operasional workshop.
          </p>
        </div>

        {/* Quick Staff Selector (Preset helper) */}
        <div className="mb-6 bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800/80 rounded-2xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
              Pilih Akun Cepat (Staf Workshop)
            </span>
            <span className="text-[10px] text-neutral-500">Klik untuk isi otomatis</span>
          </div>
          
          <div className="grid grid-cols-2 gap-1.5">
            {staffList.map((staff) => {
              const isSelected = identifier.toLowerCase() === staff.username.toLowerCase();
              return (
                <button
                  key={staff.id}
                  type="button"
                  onClick={() => handleQuickSelectStaff(staff)}
                  className={`flex items-center gap-2 p-2 rounded-xl text-left border transition-all cursor-pointer ${
                    isSelected 
                      ? 'bg-amber-50 dark:bg-amber-500/15 border-amber-500 text-neutral-950 dark:text-white shadow-xs font-bold' 
                      : 'bg-white dark:bg-neutral-900/90 border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-neutral-300 dark:hover:border-neutral-700 hover:bg-neutral-50 dark:hover:bg-neutral-800/80'
                  }`}
                >
                  <img 
                    src={staff.avatarUrl} 
                    alt={staff.name} 
                    className="w-7 h-7 rounded-lg object-cover border border-neutral-300 dark:border-neutral-700 shrink-0" 
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold truncate leading-tight text-neutral-900 dark:text-white">{staff.name}</p>
                    <p className="text-[10px] text-neutral-500 dark:text-neutral-400 truncate">{staff.roleLabel}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Lockout Warning Banner */}
        {isLocked ? (
          <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 mb-6 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-500 dark:text-red-400 flex items-center justify-center mx-auto">
              <Clock className="w-5 h-5 animate-spin" />
            </div>
            <h4 className="text-sm font-bold text-red-600 dark:text-red-400">Akun Dikunci Sementara</h4>
            <p className="text-xs text-neutral-700 dark:text-neutral-300">
              Terlalu banyak percobaan gagal. Silakan tunggu <span className="font-bold text-red-600 dark:text-red-400 font-mono text-sm">{lockCountdown} detik</span> sebelum mencoba kembali.
            </p>
          </div>
        ) : null}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Identifier (Username / Email) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Username atau Email Staf
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400 dark:text-neutral-500">
                <User className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setError('');
                }}
                disabled={isLocked}
                placeholder="Contoh: owner atau fikri"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-amber-500 text-sm transition-colors disabled:opacity-50"
                autoFocus
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Kata Sandi Pribadi
              </label>
              {isCapsLockOn && (
                <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" />
                  CAPS LOCK AKTIF
                </span>
              )}
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400 dark:text-neutral-500">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError('');
                }}
                onKeyDown={handleKeyDown}
                onKeyUp={handleKeyDown}
                disabled={isLocked}
                placeholder="Masukkan kata sandi..."
                className="w-full pl-10 pr-12 py-3 rounded-xl bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-800 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-600 focus:outline-none focus:border-amber-500 text-sm tracking-wide font-mono transition-colors disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400 hover:text-neutral-700 dark:text-neutral-500 dark:hover:text-neutral-300 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error & Warning Message */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium">{error}</p>
                {remainingAttempts !== null && remainingAttempts > 0 && (
                  <p className="text-[11px] text-red-500/80 dark:text-red-400/80 mt-0.5">
                    Tersisa {remainingAttempts} kali percobaan lagi sebelum akun ditangguhkan.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLocked}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            <span>Verifikasi & Masuk Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Security Note Footer */}
        <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-500">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
            Rate Limit & Session Protected
          </span>
          <span className="text-neutral-400 dark:text-neutral-600 font-mono">v2.4 SecAuth</span>
        </div>

      </div>
    </div>
  );
};

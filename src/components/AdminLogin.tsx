import React, { useState, useEffect, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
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
  CheckCircle2
} from 'lucide-react';
import { StaffUser } from '../types';
import { StorageService } from '../services/storage';
import { FirebaseService } from '../services/firebaseService';

interface AdminLoginProps {
  onSuccess: (user: StaffUser) => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onSuccess, onCancel }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isCapsLockOn, setIsCapsLockOn] = useState(false);
  const [error, setError] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState<number | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    // Check lock status
    const currentAttempts = StorageService.getLoginAttempts();
    if (currentAttempts.lockedUntil && Date.now() < currentAttempts.lockedUntil) {
      setIsLocked(true);
      setLockCountdown(Math.ceil((currentAttempts.lockedUntil - Date.now()) / 1000));
      return;
    } else if (isLocked) {
      setIsLocked(false);
      StorageService.resetLoginAttempts();
    }

    if (!identifier.trim()) {
      setError('Silakan masukkan Username atau Email staf.');
      return;
    }

    if (!password) {
      setError('Silakan masukkan kata sandi.');
      return;
    }

    const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
    if (siteKey && !recaptchaToken) {
      setError('Mohon selesaikan verifikasi "Saya bukan robot" (reCAPTCHA).');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const localStaffList = StorageService.getStaffUsers();
      const authResult = await FirebaseService.authenticateStaff(identifier, password, localStaffList);

      if (authResult.success && authResult.user) {
        StorageService.resetLoginAttempts();
        StorageService.saveAuthSession(authResult.user);
        setError('');
        onSuccess(authResult.user);
      } else {
        setError(authResult.error || 'Autentikasi gagal.');
        if (recaptchaRef.current) recaptchaRef.current.reset();
        setRecaptchaToken(null);

        if (authResult.remainingAttempts !== undefined) {
          setRemainingAttempts(authResult.remainingAttempts);
        }
        
        const attempts = StorageService.getLoginAttempts();
        if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
          setIsLocked(true);
          setLockCountdown(Math.ceil((attempts.lockedUntil - Date.now()) / 1000));
        }
      }
    } catch (err: any) {
      console.error('AdminLogin error:', err);
      setError(err?.message || 'Gagal menghubungi server database.');
      if (recaptchaRef.current) recaptchaRef.current.reset();
      setRecaptchaToken(null);
    } finally {
      setIsLoading(false);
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

        {/* Secure Workshop Notice */}
        <div className="mb-6 bg-neutral-50 dark:bg-black/40 border border-neutral-200 dark:border-neutral-800/80 rounded-2xl p-3.5 flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
          <div className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
            <p className="font-bold text-neutral-900 dark:text-white">Akses Khusus Manajemen & Teknisi</p>
            <p>Customer dapat mengecek progres unit cukup dengan <strong>Nomor Tiket & WhatsApp</strong> di menu Lacak Tiket tanpa perlu akun login.</p>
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
                placeholder="Contoh: admin atau ridho"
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

          {/* Google reCAPTCHA v2 */}
          {import.meta.env.VITE_RECAPTCHA_SITE_KEY && (
            <div className="flex justify-center overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2 shadow-sm">
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={(token) => {
                  setRecaptchaToken(token);
                  setError('');
                }}
                onExpired={() => setRecaptchaToken(null)}
                theme="dark"
              />
            </div>
          )}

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
            disabled={isLocked || isLoading}
            className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer"
          >
            {isLoading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
                <span>Memverifikasi...</span>
              </>
            ) : (
              <>
                <span>Verifikasi &amp; Masuk Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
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

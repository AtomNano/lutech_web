import React, { useState, useEffect, useRef } from 'react';
import ReCAPTCHA from 'react-google-recaptcha';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  ArrowRight, 
  X, 
  Eye, 
  EyeOff, 
  AlertTriangle, 
  Clock, 
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Key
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
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isGsiRendered, setIsGsiRendered] = useState(false);
  const [showGoogleGuideModal, setShowGoogleGuideModal] = useState(false);
  const [customClientIdInput, setCustomClientIdInput] = useState('');
  const [clientIdSavedMsg, setClientIdSavedMsg] = useState(false);

  const recaptchaRef = useRef<ReCAPTCHA>(null);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);

  // Rate limit / lockout state
  const [isLocked, setIsLocked] = useState(false);
  const [lockCountdown, setLockCountdown] = useState(0);

  // Effective Google Client ID (from .env or localStorage for instant testing)
  const [activeGoogleClientId, setActiveGoogleClientId] = useState<string>(() => {
    return import.meta.env.VITE_GOOGLE_CLIENT_ID || localStorage.getItem('lutek_google_client_id') || '';
  });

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

  // Google Identity Services (GSI) Initialization
  useEffect(() => {
    if (!activeGoogleClientId) {
      setIsGsiRendered(false);
      return;
    }

    let retryTimeout: any;
    let checkTimeout: any;

    const initGsi = () => {
      if ((window as any).google?.accounts?.id) {
        try {
          (window as any).google.accounts.id.initialize({
            client_id: activeGoogleClientId,
            callback: handleGoogleCredentialResponse,
            auto_select: false,
            cancel_on_tap_outside: true,
          });

          if (googleBtnContainerRef.current) {
            googleBtnContainerRef.current.innerHTML = '';
            (window as any).google.accounts.id.renderButton(
              googleBtnContainerRef.current,
              {
                type: 'standard',
                shape: 'rectangular',
                theme: 'outline',
                text: 'signin_with',
                size: 'large',
                logo_alignment: 'left',
                width: 320
              }
            );

            // Check if Google GSI rendered an iframe or children into the container
            checkTimeout = setTimeout(() => {
              if (googleBtnContainerRef.current && (googleBtnContainerRef.current.children.length > 0 || googleBtnContainerRef.current.querySelector('iframe'))) {
                setIsGsiRendered(true);
              } else {
                setIsGsiRendered(false);
              }
            }, 700);
          }
        } catch (e) {
          console.warn('GSI Init warning:', e);
          setIsGsiRendered(false);
        }
      } else {
        retryTimeout = setTimeout(initGsi, 300);
      }
    };

    initGsi();

    return () => {
      if (retryTimeout) clearTimeout(retryTimeout);
      if (checkTimeout) clearTimeout(checkTimeout);
    };
  }, [activeGoogleClientId]);

  const handleGoogleCredentialResponse = async (response: any) => {
    if (!response?.credential) return;
    setIsGoogleLoading(true);
    setError('');

    try {
      const authResult = await FirebaseService.authenticateWithGoogle(response.credential);
      if (authResult.success && authResult.user) {
        StorageService.resetLoginAttempts();
        StorageService.saveAuthSession(authResult.user);
        setError('');
        onSuccess(authResult.user);
      } else {
        setError(authResult.error || 'Akses ditolak: Akun Google belum terdaftar.');
      }
    } catch (err: any) {
      console.error('Google login error:', err);
      setError(err?.message || 'Gagal terhubung saat verifikasi Google.');
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleGoogleClick = () => {
    if (!activeGoogleClientId) {
      setShowGoogleGuideModal(true);
      return;
    }

    if ((window as any).google?.accounts?.id) {
      (window as any).google.accounts.id.prompt((notification: any) => {
        if (notification.isNotDisplayed() || notification.isSkippedMoment()) {
          console.log('Google One-Tap suppressed or origin blocked, opening OAuth guide / prompt.');
          setShowGoogleGuideModal(true);
        }
      });
    } else {
      setShowGoogleGuideModal(true);
    }
  };

  const handleSaveCustomClientId = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customClientIdInput.trim();
    if (!clean) return;
    localStorage.setItem('lutek_google_client_id', clean);
    setActiveGoogleClientId(clean);
    setClientIdSavedMsg(true);
    setTimeout(() => {
      setClientIdSavedMsg(false);
      setShowGoogleGuideModal(false);
    }, 1500);
  };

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
      setError('Silakan masukkan Email staf yang terdaftar.');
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
      const authResult = await FirebaseService.authenticateStaff(identifier, password, recaptchaToken || undefined);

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
            <p>Hanya akun email yang telah <strong>didaftarkan oleh Super Admin</strong> yang diizinkan mengakses dashboard internal.</p>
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

        {/* ======================================================== */}
        {/* GOOGLE ONE-CLICK SIGN IN */}
        {/* ======================================================== */}
        <div className="space-y-2 mb-5">
          <div className="relative flex justify-center w-full">
            {/* Official GSI iframe container */}
            <div 
              ref={googleBtnContainerRef} 
              className={`w-full flex justify-center min-h-[44px] ${isGsiRendered && !isGoogleLoading ? 'block' : 'hidden'}`}
            ></div>

            {/* Always visible custom fallback if official GSI iframe failed to render or during verification */}
            {(!isGsiRendered || isGoogleLoading) && (
              <button
                type="button"
                onClick={handleGoogleClick}
                disabled={isLocked || isGoogleLoading}
                className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-neutral-50 dark:bg-neutral-800 dark:hover:bg-neutral-750 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-100 font-bold text-sm flex items-center justify-center gap-3 shadow-xs hover:shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {isGoogleLoading ? (
                  <>
                    <svg className="w-4 h-4 animate-spin text-amber-500" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    <span>Memverifikasi Akun Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Masuk Instan dengan Akun Google</span>
                  </>
                )}
              </button>
            )}
          </div>
          <div className="flex items-center justify-between text-[11px] text-neutral-500 px-1">
            <span>Akses cepat untuk email Google staf terdaftar</span>
            <button
              type="button"
              onClick={() => setShowGoogleGuideModal(true)}
              className="text-amber-600 dark:text-amber-500 hover:underline flex items-center gap-1 font-semibold cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Pengaturan OAuth</span>
            </button>
          </div>
        </div>

        {/* Separator Divider */}
        <div className="relative my-6 text-center">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-neutral-200 dark:border-neutral-800"></div>
          </div>
          <span className="relative px-3 bg-white dark:bg-neutral-900 text-[10px] font-bold tracking-wider text-neutral-400 dark:text-neutral-500 uppercase">
            Atau Masuk dengan Email &amp; Password
          </span>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email Staf Terdaftar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                Email Staf Terdaftar
              </label>
              <span className="text-[10px] text-neutral-400">Didata oleh Super Admin</span>
            </div>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-neutral-400 dark:text-neutral-500">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value);
                  setError('');
                }}
                disabled={isLocked}
                placeholder="Contoh: luthfi2264a@gmail.com"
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
            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-start gap-2.5 animate-in fade-in">
              <AlertTriangle className="w-4 h-4 text-red-500 dark:text-red-400 shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium leading-relaxed">{error}</p>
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
                <span>Memverifikasi Akun...</span>
              </>
            ) : (
              <>
                <span>Masuk Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Security Note Footer */}
        <div className="mt-6 pt-4 border-t border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between text-[11px] text-neutral-500">
          <span className="flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-500" />
            Whitelist Protected
          </span>
          <span className="text-neutral-400 dark:text-neutral-600 font-mono">LUTECH v2.5 SSO</span>
        </div>

      </div>

      {/* ======================================================== */}
      {/* GOOGLE CLIENT ID GUIDE / ACTIVATION MODAL */}
      {/* ======================================================== */}
      {showGoogleGuideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-7 max-w-lg w-full shadow-2xl relative">
            <button
              onClick={() => setShowGoogleGuideModal(false)}
              className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                <Key className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-neutral-900 dark:text-white">Aktivasi Google Sign-In</h3>
                <p className="text-xs text-neutral-500">Panduan menghubungkan Google Cloud Console</p>
              </div>
            </div>

            <div className="space-y-3 text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed mb-5">
              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <p className="font-bold text-neutral-900 dark:text-white">Langkah Cepat (2 Menit):</p>
                <ol className="list-decimal pl-4 space-y-1">
                  <li>Buka <a href="https://console.cloud.google.com/apis/credentials" target="_blank" rel="noreferrer" className="text-blue-500 underline inline-flex items-center gap-0.5">Google Cloud Credentials <ExternalLink className="w-3 h-3" /></a></li>
                  <li>Klik <strong>+ CREATE CREDENTIALS</strong> &rarr; <strong>OAuth client ID</strong>.</li>
                  <li>Application type: <strong>Web application</strong>.</li>
                  <li>Pada <strong>Authorized JavaScript origins</strong>, tambahkan:
                    <div className="font-mono text-[11px] bg-neutral-200 dark:bg-black p-1.5 rounded-md mt-1 text-neutral-900 dark:text-neutral-100 select-all">
                      https://lutech.luthfiserver.site
                    </div>
                  </li>
                  <li>Salin <strong>Client ID</strong> (contoh: <code className="text-neutral-800 dark:text-neutral-200">xxxx.apps.googleusercontent.com</code>).</li>
                </ol>
              </div>

              <form onSubmit={handleSaveCustomClientId} className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-neutral-800 dark:text-neutral-200">
                  Tempelkan Google Client ID Anda di sini:
                </label>
                <input
                  type="text"
                  value={customClientIdInput}
                  onChange={(e) => setCustomClientIdInput(e.target.value)}
                  placeholder="xxxx-xxxx.apps.googleusercontent.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-black border border-neutral-300 dark:border-neutral-700 text-xs font-mono text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  disabled={!customClientIdInput.trim()}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all disabled:opacity-50 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan &amp; Aktifkan Tombol Google</span>
                </button>
              </form>

              {clientIdSavedMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-medium text-center">
                  ✅ Google Client ID berhasil disimpan! Mengaktifkan login...
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-400 flex items-center justify-between">
              <span>Keamanan terjamin oleh Google OAuth 2.0</span>
              <button
                type="button"
                onClick={() => setShowGoogleGuideModal(false)}
                className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white font-semibold"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

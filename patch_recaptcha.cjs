const fs = require('fs');
let code = fs.readFileSync('src/components/AdminLogin.tsx', 'utf8');

// 1. Add import for ReCAPTCHA
const importTarget = "import { ShieldCheck, LogIn, KeyRound, User } from 'lucide-react';";
const importReplacement = "import { ShieldCheck, LogIn, KeyRound, User } from 'lucide-react';\nimport ReCAPTCHA from 'react-google-recaptcha';";
code = code.replace(importTarget, importReplacement);

// 2. Add ReCAPTCHA reference and state
const stateTarget = `  const [captchaNum1, setCaptchaNum1] = useState(0);
  const [captchaNum2, setCaptchaNum2] = useState(0);
  const [captchaInput, setCaptchaInput] = useState('');`;
const stateReplacement = `  const recaptchaRef = React.useRef<ReCAPTCHA>(null);
  const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);`;
code = code.replace(stateTarget, stateReplacement);

// 3. Remove generateCaptcha
const useEffectTarget = `  // Initialize Captcha on mount
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    setCaptchaNum1(Math.floor(Math.random() * 9) + 1); // 1-9
    setCaptchaNum2(Math.floor(Math.random() * 9) + 1); // 1-9
    setCaptchaInput('');
  };`;
code = code.replace(useEffectTarget, '');

// 4. Update handleSubmit to check reCAPTCHA token instead of Math Captcha
const submitTarget = `    // Verify Captcha
    if (parseInt(captchaInput) !== (captchaNum1 + captchaNum2)) {
      setError('Jawaban verifikasi keamanan (Captcha) salah. Silakan coba lagi.');
      generateCaptcha();
      return;
    }`;
const submitReplacement = `    // Verify reCAPTCHA
    if (!recaptchaToken && import.meta.env.VITE_RECAPTCHA_SITE_KEY) {
      setError('Mohon selesaikan verifikasi reCAPTCHA.');
      return;
    }`;
code = code.replace(submitTarget, submitReplacement);

// 5. Update failure logic to reset reCAPTCHA
const errorTarget = `      if (!result.success) {
        setError(result.error || 'Terjadi kesalahan saat masuk.');
        generateCaptcha(); // Reset captcha on failed login attempt
      } else if (result.user) {`;
const errorReplacement = `      if (!result.success) {
        setError(result.error || 'Terjadi kesalahan saat masuk.');
        if (recaptchaRef.current) {
          recaptchaRef.current.reset();
        }
        setRecaptchaToken(null);
      } else if (result.user) {`;
code = code.replace(errorTarget, errorReplacement);

// 6. Replace Math Captcha UI with reCAPTCHA UI
const uiTarget = `          {/* Math Captcha Security */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300">
              Verifikasi Keamanan (Captcha)
            </label>
            <div className="flex gap-3">
              <div className="flex-1 flex items-center justify-center bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-xl font-mono text-sm font-bold text-neutral-800 dark:text-neutral-200">
                Berapa {captchaNum1} + {captchaNum2} ?
              </div>
              <input
                type="number"
                value={captchaInput}
                onChange={(e) => setCaptchaInput(e.target.value)}
                placeholder="Hasil"
                className="w-24 px-4 py-3 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 text-sm text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-colors text-center font-bold"
                disabled={isLocked}
                required
              />
            </div>
          </div>`;
const uiReplacement = `          {/* Google reCAPTCHA v2 */}
          {import.meta.env.VITE_RECAPTCHA_SITE_KEY && (
            <div className="flex justify-center overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2 shadow-sm">
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={(token) => setRecaptchaToken(token)}
                onExpired={() => setRecaptchaToken(null)}
                theme="light" // reCAPTCHA v2 doesn't auto-switch dark mode well without full re-render
              />
            </div>
          )}`;
code = code.replace(uiTarget, uiReplacement);

fs.writeFileSync('src/components/AdminLogin.tsx', code);

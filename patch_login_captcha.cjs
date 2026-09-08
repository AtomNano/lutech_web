const fs = require('fs');
let code = fs.readFileSync('src/components/AdminLogin.tsx', 'utf8');

// 1. Add state for math captcha
const stateTarget = `  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);`;
const stateReplacement = `  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Security: Math Captcha
  const [captchaNum1, setCaptchaNum1] = useState(0);
  const [captchaNum2, setCaptchaNum2] = useState(0);
  const [captchaInput, setCaptchaInput] = useState('');

  // Initialize Captcha on mount
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    setCaptchaNum1(Math.floor(Math.random() * 9) + 1); // 1-9
    setCaptchaNum2(Math.floor(Math.random() * 9) + 1); // 1-9
    setCaptchaInput('');
  };`;
code = code.replace(stateTarget, stateReplacement);

// 2. Modify handleSubmit to check captcha
const submitTarget = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Mohon isi Username/Email dan Kata Sandi.');
      return;
    }

    setIsLoading(true);`;
const submitReplacement = `  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!identifier.trim() || !password) {
      setError('Mohon isi Username/Email dan Kata Sandi.');
      return;
    }

    // Verify Captcha
    if (parseInt(captchaInput) !== (captchaNum1 + captchaNum2)) {
      setError('Jawaban verifikasi keamanan (Captcha) salah. Silakan coba lagi.');
      generateCaptcha();
      return;
    }

    setIsLoading(true);`;
code = code.replace(submitTarget, submitReplacement);

// 3. Reset Captcha on error from login API
const submitErrorTarget = `      if (!result.success) {
        setError(result.error || 'Terjadi kesalahan saat masuk.');
      } else if (result.user) {`;
const submitErrorReplacement = `      if (!result.success) {
        setError(result.error || 'Terjadi kesalahan saat masuk.');
        generateCaptcha(); // Reset captcha on failed login attempt
      } else if (result.user) {`;
code = code.replace(submitErrorTarget, submitErrorReplacement);

// 4. Render Captcha UI
const renderTarget = `          <button
            type="submit"
            disabled={isLoading || isLocked}`;
const renderReplacement = `          {/* Math Captcha Security */}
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
          </div>

          <button
            type="submit"
            disabled={isLoading || isLocked}`;
code = code.replace(renderTarget, renderReplacement);

fs.writeFileSync('src/components/AdminLogin.tsx', code);

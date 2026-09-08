const fs = require('fs');

// Ensure we use the proper environment variable syntax for Vite and reading the site key
let code = fs.readFileSync('src/components/AdminLogin.tsx', 'utf8');

// Replace any import.meta.env accesses with checking if it exists first safely
// (This is just to make sure if the env var isn't there, it doesn't crash)
const target = `    if (!recaptchaToken && import.meta.env.VITE_RECAPTCHA_SITE_KEY) {`;
const replacement = `    // Verify reCAPTCHA
    const siteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY;
    if (!recaptchaToken && siteKey && siteKey.trim() !== '') {`;
code = code.replace(target, replacement);

const targetUI = `          {import.meta.env.VITE_RECAPTCHA_SITE_KEY && (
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
const replacementUI = `          {import.meta.env.VITE_RECAPTCHA_SITE_KEY && import.meta.env.VITE_RECAPTCHA_SITE_KEY.trim() !== '' && (
            <div className="flex justify-center overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 p-2 shadow-sm">
              <ReCAPTCHA
                ref={recaptchaRef}
                sitekey={import.meta.env.VITE_RECAPTCHA_SITE_KEY}
                onChange={(token) => setRecaptchaToken(token)}
                onExpired={() => setRecaptchaToken(null)}
                theme="light" 
              />
            </div>
          )}`;
code = code.replace(targetUI, replacementUI);

fs.writeFileSync('src/components/AdminLogin.tsx', code);

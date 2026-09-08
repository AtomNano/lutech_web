const fs = require('fs');

// Add a test reCAPTCHA site key to .env for development purposes
// (This is Google's official testing key that always passes)
const envContent = `VITE_RECAPTCHA_SITE_KEY=6LeIxAcTAAAAAJcZVRqyHh71UMIEGNQ_MXjiZKhI`;

fs.writeFileSync('.env', envContent, { flag: 'a' });
fs.writeFileSync('.env.example', '\nVITE_RECAPTCHA_SITE_KEY=', { flag: 'a' });

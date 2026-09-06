const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentModal.tsx', 'utf8');

// Fix the Selesai & Tutup button
code = code.replace(
  "Selesai & Tutup              <button                type=\"button\"                onClick={() => setSelectedMethod('online')}                className={`py-2.5 px-4 rounded-xl flex flex-col items-center gap-1.5 transition-all ${                  selectedMethod === 'online'                    ? 'bg-blue-600 text-white shadow-md'                    : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-blue-400 hover:text-blue-500'                }`}              >                <Sparkles className=\"w-5 h-5\" />                <span className=\"text-[11px] font-bold\">Xendit (Otomatis)</span>              </button>            </div>",
  "Selesai & Tutup\n              </button>\n            </div>"
);

// Actually, let me just fix that exact broken area which is missing its tags.
code = code.replace(/Selesai & Tutup[\s\S]*?<\/button>\s*<\/div>/, 'Selesai & Tutup\n              </button>\n            </div>');

fs.writeFileSync('src/components/PaymentModal.tsx', code);

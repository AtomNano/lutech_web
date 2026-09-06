const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentModal.tsx', 'utf8');

const regex = /              <button\n                type="button"\n                onClick=\{\(\) => setSelectedMethod\('online'\)\}\n                className=\{`py-2\.5 px-4 rounded-xl flex flex-col items-center gap-1\.5 transition-all \$\{\n                  selectedMethod === 'online'\n                    \? 'bg-blue-600 text-white shadow-md'\n                    : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-blue-400 hover:text-blue-500'\n                \}`\}\n              >\n                <Sparkles className="w-5 h-5" \/>\n                <span className="text-\[11px\] font-bold">Xendit \(Otomatis\)<\/span>\n              <\/button>\n            <\/div>/g;

let count = 0;
code = code.replace(regex, (match) => {
  count++;
  if (count === 1) {
    // Leave the first one (the actual tabs block)
    return match;
  }
  return '              </button>\n            </div>';
});

fs.writeFileSync('src/components/PaymentModal.tsx', code);

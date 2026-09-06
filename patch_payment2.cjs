const fs = require('fs');
let code = fs.readFileSync('src/components/PaymentModal.tsx', 'utf8');

code = code.replace("Selesai & Tutup\n              <button\n                type=\"button\"\n                onClick={() => setSelectedMethod('online')}", "Selesai & Tutup\n              </button>\n            </div>\n\n            {/* Wait this is not the right place for online button! */}\n            <button\n                type=\"button\"\n                onClick={() => setSelectedMethod('online')}");

fs.writeFileSync('src/components/PaymentModal.tsx', code);

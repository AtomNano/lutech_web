const fs = require('fs');
let code = fs.readFileSync('src/components/QrisPaymentModal.tsx', 'utf8');

code = code.replace(/              \)}\n          <\/div>/g, '              )}\n            </div>\n          </div>');
fs.writeFileSync('src/components/QrisPaymentModal.tsx', code);

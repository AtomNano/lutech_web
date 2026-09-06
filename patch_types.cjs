const fs = require('fs');
let code = fs.readFileSync('src/types/index.ts', 'utf8');

code = code.replace(
  "export type PaymentStatus = 'unpaid' | 'down_payment' | 'paid' | 'refunded';",
  "export type PaymentStatus = 'unpaid' | 'down_payment' | 'paid' | 'refunded' | 'pending_verification';"
);

fs.writeFileSync('src/types/index.ts', code);

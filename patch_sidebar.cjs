const fs = require('fs');
let code = fs.readFileSync('src/components/admin/AdminSidebar.tsx', 'utf8');

code = code.replace(
  "export type AdminTab = 'dashboard' | 'tickets' | 'services' | 'portfolios' | 'faq' | 'settings';",
  "export type AdminTab = 'dashboard' | 'tickets' | 'payments' | 'services' | 'portfolios' | 'faq' | 'settings';"
);

// Add the import for CreditCard icon if needed, but let's check what icons are imported first
const importTarget = "import {";
const importReplacement = "import {\n  CreditCard,";
code = code.replace(importTarget, importReplacement);

// Add the nav button
const navTarget = `{ id: 'tickets', label: 'Semua Tiket', icon: Laptop },`;
const navReplacement = `{ id: 'tickets', label: 'Semua Tiket', icon: Laptop },
    { id: 'payments', label: 'Riwayat Pembayaran', icon: CreditCard },`;
code = code.replace(navTarget, navReplacement);

fs.writeFileSync('src/components/admin/AdminSidebar.tsx', code);

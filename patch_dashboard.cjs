const fs = require('fs');
let code = fs.readFileSync('src/components/AdminDashboard.tsx', 'utf8');

// 1. Add import
const importTarget = "import { AdminSidebar, AdminTab } from './admin/AdminSidebar';";
const importReplacement = "import { AdminSidebar, AdminTab } from './admin/AdminSidebar';\nimport { PaymentHistoryTab } from './admin/PaymentHistoryTab';";
code = code.replace(importTarget, importReplacement);

// 2. Add title for payments tab
const titleTarget = "{activeTab === 'tickets' && 'Daftar Tiket & Servis Perangkat'}";
const titleReplacement = "{activeTab === 'tickets' && 'Daftar Tiket & Servis Perangkat'}\n                  {activeTab === 'payments' && 'Riwayat Transaksi & Pendapatan'}";
code = code.replace(titleTarget, titleReplacement);

// 3. Add component rendering
const renderTarget = `      {/* Tab: Tickets Management (CRUD) */}
      {activeTab === 'tickets' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">`;
const renderReplacement = `      {/* Tab: Payment History */}
      {activeTab === 'payments' && (
        <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
          <PaymentHistoryTab tickets={tickets} />
        </div>
      )}

      {/* Tab: Tickets Management (CRUD) */}
      {activeTab === 'tickets' && (
        <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-500">`;
code = code.replace(renderTarget, renderReplacement);

fs.writeFileSync('src/components/AdminDashboard.tsx', code);

import React, { useRef } from 'react';
import { 
  Printer, 
  X, 
  Calendar, 
  FileText, 
  ShieldCheck, 
  CheckCircle2, 
  Download,
  Building2,
  ExternalLink
} from 'lucide-react';
import { CompanyInfo, DirectTransaction, ServiceTicket, StaffUser } from '../../types';
import { printElement, openElementInNewTab } from '../../utils/printHelper';

interface FinancialPrintReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  tickets: ServiceTicket[];
  directTransactions?: DirectTransaction[];
  companyInfo: CompanyInfo;
  currentStaffUser: StaffUser | null;
}

export const FinancialPrintReportModal: React.FC<FinancialPrintReportModalProps> = ({
  isOpen,
  onClose,
  tickets,
  directTransactions = [],
  companyInfo,
  currentStaffUser
}) => {
  const [filterPeriod, setFilterPeriod] = React.useState<'all' | 'completed' | 'paid'>('all');
  const printRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const filteredTickets = tickets.filter(t => {
    if (filterPeriod === 'completed') return t.status === 'completed';
    if (filterPeriod === 'paid') return t.paymentStatus === 'paid';
    return true;
  });

  const directRevenue = directTransactions.reduce((acc, tx) => acc + (Number(tx.amount) || 0), 0);
  const totalTicketRevenue = filteredTickets.reduce((acc, t) => acc + (t.totalFee || 0), 0);
  const totalRevenue = totalTicketRevenue + directRevenue;

  const totalPartsCost = filteredTickets.reduce((acc, t) => {
    const fromItems = (t.repairItems || []).reduce((sum, item) => sum + (item.partBaseCost || 0), 0);
    return acc + (t.sparepartCost || fromItems || 0);
  }, 0);
  const totalTechCommission = filteredTickets.reduce((acc, t) => {
    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
    const comm = typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5);
    return acc + comm;
  }, 0);
  const totalWorkshopProfit = filteredTickets.reduce((acc, t) => {
    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
    const comm = typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5);
    return acc + Math.max(0, labor - comm);
  }, 0) + directRevenue;
  const completedCount = filteredTickets.filter(t => t.status === 'completed').length;
  const inProgressCount = filteredTickets.filter(t => t.status === 'in_progress' || t.status === 'diagnosing').length;

  const handlePrint = () => {
    printElement(printRef.current, 'Laporan Keuangan & Operasional - LUTECH Padang');
  };

  const handleOpenNewTab = () => {
    openElementInNewTab(printRef.current, 'Laporan Keuangan & Operasional - LUTECH Padang');
  };

  const currentDateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:static print:block print:p-0 print:bg-white print:overflow-visible print:inset-auto print:z-auto">
      
      {/* Container */}
      <div className="w-full max-w-4xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col max-h-[95vh] overflow-hidden print:static print:block print:max-h-none print:overflow-visible print:border-none print:shadow-none print:rounded-none print:w-full print:max-w-none print:bg-white print:p-0 print:m-0">
        
        {/* Top Controls Bar (Hidden during print) */}
        <div className="print:hidden flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-black/40">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-500 flex items-center justify-center">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-black text-sm sm:text-base text-neutral-900 dark:text-white">
                Pratinjau Cetak Laporan Workshop
              </h3>
              <p className="text-[11px] text-neutral-500">
                Format resmi A4 untuk pembukuan keuangan & arsip operasional
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={filterPeriod}
              onChange={(e) => setFilterPeriod(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none"
            >
              <option value="all">Semua Tiket ({tickets.length})</option>
              <option value="completed">Hanya Selesai ({tickets.filter(t => t.status === 'completed').length})</option>
              <option value="paid">Hanya Lunas ({tickets.filter(t => t.paymentStatus === 'paid').length})</option>
            </select>

            <button
              onClick={handleOpenNewTab}
              className="px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs flex items-center gap-1.5 transition-all border border-neutral-300 dark:border-neutral-700 cursor-pointer"
              title="Buka tampilan di tab baru mandiri"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tab Baru</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Paper Area */}
        <div className="overflow-y-auto p-4 sm:p-8 flex-1 bg-neutral-100 dark:bg-neutral-950/50 print:p-0 print:m-0 print:overflow-visible print:bg-white">
          <div 
            ref={printRef}
            className="w-full max-w-3xl mx-auto bg-white text-neutral-900 p-6 sm:p-10 rounded-2xl shadow-sm border border-neutral-200 print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none print:w-full printable-document"
            id="lutech-printable-report"
          >
            
            {/* Letterhead Header */}
            <div className="border-b-2 border-neutral-900 pb-4 mb-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="font-heading font-black text-2xl tracking-tight text-neutral-950">
                    LUTECH SERVICE & SOLUTION
                  </h1>
                  <p className="text-xs font-semibold text-neutral-600 mt-0.5">
                    Spesialis Perbaikan & Perawatan Motherboard, Laptop, PC Gaming Kota Padang
                  </p>
                  <p className="text-[11px] text-neutral-500 mt-1">
                    {companyInfo.address}, {companyInfo.city}
                  </p>
                  <p className="text-[11px] text-neutral-500 font-mono">
                    Hotline WA: {companyInfo.phone} | Instagram: {companyInfo.instagramHandle || '@lutech_padang'}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-block px-3 py-1 rounded-md bg-neutral-100 border border-neutral-300 font-mono font-bold text-xs text-neutral-800">
                    DOKUMEN RESMI
                  </span>
                  <p className="text-[10px] text-neutral-500 mt-1">
                    Tanggal: {currentDateStr}
                  </p>
                  <p className="text-[10px] text-neutral-500">
                    Oleh: {currentStaffUser?.name || 'Administrator'}
                  </p>
                </div>
              </div>
            </div>

            {/* Document Title */}
            <div className="text-center my-5">
              <h2 className="font-heading font-black text-lg uppercase tracking-wider text-neutral-950">
                LAPORAN KEUANGAN & OPERASIONAL SERVIS
              </h2>
              <p className="text-xs text-neutral-600">
                Data Perbaikan Unit & Rekapitulasi Transaksi Periode Berjalan
              </p>
            </div>

            {/* Financial Summary Box */}
            <div className="grid grid-cols-5 gap-2.5 my-6 p-4 rounded-xl bg-neutral-50 border border-neutral-300 text-center">
              <div>
                <p className="text-[10px] font-bold uppercase text-neutral-500">Total Omset</p>
                <p className="font-mono font-black text-sm sm:text-base text-neutral-900 mt-0.5">
                  Rp {totalRevenue.toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-neutral-500">Modal Sparepart</p>
                <p className="font-mono font-black text-sm sm:text-base text-red-600 mt-0.5">
                  Rp {totalPartsCost.toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-neutral-500">Komisi Teknisi</p>
                <p className="font-mono font-black text-sm sm:text-base text-blue-700 mt-0.5">
                  Rp {totalTechCommission.toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-neutral-500">Laba Bersih Toko</p>
                <p className="font-mono font-black text-sm sm:text-base text-emerald-700 mt-0.5">
                  Rp {totalWorkshopProfit.toLocaleString('id-ID')}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase text-neutral-500">Total Unit</p>
                <p className="font-mono font-black text-sm sm:text-base text-neutral-900 mt-0.5">
                  {filteredTickets.length} Unit ({completedCount} Selesai)
                </p>
              </div>
            </div>

            {/* Table of Tickets */}
            <div className="overflow-x-auto my-6">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b-2 border-neutral-800 text-[10px] font-bold uppercase text-neutral-700 bg-neutral-100">
                    <th className="py-2.5 px-2">No Tiket</th>
                    <th className="py-2.5 px-2">Customer</th>
                    <th className="py-2.5 px-2">Unit</th>
                    <th className="py-2.5 px-2">Teknisi</th>
                    <th className="py-2.5 px-2 text-right">Sparepart</th>
                    <th className="py-2.5 px-2 text-right">Komisi Teknisi</th>
                    <th className="py-2.5 px-2 text-right">Laba Toko</th>
                    <th className="py-2.5 px-2 text-right">Total Biaya</th>
                    <th className="py-2.5 px-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredTickets.map((t) => {
                    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
                    const comm = typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5);
                    const profit = Math.max(0, labor - comm);
                    return (
                      <tr key={t.id} className="text-[11px]">
                        <td className="py-2 px-2 font-mono font-bold text-neutral-950">{t.id}</td>
                        <td className="py-2 px-2">
                          <p className="font-bold text-neutral-900">{t.customerName}</p>
                          <p className="text-[10px] text-neutral-500">{t.customerPhone}</p>
                        </td>
                        <td className="py-2 px-2">
                          <p className="font-semibold text-neutral-800">{t.deviceBrand} {t.deviceModel || ''}</p>
                        </td>
                        <td className="py-2 px-2 font-medium text-neutral-700">{t.assignedTechnician || t.technicianName || '-'}</td>
                        <td className="py-2 px-2 text-right font-mono text-neutral-600">
                          Rp {(t.sparepartCost || 0).toLocaleString('id-ID')}
                        </td>
                        <td className="py-2 px-2 text-right font-mono font-bold text-blue-700">
                          Rp {comm.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2 px-2 text-right font-mono font-bold text-emerald-700">
                          Rp {profit.toLocaleString('id-ID')}
                        </td>
                        <td className="py-2 px-2 text-right font-mono font-bold text-neutral-950">
                          Rp {(t.totalFee || 0).toLocaleString('id-ID')}
                        </td>
                        <td className="py-2 px-2 text-center">
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                            t.paymentStatus === 'paid' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-neutral-100 text-neutral-800'
                          }`}>
                            {t.paymentStatus === 'paid' ? 'Lunas' : 'Belum'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Sign-off Signature Section */}
            <div className="grid grid-cols-2 gap-8 pt-8 mt-8 border-t border-neutral-300 text-xs">
              <div>
                <p className="font-bold text-neutral-800">Catatan Operasional:</p>
                <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
                  Laporan digenerasi otomatis oleh sistem manajemen servis LUTECH Padang. Semua nomor tiket dilindungi garansi resmi sesuai nota digital masing-masing pelanggan.
                </p>
              </div>

              <div className="text-right">
                <p className="text-neutral-600">Padang, {currentDateStr}</p>
                <p className="font-bold text-neutral-800 mt-1">Penanggung Jawab Workshop</p>
                <div className="h-16 flex items-center justify-end">
                  <span className="font-mono text-xs text-neutral-400 italic">[Tanda Tangan & Cap]</span>
                </div>
                <p className="font-heading font-bold text-neutral-900 underline">
                  {currentStaffUser?.name || 'Admin LUTECH'}
                </p>
                <p className="text-[10px] text-neutral-500">{currentStaffUser?.roleLabel || 'Workshop Management'}</p>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

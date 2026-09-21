import React, { useState, useRef } from 'react';
import { 
  Users, 
  Wrench, 
  CheckCircle2, 
  DollarSign, 
  Printer, 
  Calendar, 
  Layers, 
  FileText,
  Search,
  ChevronDown,
  ShieldCheck,
  TrendingUp,
  ExternalLink,
  Building2
} from 'lucide-react';
import { ServiceTicket, StaffUser, CompanyInfo } from '../../types';
import { printElement, openElementInNewTab } from '../../utils/printHelper';

interface TechnicianCommissionTabProps {
  tickets: ServiceTicket[];
  staffUsers: StaffUser[];
  companyInfo: CompanyInfo;
}

export const TechnicianCommissionTab: React.FC<TechnicianCommissionTabProps> = ({
  tickets,
  staffUsers,
  companyInfo
}) => {
  const [selectedTech, setSelectedTech] = useState<string>('all');
  const [filterPeriod, setFilterPeriod] = useState<'all' | 'completed' | 'paid'>('all');
  const slipPrintRef = useRef<HTMLDivElement>(null);

  // Filter tickets
  const filteredTickets = tickets.filter(t => {
    const techName = t.assignedTechnician || t.technicianName || 'Belum Ditugaskan';
    if (selectedTech !== 'all' && techName !== selectedTech) return false;
    if (filterPeriod === 'completed' && t.status !== 'completed') return false;
    if (filterPeriod === 'paid' && t.paymentStatus !== 'paid') return false;
    return true;
  });

  // Calculate aggregations
  const totalLaborFee = filteredTickets.reduce((acc, t) => {
    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
    return acc + labor;
  }, 0);

  const totalSpareparts = filteredTickets.reduce((acc, t) => {
    return acc + (t.sparepartCost || (t.repairItems || []).reduce((s, i) => s + (i.partBaseCost || 0), 0) || 0);
  }, 0);

  const totalGrossRevenue = filteredTickets.reduce((acc, t) => acc + (t.totalFee || 0), 0);

  // Group by technician (dynamically bound to registered staff users)
  const techSummary: { [key: string]: { 
    totalLabor: number; 
    totalParts: number; 
    totalGross: number; 
    unitCount: number; 
    completedCount: number; 
    tickets: ServiceTicket[] 
  } } = {};

  // Seed with all registered staff accounts
  staffUsers.forEach(s => {
    techSummary[s.name] = { totalLabor: 0, totalParts: 0, totalGross: 0, unitCount: 0, completedCount: 0, tickets: [] };
  });

  tickets.forEach(t => {
    let tech = t.assignedTechnician || t.technicianName || 'Belum Ditugaskan';
    // Map non-existent or dummy technician names to real registered staff
    if (staffUsers.length > 0 && !staffUsers.some(s => s.name === tech)) {
      const fallback = staffUsers.find(s => s.role === 'technician') || staffUsers[0];
      if (fallback) tech = fallback.name;
    }
    if (!techSummary[tech]) {
      techSummary[tech] = { totalLabor: 0, totalParts: 0, totalGross: 0, unitCount: 0, completedCount: 0, tickets: [] };
    }
    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
    const parts = t.sparepartCost || 0;
    techSummary[tech].totalLabor += labor;
    techSummary[tech].totalParts += parts;
    techSummary[tech].totalGross += (t.totalFee || 0);
    techSummary[tech].unitCount += 1;
    if (t.status === 'completed') techSummary[tech].completedCount += 1;
    techSummary[tech].tickets.push(t);
  });

  const techNames = staffUsers.length > 0
    ? staffUsers.map(s => s.name)
    : Array.from(new Set(Object.keys(techSummary))).filter(Boolean);

  const formatRp = (val: number) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

  const handlePrintSlip = () => {
    printElement(slipPrintRef.current, `Rekap Komisi Teknisi - LUTECH Padang`);
  };

  const handleOpenSlipTab = () => {
    openElementInNewTab(slipPrintRef.current, `Rekap Komisi Teknisi - LUTECH Padang`);
  };

  const currentDateStr = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="space-y-6">
      
      {/* Top Header & Policy Explanation Banner */}
      <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading font-black text-lg text-neutral-900 dark:text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-amber-500" />
              <span>Sistem Pembagian Jasa & Komisi Teknisi</span>
            </h2>
            <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
              Pemisahan transparan antara modal belanja sparepart toko dengan hak jasa penuh masing-masing teknisi pelaksana.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleOpenSlipTab}
              className="px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs flex items-center gap-1.5 transition-all border border-neutral-300 dark:border-neutral-700 cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tab Baru</span>
            </button>

            <button
              onClick={handlePrintSlip}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Rekap / Slip PDF</span>
            </button>
          </div>
        </div>

        {/* Business Model Explanation Notice */}
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div className="leading-relaxed">
            <p className="font-bold">Kebijakan Finansial LUTECH Saat Ini:</p>
            <p className="text-[11px] text-neutral-700 dark:text-neutral-300 mt-0.5">
              Uang jasa (Labor Fee) otomatis dialokasikan <strong>100% penuh</strong> kepada teknisi penanggung jawab pengerjaan unit laptop. Biaya sparepart disisihkan sebagai kas pengganti modal toko. Super admin/Owner belum mengambil potongan fee (0%), sehingga seluruh rincian laba jasa di bawah ini murni merupakan hak pendapatan tim teknisi.
            </p>
          </div>
        </div>
      </div>

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[10px] font-bold uppercase text-neutral-500">Total Hak Jasa Teknisi</span>
          <p className="font-mono font-black text-xl text-emerald-600 dark:text-emerald-400 mt-1">
            {formatRp(totalLaborFee)}
          </p>
          <span className="text-[10px] text-neutral-500">100% Jasa Teknisi</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[10px] font-bold uppercase text-neutral-500">Modal Sparepart Toko</span>
          <p className="font-mono font-black text-xl text-red-600 dark:text-red-400 mt-1">
            {formatRp(totalSpareparts)}
          </p>
          <span className="text-[10px] text-neutral-500">Pengganti modal toko</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[10px] font-bold uppercase text-neutral-500">Total Omset Kotor</span>
          <p className="font-mono font-black text-xl text-neutral-900 dark:text-white mt-1">
            {formatRp(totalGrossRevenue)}
          </p>
          <span className="text-[10px] text-neutral-500">{filteredTickets.length} Unit Terfilter</span>
        </div>

        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <span className="text-[10px] font-bold uppercase text-neutral-500">Kas Bersih Toko (Fee Super Admin)</span>
          <p className="font-mono font-black text-xl text-neutral-500 mt-1">
            Rp 0
          </p>
          <span className="text-[10px] text-amber-500">Belum ada potongan toko</span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Pilih Teknisi:</label>
          <select
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none"
          >
            <option value="all">Semua Teknisi ({Object.keys(techSummary).length})</option>
            {techNames.map(name => (
              <option key={name} value={name}>
                {name} ({techSummary[name]?.unitCount || 0} unit - {formatRp(techSummary[name]?.totalLabor || 0)})
              </option>
            ))}
          </select>

          <select
            value={filterPeriod}
            onChange={(e) => setFilterPeriod(e.target.value as any)}
            className="px-3 py-1.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none"
          >
            <option value="all">Semua Status</option>
            <option value="completed">Hanya Unit Selesai</option>
            <option value="paid">Hanya Sudah Lunas</option>
          </select>
        </div>

        <span className="text-xs text-neutral-500">
          Menampilkan <strong>{filteredTickets.length}</strong> tiket servis
        </span>
      </div>

      {/* Technician Cards Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(techSummary).map(([name, data]) => {
          const isSelected = selectedTech === name;
          return (
            <div 
              key={name} 
              onClick={() => setSelectedTech(isSelected ? 'all' : name)}
              className={`p-5 rounded-2xl bg-white dark:bg-neutral-900 border transition-all cursor-pointer space-y-3 ${
                isSelected 
                  ? 'border-amber-500 ring-2 ring-amber-500/20' 
                  : 'border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-sm">
                    {name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-sm text-neutral-950 dark:text-white">{name}</h3>
                    <p className="text-[11px] text-neutral-500">Teknisi Penanggung Jawab</p>
                  </div>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                  {data.unitCount} Unit
                </span>
              </div>

              <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-neutral-500">Hak Jasa Servis:</span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{formatRp(data.totalLabor)}</span>
                </div>
                <div className="flex justify-between text-neutral-500">
                  <span>Part Digunakan:</span>
                  <span className="font-mono">{formatRp(data.totalParts)}</span>
                </div>
                <div className="flex justify-between pt-1 border-t border-neutral-200 dark:border-neutral-800 font-semibold">
                  <span className="text-neutral-700 dark:text-neutral-300">Total Transaksi:</span>
                  <span className="font-mono text-neutral-900 dark:text-white">{formatRp(data.totalGross)}</span>
                </div>
              </div>

              <div className="text-[11px] text-neutral-400 flex items-center justify-between">
                <span>{data.completedCount} unit telah selesai</span>
                <span className="text-amber-500 font-medium">Klik untuk filter</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Itemized Table of Handled Tickets */}
      <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-heading font-bold text-sm text-neutral-950 dark:text-white flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-500" />
            <span>Rincian Tiket Pengerjaan {selectedTech !== 'all' ? `— ${selectedTech}` : ''}</span>
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 dark:border-neutral-800 text-[11px] font-bold uppercase text-neutral-500 bg-neutral-50 dark:bg-neutral-950">
                <th className="py-2.5 px-3">No. Tiket</th>
                <th className="py-2.5 px-3">Pelanggan</th>
                <th className="py-2.5 px-3">Perangkat</th>
                <th className="py-2.5 px-3">Teknisi</th>
                <th className="py-2.5 px-3 text-right">Sparepart</th>
                <th className="py-2.5 px-3 text-right">Hak Jasa Teknisi</th>
                <th className="py-2.5 px-3 text-right">Total Biaya</th>
                <th className="py-2.5 px-3 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800/60">
              {filteredTickets.map((t) => {
                const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
                const parts = t.sparepartCost || 0;
                return (
                  <tr key={t.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-neutral-900 dark:text-white">{t.id}</td>
                    <td className="py-3 px-3">
                      <p className="font-bold text-neutral-900 dark:text-white">{t.customerName}</p>
                      <p className="text-[10px] text-neutral-500">{t.customerPhone}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-semibold text-neutral-800 dark:text-neutral-200">{t.deviceBrand} {t.deviceModel || ''}</p>
                      <p className="text-[10px] text-neutral-500 truncate max-w-[180px]">{t.problemDescription || t.category}</p>
                    </td>
                    <td className="py-3 px-3 font-semibold text-amber-700 dark:text-amber-400">
                      {t.assignedTechnician || t.technicianName || '-'}
                    </td>
                    <td className="py-3 px-3 text-right font-mono text-neutral-500">
                      {formatRp(parts)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {formatRp(labor)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono font-bold text-neutral-900 dark:text-white">
                      {formatRp(t.totalFee || 0)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                        t.paymentStatus === 'paid' 
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-400' 
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-400'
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
      </div>

      {/* Hidden Printable Slip Element for Clean A4 / Thermal Print */}
      <div className="hidden">
        <div 
          ref={slipPrintRef}
          id="lutech-printable-report"
          className="p-8 bg-white text-neutral-900 max-w-3xl mx-auto space-y-6 printable-document"
        >
          {/* Header */}
          <div className="border-b-2 border-neutral-900 pb-4">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="font-heading font-black text-2xl tracking-tight text-neutral-950">
                  LUTECH SERVICE & SOLUTION
                </h1>
                <p className="text-xs font-semibold text-neutral-600 mt-0.5">
                  Rekapitulasi Pembagian Jasa & Komisi Teknisi Servis
                </p>
                <p className="text-[11px] text-neutral-500 mt-1">
                  {companyInfo.address}, {companyInfo.city} | WA: {companyInfo.phone}
                </p>
              </div>

              <div className="text-right">
                <span className="inline-block px-3 py-1 rounded bg-neutral-900 text-white font-mono font-bold text-xs">
                  SLIP JASA TEKNISI
                </span>
                <p className="text-[10px] text-neutral-500 mt-1">Tanggal: {currentDateStr}</p>
                <p className="text-[10px] text-neutral-500">Filter: {selectedTech === 'all' ? 'Seluruh Teknisi' : selectedTech}</p>
              </div>
            </div>
          </div>

          {/* Aggregates Box */}
          <div className="grid grid-cols-3 gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-300 text-center">
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500">Total Hak Jasa</span>
              <p className="font-mono font-black text-lg text-emerald-700 mt-0.5">{formatRp(totalLaborFee)}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500">Modal Sparepart</span>
              <p className="font-mono font-black text-lg text-red-600 mt-0.5">{formatRp(totalSpareparts)}</p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-neutral-500">Total Unit</span>
              <p className="font-mono font-black text-lg text-neutral-900 mt-0.5">{filteredTickets.length} Unit</p>
            </div>
          </div>

          {/* Table */}
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b-2 border-neutral-900 text-[10px] font-bold uppercase text-neutral-700 bg-neutral-100">
                <th className="py-2 px-2">No. Tiket</th>
                <th className="py-2 px-2">Customer</th>
                <th className="py-2 px-2">Unit</th>
                <th className="py-2 px-2">Teknisi</th>
                <th className="py-2 px-2 text-right">Sparepart</th>
                <th className="py-2 px-2 text-right">Jasa Teknisi</th>
                <th className="py-2 px-2 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filteredTickets.map(t => {
                const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
                const parts = t.sparepartCost || 0;
                return (
                  <tr key={t.id} className="text-[11px]">
                    <td className="py-2 px-2 font-mono font-bold">{t.id}</td>
                    <td className="py-2 px-2">{t.customerName}</td>
                    <td className="py-2 px-2">{t.deviceBrand} {t.deviceModel || ''}</td>
                    <td className="py-2 px-2 font-semibold">{t.assignedTechnician || t.technicianName}</td>
                    <td className="py-2 px-2 text-right font-mono">{formatRp(parts)}</td>
                    <td className="py-2 px-2 text-right font-mono font-bold text-emerald-700">{formatRp(labor)}</td>
                    <td className="py-2 px-2 text-center uppercase text-[9px] font-bold">{t.paymentStatus === 'paid' ? 'Lunas' : 'Belum'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Signatures */}
          <div className="grid grid-cols-2 gap-8 pt-8 mt-6 border-t border-neutral-300 text-xs">
            <div>
              <p className="font-bold text-neutral-800">Catatan:</p>
              <p className="text-[11px] text-neutral-500 mt-1 leading-relaxed">
                Biaya jasa teknisi adalah 100% hak teknisi pelaksana perbaikan unit. Pembayaran komisi diserahkan setelah unit diambil dan status pembayaran lunas.
              </p>
            </div>
            <div className="text-right">
              <p className="text-neutral-600">Padang, {currentDateStr}</p>
              <p className="font-bold text-neutral-800 mt-1">Disetujui oleh Owner / Lead</p>
              <div className="h-16 flex items-center justify-end">
                <span className="font-mono text-xs text-neutral-400 italic">[Tanda Tangan & Cap]</span>
              </div>
              <p className="font-heading font-bold text-neutral-900 underline">Owner LUTECH Padang</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

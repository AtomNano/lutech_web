import React, { useState } from 'react';
import { 
  TrendingUp, 
  BarChart3, 
  PieChart, 
  DollarSign, 
  Wrench, 
  CheckCircle2, 
  Clock, 
  Calendar,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import { ServiceTicket } from '../../types';

interface AnalyticsChartsProps {
  tickets: ServiceTicket[];
}

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ tickets }) => {
  const [period, setPeriod] = useState<'all' | 'monthly'>('all');

  const totalRevenue = tickets.reduce((acc, t) => acc + (t.totalFee || 0), 0);
  const totalParts = tickets.reduce((acc, t) => acc + (t.sparepartCost || (t.repairItems || []).reduce((s, i) => s + (i.partBaseCost || 0), 0) || 0), 0);
  const totalLabor = tickets.reduce((acc, t) => acc + (t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0))), 0);
  
  const completedTickets = tickets.filter(t => t.status === 'completed');
  const inProgressTickets = tickets.filter(t => t.status === 'in_progress' || t.status === 'diagnosing');
  const pendingTickets = tickets.filter(t => t.status === 'pending' || t.status === 'intake');
  const cancelledTickets = tickets.filter(t => t.status === 'cancelled');

  // Technician performance breakdown
  const techMap: { [key: string]: { count: number; completedCount: number; laborFee: number; totalFee: number } } = {};
  tickets.forEach(t => {
    const tech = t.assignedTechnician || t.technicianName || 'Belum Ditugaskan';
    if (!techMap[tech]) {
      techMap[tech] = { count: 0, completedCount: 0, laborFee: 0, totalFee: 0 };
    }
    techMap[tech].count += 1;
    if (t.status === 'completed') techMap[tech].completedCount += 1;
    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
    techMap[tech].laborFee += labor;
    techMap[tech].totalFee += (t.totalFee || 0);
  });

  const techList = Object.entries(techMap).sort((a, b) => b[1].laborFee - a[1].laborFee);
  const maxTechFee = Math.max(...techList.map(t => t[1].laborFee), 1);

  // Status breakdown
  const statusStats = [
    { label: 'Selesai', count: completedTickets.length, color: 'bg-emerald-500', text: 'text-emerald-500', barColor: '#10B981' },
    { label: 'Pengerjaan', count: inProgressTickets.length, color: 'bg-amber-500', text: 'text-amber-500', barColor: '#F59E0B' },
    { label: 'Antrean Baru', count: pendingTickets.length, color: 'bg-blue-500', text: 'text-blue-500', barColor: '#3B82F6' },
    { label: 'Batal / Retur', count: cancelledTickets.length, color: 'bg-red-500', text: 'text-red-500', barColor: '#EF4444' },
  ];
  const totalCount = tickets.length || 1;

  const formatRp = (val: number) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

  return (
    <div className="space-y-6">
      
      {/* Top Header & Key Metrics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <div>
          <h2 className="font-heading font-black text-lg text-neutral-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-amber-500" />
            <span>Grafik & Analitik Bisnis Workshop</span>
          </h2>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Pantau arus omset, modal sparepart, hak jasa teknisi, dan volume pengerjaan secara real-time.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30">
            Total {tickets.length} Tiket Tercatat
          </span>
        </div>
      </div>

      {/* 3 Main Financial Ratio Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Omset */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Total Omset Kotor</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm">
              Rp
            </div>
          </div>
          <div className="my-3">
            <h3 className="font-mono font-black text-2xl text-neutral-950 dark:text-white">
              {formatRp(totalRevenue)}
            </h3>
            <p className="text-[11px] text-neutral-500 mt-1">
              Akumulasi biaya servis + sparepart seluruh tiket
            </p>
          </div>
          <div className="h-1.5 w-full bg-amber-500/20 rounded-full overflow-hidden">
            <div className="h-full bg-amber-500 rounded-full w-full" />
          </div>
        </div>

        {/* Modal Sparepart */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent border border-red-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Modal Belanja Sparepart</span>
            <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-sm">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <h3 className="font-mono font-black text-2xl text-red-600 dark:text-red-400">
              {formatRp(totalParts)}
            </h3>
            <p className="text-[11px] text-neutral-500 mt-1">
              {totalRevenue > 0 ? `${Math.round((totalParts / totalRevenue) * 100)}% dari total omset kotor` : '0% pengeluaran part'}
            </p>
          </div>
          <div className="h-1.5 w-full bg-red-500/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-red-500 rounded-full transition-all" 
              style={{ width: `${totalRevenue > 0 ? Math.min(100, Math.round((totalParts / totalRevenue) * 100)) : 0}%` }} 
            />
          </div>
        </div>

        {/* Hak Fee Teknisi */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Total Hak Jasa Teknisi</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="my-3">
            <h3 className="font-mono font-black text-2xl text-emerald-600 dark:text-emerald-400">
              {formatRp(totalLabor)}
            </h3>
            <p className="text-[11px] text-neutral-500 mt-1">
              100% Hak hasil kerja tim teknisi pelaksana servis
            </p>
          </div>
          <div className="h-1.5 w-full bg-emerald-500/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-emerald-500 rounded-full transition-all" 
              style={{ width: `${totalRevenue > 0 ? Math.min(100, Math.round((totalLabor / totalRevenue) * 100)) : 100}%` }} 
            />
          </div>
        </div>
      </div>

      {/* Grid: Status Distribution & Technician Revenue Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column (5 cols): Ticket Status Distribution Bar Chart */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
              <PieChart className="w-4 h-4 text-amber-500" />
              <span>Status Distribusi Tiket</span>
            </h4>
            <span className="text-[11px] text-neutral-500">{tickets.length} Total</span>
          </div>

          {/* Stacked Progress Bar */}
          <div className="h-4 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden flex p-0.5 gap-0.5">
            {statusStats.map((st) => {
              const pct = (st.count / totalCount) * 100;
              if (pct === 0) return null;
              return (
                <div 
                  key={st.label}
                  className={`h-full rounded-full ${st.color} transition-all`}
                  style={{ width: `${pct}%` }}
                  title={`${st.label}: ${st.count} unit (${Math.round(pct)}%)`}
                />
              );
            })}
          </div>

          {/* Status Breakdown List */}
          <div className="space-y-2.5 pt-2">
            {statusStats.map((st) => {
              const pct = Math.round((st.count / totalCount) * 100);
              return (
                <div key={st.label} className="flex items-center justify-between p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-3 h-3 rounded-md ${st.color}`} />
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">{st.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-neutral-900 dark:text-white">{st.count} Unit</span>
                    <span className="text-[10px] text-neutral-400">({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column (7 cols): Technician Performance & Revenue Sharing Chart */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <span>Pendapatan Jasa per Teknisi</span>
            </h4>
            <span className="text-[11px] text-neutral-500">100% Hak Teknisi</span>
          </div>

          {/* Bar Chart per Technician */}
          <div className="space-y-3 pt-1">
            {techList.length > 0 ? (
              techList.map(([name, data]) => {
                const barWidth = Math.max(8, Math.round((data.laborFee / maxTechFee) * 100));
                return (
                  <div key={name} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-[10px]">
                          {name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-bold text-neutral-900 dark:text-white">{name}</span>
                        <span className="text-[10px] text-neutral-400">({data.count} unit / {data.completedCount} selesai)</span>
                      </div>
                      <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-sm">
                        {formatRp(data.laborFee)}
                      </span>
                    </div>

                    <div className="h-2 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-neutral-500 text-center py-6">Belum ada data penugasan teknisi.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};

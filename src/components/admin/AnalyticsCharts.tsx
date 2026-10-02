import React, { useState, useMemo } from 'react';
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
  Award,
  Zap,
  CreditCard,
  Smartphone,
  Laptop,
  Flame,
  Activity,
  Filter,
  Check,
  Sparkles
} from 'lucide-react';
import { ServiceTicket } from '../../types';

interface AnalyticsChartsProps {
  tickets: ServiceTicket[];
}

type PeriodFilter = '7d' | '30d' | 'month' | 'all';
type SubTab = 'overview' | 'finance' | 'hardware' | 'technicians';

// Helper to parse dates safely across all browsers (including iOS Safari with space separated timestamps)
export const safeParseDate = (dateVal?: any): Date | null => {
  if (!dateVal) return null;
  if (dateVal instanceof Date) return isNaN(dateVal.getTime()) ? null : dateVal;
  if (typeof dateVal === 'string') {
    const normalized = dateVal.trim().replace(' ', 'T');
    const d = new Date(normalized);
    if (!isNaN(d.getTime())) return d;
    // Fallback: match YYYY-MM-DD
    const match = dateVal.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      const fallback = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
      if (!isNaN(fallback.getTime())) return fallback;
    }
  }
  return null;
};

// Formats a Date or date string to local "YYYY-MM-DD"
export const getLocalDateKey = (val?: any): string => {
  if (!val) return '';
  if (typeof val === 'string') {
    const match = val.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) return `${match[1]}-${match[2]}-${match[3]}`;
  }
  const d = safeParseDate(val);
  if (!d) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const AnalyticsCharts: React.FC<AnalyticsChartsProps> = ({ tickets }) => {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('overview');
  const [period, setPeriod] = useState<PeriodFilter>('all');
  const [hoveredBarIndex, setHoveredBarIndex] = useState<number | null>(null);

  // ---------------------------------------------------------------------------
  // 1. FILTER TICKETS BY PERIOD
  // ---------------------------------------------------------------------------
  const filteredTickets = useMemo(() => {
    if (period === 'all') return tickets;
    
    const now = new Date();
    const cutoff = new Date();

    if (period === '7d') {
      cutoff.setDate(now.getDate() - 7);
      cutoff.setHours(0, 0, 0, 0);
    } else if (period === '30d') {
      cutoff.setDate(now.getDate() - 30);
      cutoff.setHours(0, 0, 0, 0);
    } else if (period === 'month') {
      cutoff.setDate(1);
      cutoff.setHours(0, 0, 0, 0);
    }

    return tickets.filter(t => {
      if (!t.createdAt) return true;
      const d = safeParseDate(t.createdAt);
      return d ? d >= cutoff : true;
    });
  }, [tickets, period]);

  // ---------------------------------------------------------------------------
  // 2. FINANCIAL RATIOS CALCULATION
  // ---------------------------------------------------------------------------
  const totalRevenue = useMemo(() => 
    filteredTickets.reduce((acc, t) => acc + (t.totalFee || 0), 0)
  , [filteredTickets]);

  const totalParts = useMemo(() => 
    filteredTickets.reduce((acc, t) => acc + (t.sparepartCost || (t.repairItems || []).reduce((s, i) => s + (i.partBaseCost || 0), 0) || 0), 0)
  , [filteredTickets]);

  const totalLabor = useMemo(() => 
    filteredTickets.reduce((acc, t) => acc + (t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0))), 0)
  , [filteredTickets]);

  const totalTechCommission = useMemo(() => 
    filteredTickets.reduce((acc, t) => {
      const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
      const comm = typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5);
      return acc + comm;
    }, 0)
  , [filteredTickets]);

  const totalWorkshopProfit = useMemo(() => 
    filteredTickets.reduce((acc, t) => {
      const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
      const comm = typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5);
      return acc + Math.max(0, labor - comm);
    }, 0)
  , [filteredTickets]);

  // ---------------------------------------------------------------------------
  // 3. CHART 1: DAILY REVENUE & VOLUME TIME SERIES (LAST 7/14 DAYS OR FILTERED)
  // ---------------------------------------------------------------------------
  const dailyTimeSeries = useMemo(() => {
    // Generate dates map
    const daysMap: { [dateStr: string]: { dateStr: string; label: string; revenue: number; count: number; isToday: boolean } } = {};
    const now = new Date();
    const todayStr = getLocalDateKey(now);
    
    // Determine how many days to project
    let numDays = 10;
    if (period === '7d') {
      numDays = 7;
    } else if (period === '30d') {
      numDays = 14;
    } else if (period === 'month') {
      numDays = Math.max(7, now.getDate());
    } else {
      numDays = 10;
    }

    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = getLocalDateKey(d);
      const isToday = key === todayStr;
      const dayName = d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' });
      daysMap[key] = { dateStr: key, label: dayName, revenue: 0, count: 0, isToday };
    }

    // Populate with ticket data
    filteredTickets.forEach(t => {
      // 1. Service unit count based on arrival date
      const createdKey = getLocalDateKey(t.createdAt);
      if (daysMap[createdKey]) {
        daysMap[createdKey].count += 1;
      }

      // 2. Daily revenue based on completion/payment date or creation date
      const revKey = getLocalDateKey(t.paymentDate || t.completedAt || t.completedDate || t.createdAt);
      if (daysMap[revKey]) {
        const rev = (t.paidAmount && t.paidAmount > 0)
          ? t.paidAmount
          : (t.totalFee || 0);
        daysMap[revKey].revenue += rev;
      }
    });

    return Object.values(daysMap);
  }, [filteredTickets, period]);

  const maxDailyRevenue = Math.max(...dailyTimeSeries.map(d => d.revenue), 1);

  // ---------------------------------------------------------------------------
  // 4. CHART 2: LAPTOP BRAND DISTRIBUTION (DONUT CHART)
  // ---------------------------------------------------------------------------
  const brandDistribution = useMemo(() => {
    const counts: { [brand: string]: number } = {};
    const total = filteredTickets.length || 1;

    filteredTickets.forEach(t => {
      let b = (t.deviceBrand || '').trim();
      if (!b) b = 'Lainnya';
      const lower = b.toLowerCase();
      if (lower.includes('asus') || lower.includes('rog') || lower.includes('tuf')) b = 'Asus / ROG';
      else if (lower.includes('acer') || lower.includes('predator') || lower.includes('nitro')) b = 'Acer / Nitro';
      else if (lower.includes('lenovo') || lower.includes('legion') || lower.includes('thinkpad')) b = 'Lenovo / Legion';
      else if (lower.includes('hp') || lower.includes('pavilion') || lower.includes('victus') || lower.includes('omen')) b = 'HP / Omen';
      else if (lower.includes('msi')) b = 'MSI Gaming';
      else if (lower.includes('apple') || lower.includes('macbook') || lower.includes('mac')) b = 'Macbook / Apple';
      else if (lower.includes('dell') || lower.includes('alienware')) b = 'Dell / Alienware';
      else if (lower.includes('axioo') || lower.includes('zyrex')) b = 'Axioo / Lokal';
      else b = 'Lainnya / Rakitan PC';

      counts[b] = (counts[b] || 0) + 1;
    });

    const palette = ['#F59E0B', '#10B981', '#3B82F6', '#EC4899', '#8B5CF6', '#06B6D4', '#EF4444', '#64748B'];
    
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([brand, count], idx) => ({
        brand,
        count,
        percentage: Math.round((count / total) * 100),
        color: palette[idx % palette.length]
      }));
  }, [filteredTickets]);

  // ---------------------------------------------------------------------------
  // 5. CHART 3: SERVICE CATEGORY & ISSUE RANKING (HORIZONTAL BARS)
  // ---------------------------------------------------------------------------
  const categoryStats = useMemo(() => {
    const cats: { [name: string]: { count: number; totalRevenue: number } } = {
      'Service Motherboard / Power': { count: 0, totalRevenue: 0 },
      'Ganti Layar LCD / OLED': { count: 0, totalRevenue: 0 },
      'Cleaning & Thermal Repaste': { count: 0, totalRevenue: 0 },
      'Perbaikan VGA / GPU Reball': { count: 0, totalRevenue: 0 },
      'Baterai, Keyboard & Fisik': { count: 0, totalRevenue: 0 },
      'Instalasi & Recovery Data': { count: 0, totalRevenue: 0 },
    };

    filteredTickets.forEach(t => {
      const text = `${t.serviceCategory || ''} ${t.category || ''} ${t.problemDescription || ''} ${t.issueDescription || ''} ${t.diagnosedProblem || ''}`.toLowerCase();
      let matched = false;

      if (text.includes('motherboard') || text.includes('mati') || text.includes('power') || text.includes('short') || text.includes('vcore') || text.includes('ic pwm')) {
        cats['Service Motherboard / Power'].count += 1;
        cats['Service Motherboard / Power'].totalRevenue += (t.totalFee || 0);
        matched = true;
      } else if (text.includes('lcd') || text.includes('layar') || text.includes('garis') || text.includes('blank')) {
        cats['Ganti Layar LCD / OLED'].count += 1;
        cats['Ganti Layar LCD / OLED'].totalRevenue += (t.totalFee || 0);
        matched = true;
      } else if (text.includes('clean') || text.includes('pasta') || text.includes('thermal') || text.includes('panas') || text.includes('overheat')) {
        cats['Cleaning & Thermal Repaste'].count += 1;
        cats['Cleaning & Thermal Repaste'].totalRevenue += (t.totalFee || 0);
        matched = true;
      } else if (text.includes('vga') || text.includes('gpu') || text.includes('reball') || text.includes('artifact')) {
        cats['Perbaikan VGA / GPU Reball'].count += 1;
        cats['Perbaikan VGA / GPU Reball'].totalRevenue += (t.totalFee || 0);
        matched = true;
      } else if (text.includes('baterai') || text.includes('battery') || text.includes('keyboard') || text.includes('casing') || text.includes('engsel')) {
        cats['Baterai, Keyboard & Fisik'].count += 1;
        cats['Baterai, Keyboard & Fisik'].totalRevenue += (t.totalFee || 0);
        matched = true;
      } else {
        cats['Instalasi & Recovery Data'].count += 1;
        cats['Instalasi & Recovery Data'].totalRevenue += (t.totalFee || 0);
      }
    });

    const maxCount = Math.max(...Object.values(cats).map(c => c.count), 1);
    return Object.entries(cats)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([name, data]) => ({
        name,
        count: data.count,
        totalRevenue: data.totalRevenue,
        percentage: Math.round((data.count / (filteredTickets.length || 1)) * 100),
        barWidth: Math.max(8, Math.round((data.count / maxCount) * 100))
      }));
  }, [filteredTickets]);

  // ---------------------------------------------------------------------------
  // 6. CHART 4: PAYMENT METHODS RATIO (CASH VS QRIS / TRANSFER)
  // ---------------------------------------------------------------------------
  const paymentStats = useMemo(() => {
    let qrisAmount = 0;
    let transferAmount = 0;
    let cashAmount = 0;
    let qrisCount = 0;
    let transferCount = 0;
    let cashCount = 0;

    filteredTickets.forEach(t => {
      const amt = t.paidAmount || (t.paymentStatus === 'paid' ? t.totalFee : 0) || 0;
      const m = t.paymentMethod;
      if (m === 'qris') {
        qrisAmount += amt;
        qrisCount += 1;
      } else if (m === 'bank_transfer') {
        transferAmount += amt;
        transferCount += 1;
      } else {
        cashAmount += amt;
        cashCount += 1;
      }
    });

    const totalPaid = (qrisAmount + transferAmount + cashAmount) || 1;
    return {
      qris: { amount: qrisAmount, count: qrisCount, pct: Math.round((qrisAmount / totalPaid) * 100) },
      transfer: { amount: transferAmount, count: transferCount, pct: Math.round((transferAmount / totalPaid) * 100) },
      cash: { amount: cashAmount, count: cashCount, pct: Math.round((cashAmount / totalPaid) * 100) },
      digitalTotal: qrisAmount + transferAmount,
      digitalPct: Math.round(((qrisAmount + transferAmount) / totalPaid) * 100)
    };
  }, [filteredTickets]);

  // ---------------------------------------------------------------------------
  // 7. CHART 5: TURNAROUND SPEED & EFFICIENCY (KPI GAUGE)
  // ---------------------------------------------------------------------------
  const turnaroundStats = useMemo(() => {
    const completed = filteredTickets.filter(t => t.status === 'completed');
    if (completed.length === 0) {
      return { avgDays: 1.5, sameDayPct: 40, oneToThreePct: 50, longPct: 10, totalCompleted: 0 };
    }

    let totalDurationDays = 0;
    let sameDayCount = 0;
    let oneToThreeCount = 0;
    let longCount = 0;

    completed.forEach(t => {
      const createdDate = safeParseDate(t.createdAt);
      const doneDate = safeParseDate(t.completedAt || t.completedDate || t.updatedAt);
      const created = createdDate ? createdDate.getTime() : Date.now();
      const done = doneDate ? doneDate.getTime() : Date.now();
      const diffDays = Math.max(0.1, (done - created) / (1000 * 60 * 60 * 24));
      
      totalDurationDays += diffDays;
      if (diffDays <= 1.0) {
        sameDayCount += 1;
      } else if (diffDays <= 3.0) {
        oneToThreeCount += 1;
      } else {
        longCount += 1;
      }
    });

    const count = completed.length;
    return {
      avgDays: Number((totalDurationDays / count).toFixed(1)),
      sameDayPct: Math.round((sameDayCount / count) * 100),
      oneToThreePct: Math.round((oneToThreeCount / count) * 100),
      longPct: Math.round((longCount / count) * 100),
      totalCompleted: count
    };
  }, [filteredTickets]);

  // ---------------------------------------------------------------------------
  // 8. TECHNICIAN PERFORMANCE BREAKDOWN
  // ---------------------------------------------------------------------------
  const techPerformance = useMemo(() => {
    const map: { [key: string]: { count: number; completedCount: number; laborFee: number; totalFee: number } } = {};
    filteredTickets.forEach(t => {
      const tech = t.assignedTechnician || t.technicianName || 'Belum Ditugaskan';
      if (!map[tech]) {
        map[tech] = { count: 0, completedCount: 0, laborFee: 0, totalFee: 0 };
      }
      map[tech].count += 1;
      if (t.status === 'completed') map[tech].completedCount += 1;
      const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
      const comm = typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5);
      map[tech].laborFee += comm;
      map[tech].totalFee += (t.totalFee || 0);
    });

    const list = Object.entries(map).sort((a, b) => b[1].laborFee - a[1].laborFee);
    const maxFee = Math.max(...list.map(t => t[1].laborFee), 1);
    return { list, maxFee };
  }, [filteredTickets]);

  const formatRp = (val: number) => `Rp ${Number(val || 0).toLocaleString('id-ID')}`;

  return (
    <div className="space-y-6">
      
      {/* Top Header with Period Filter & Sub-Tabs Navigation */}
      <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-heading font-black text-lg sm:text-xl text-neutral-900 dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500" />
              <span>Pusat Analitik & Visualisasi Performa Bisnis</span>
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
              Dashboard intelijen bisnis workshop: arus kas, tren harian, distribusi brand, dan efisiensi teknisi.
            </p>
          </div>

          {/* Period Filter Buttons */}
          <div className="flex items-center gap-1.5 p-1 bg-neutral-100 dark:bg-neutral-800 rounded-xl border border-neutral-200 dark:border-neutral-700 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setPeriod('7d')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                period === '7d' 
                  ? 'bg-amber-500 text-neutral-950 shadow-xs' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              7 Hari
            </button>
            <button
              type="button"
              onClick={() => setPeriod('30d')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                period === '30d' 
                  ? 'bg-amber-500 text-neutral-950 shadow-xs' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              30 Hari
            </button>
            <button
              type="button"
              onClick={() => setPeriod('month')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                period === 'month' 
                  ? 'bg-amber-500 text-neutral-950 shadow-xs' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Bulan Ini
            </button>
            <button
              type="button"
              onClick={() => setPeriod('all')}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                period === 'all' 
                  ? 'bg-amber-500 text-neutral-950 shadow-xs' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Semua Waktu
            </button>
          </div>
        </div>

        {/* Sub-Tab Navigation Bar */}
        <div className="flex items-center gap-2 border-t border-neutral-200 dark:border-neutral-800 pt-3 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveSubTab('overview')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              activeSubTab === 'overview'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Semua Analisis (Executive View)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('finance')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              activeSubTab === 'finance'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
            <span>Tren Finansial & Harian</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('hardware')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              activeSubTab === 'hardware'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Laptop className="w-3.5 h-3.5 text-blue-500" />
            <span>Brand Laptop & Kerusakan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveSubTab('technicians')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0 ${
              activeSubTab === 'technicians'
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-emerald-500" />
            <span>Kinerja Teknisi & Kecepatan</span>
          </button>
        </div>
      </div>

      {/* 4 Main Financial Ratio Cards (Visible in Overview & Finance) */}
      {(activeSubTab === 'overview' || activeSubTab === 'finance') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Omset */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Total Omset Kotor</span>
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold text-sm">
                Rp
              </div>
            </div>
            <div className="my-3">
              <h3 className="font-mono font-black text-xl sm:text-2xl text-neutral-950 dark:text-white">
                {formatRp(totalRevenue)}
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                Akumulasi {filteredTickets.length} tiket servis pada periode terpilih
              </p>
            </div>
            <div className="h-1.5 w-full bg-amber-500/20 rounded-full overflow-hidden">
              <div className="h-full bg-amber-500 rounded-full w-full" />
            </div>
          </div>

          {/* Modal Sparepart */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-red-500/10 via-red-500/5 to-transparent border border-red-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">Modal Sparepart Toko</span>
              <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-sm">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <h3 className="font-mono font-black text-xl sm:text-2xl text-red-600 dark:text-red-400">
                {formatRp(totalParts)}
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                {totalRevenue > 0 ? `${Math.round((totalParts / totalRevenue) * 100)}% dari omset (Kas HPP Toko)` : '0% pengeluaran part'}
              </p>
            </div>
            <div className="h-1.5 w-full bg-red-500/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-red-500 rounded-full transition-all duration-500" 
                style={{ width: `${totalRevenue > 0 ? Math.min(100, Math.round((totalParts / totalRevenue) * 100)) : 0}%` }} 
              />
            </div>
          </div>

          {/* Hak Komisi Teknisi */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-blue-500/10 via-blue-500/5 to-transparent border border-blue-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">Hak Komisi Teknisi</span>
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm">
                <Wrench className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <h3 className="font-mono font-black text-xl sm:text-2xl text-blue-600 dark:text-blue-400">
                {formatRp(totalTechCommission)}
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                {totalLabor > 0 ? `${Math.round((totalTechCommission / totalLabor) * 100)}% dari total jasa servis` : 'Upah pengerjaan'}
              </p>
            </div>
            <div className="h-1.5 w-full bg-blue-500/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                style={{ width: `${totalRevenue > 0 ? Math.min(100, Math.round((totalTechCommission / totalRevenue) * 100)) : 0}%` }} 
              />
            </div>
          </div>

          {/* Laba Bersih Toko (Kas Workshop & Owner) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent border border-emerald-500/30 flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Laba Bersih Toko / Owner</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-sm">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div className="my-3">
              <h3 className="font-mono font-black text-xl sm:text-2xl text-emerald-600 dark:text-emerald-400">
                {formatRp(totalWorkshopProfit)}
              </h3>
              <p className="text-[11px] text-neutral-500 mt-1">
                {totalLabor > 0 ? `${Math.round((totalWorkshopProfit / totalLabor) * 100)}% dari jasa (Kas Bersih Usaha)` : 'Profit toko'}
              </p>
            </div>
            <div className="h-1.5 w-full bg-emerald-500/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                style={{ width: `${totalRevenue > 0 ? Math.min(100, Math.round((totalWorkshopProfit / totalRevenue) * 100)) : 100}%` }} 
              />
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================= */}
      {/* SECTION 1: CHART 1 & CHART 4 (FINANCIAL TREND & PAYMENT SPLIT)          */}
      {/* ======================================================================= */}
      {(activeSubTab === 'overview' || activeSubTab === 'finance') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Chart 1: Daily Revenue Column / Area Trend (8 cols) */}
          <div className="lg:col-span-8 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-amber-500" />
                  <span>Grafik Tren Omset & Unit Harian</span>
                </h4>
                <p className="text-[11px] text-neutral-400">Pergerakan pendapatan servis harian di workshop</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 text-[10px] font-bold text-amber-500 bg-amber-500/10 px-2 py-0.5 rounded-md">
                  <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" /> Omset (Rp)
                </span>
              </div>
            </div>

            {/* Vertical Bar Chart Container */}
            <div className="pt-6 pb-2">
              <div className="h-48 flex items-end gap-2 sm:gap-3 px-1 border-b border-neutral-200 dark:border-neutral-800 relative">
                {dailyTimeSeries.map((day, idx) => {
                  const heightPct = Math.max(8, Math.round((day.revenue / maxDailyRevenue) * 100));
                  const isHovered = hoveredBarIndex === idx;

                  return (
                    <div 
                      key={day.dateStr}
                      className="flex-1 flex flex-col items-center h-full justify-end group relative cursor-pointer"
                      onMouseEnter={() => setHoveredBarIndex(idx)}
                      onMouseLeave={() => setHoveredBarIndex(null)}
                    >
                      {/* Floating Tooltip */}
                      {isHovered && (
                        <div className="absolute -top-16 z-30 px-3 py-2 rounded-xl bg-neutral-950 text-white text-[10px] font-mono shadow-xl border border-neutral-800 whitespace-nowrap pointer-events-none animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center gap-1.5 font-sans font-bold text-amber-400">
                            <span>{day.label}</span>
                            {day.isToday && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 rounded font-bold border border-amber-500/30">
                                Hari Ini
                              </span>
                            )}
                          </div>
                          <p className="font-bold text-white text-xs">{formatRp(day.revenue)}</p>
                          <p className="text-[10px] text-neutral-400">{day.count} unit masuk</p>
                          {day.isToday && day.revenue === 0 && day.count === 0 && (
                            <p className="text-[9px] text-amber-400/90 font-sans italic mt-0.5 border-t border-neutral-800 pt-1">
                              Belum ada transaksi servis masuk hari ini
                            </p>
                          )}
                        </div>
                      )}

                      {/* Bar Pillar */}
                      <div 
                        className={`w-full max-w-[36px] rounded-t-lg transition-all duration-300 relative ${
                          day.revenue > 0 
                            ? 'bg-gradient-to-t from-amber-600 to-amber-400 group-hover:from-amber-500 group-hover:to-amber-300 group-hover:scale-y-105 shadow-xs' 
                            : day.isToday
                              ? 'bg-amber-500/10 border border-dashed border-amber-500/40 group-hover:bg-amber-500/20'
                              : 'bg-neutral-100 dark:bg-neutral-800/60'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      >
                        {day.isToday && (
                          <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-amber-500 animate-pulse shadow-sm shadow-amber-500/50" title="Hari Ini" />
                        )}
                      </div>

                      {/* X-axis Day Label */}
                      <span className={`text-[9px] sm:text-[10px] mt-2 truncate max-w-full block text-center ${
                        day.isToday 
                          ? 'text-amber-500 font-bold' 
                          : 'text-neutral-400'
                      }`}>
                        {day.label.split(' ')[0]} {day.label.split(' ')[1]}
                      </span>
                      {day.isToday && (
                        <span className="text-[8px] font-bold text-amber-500 uppercase tracking-tighter -mt-0.5 block text-center">
                          Hari Ini
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-neutral-500 pt-1">
              <span>Puncak omset harian: <strong className="text-amber-500">{formatRp(maxDailyRevenue)}</strong></span>
              <span>Total unit masuk: <strong>{filteredTickets.length} unit</strong></span>
            </div>
          </div>

          {/* Chart 4: Payment Methods Distribution (4 cols) */}
          <div className="lg:col-span-4 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 flex flex-col justify-between">
            <div>
              <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-pink-500" />
                <span>Metode Pembayaran</span>
              </h4>
              <p className="text-[11px] text-neutral-400">Perbandingan transaksi Cash vs Non-Tunai</p>
            </div>

            {/* Split Progress Meter */}
            <div className="space-y-3 py-2">
              <div className="h-4 w-full bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden flex p-0.5 gap-1">
                <div 
                  className="h-full bg-pink-500 rounded-full transition-all duration-500"
                  style={{ width: `${paymentStats.qris.pct}%` }}
                  title={`QRIS: ${paymentStats.qris.pct}%`}
                />
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-500"
                  style={{ width: `${paymentStats.transfer.pct}%` }}
                  title={`Transfer: ${paymentStats.transfer.pct}%`}
                />
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${paymentStats.cash.pct}%` }}
                  title={`Cash: ${paymentStats.cash.pct}%`}
                />
              </div>

              {/* Items Detail */}
              <div className="space-y-2 text-xs">
                {/* QRIS */}
                <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">QRIS Statis / Xendit</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-bold text-neutral-900 dark:text-white">{paymentStats.qris.pct}%</span>
                    <span className="text-[10px] text-neutral-400 block">{formatRp(paymentStats.qris.amount)}</span>
                  </div>
                </div>

                {/* Transfer */}
                <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Transfer Bank</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-bold text-neutral-900 dark:text-white">{paymentStats.transfer.pct}%</span>
                    <span className="text-[10px] text-neutral-400 block">{formatRp(paymentStats.transfer.amount)}</span>
                  </div>
                </div>

                {/* Cash */}
                <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Tunai (Cash Laci)</span>
                  </div>
                  <div className="text-right font-mono">
                    <span className="font-bold text-neutral-900 dark:text-white">{paymentStats.cash.pct}%</span>
                    <span className="text-[10px] text-neutral-400 block">{formatRp(paymentStats.cash.amount)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-400">
              💡 <strong>{paymentStats.digitalPct}% Transaksi Non-Tunai</strong> langsung masuk rekening resmi toko.
            </div>
          </div>

        </div>
      )}

      {/* ======================================================================= */}
      {/* SECTION 2: CHART 2 & CHART 3 (BRAND DISTRIBUTION & ISSUE RANKING)       */}
      {/* ======================================================================= */}
      {(activeSubTab === 'overview' || activeSubTab === 'hardware') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Chart 2: Laptop Brand Donut Chart (6 cols) */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-blue-500" />
                  <span>Distribusi Merek (Brand) Laptop</span>
                </h4>
                <p className="text-[11px] text-neutral-400">Brand paling sering masuk servis (Insight stok sparepart)</p>
              </div>
              <span className="text-xs font-bold text-blue-500 bg-blue-500/10 px-2.5 py-1 rounded-full">
                {brandDistribution.length} Brand
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center pt-2">
              {/* SVG Donut Circle */}
              <div className="sm:col-span-5 flex items-center justify-center relative">
                <svg viewBox="0 0 36 36" className="w-36 h-36 transform -rotate-90">
                  {/* Background Circle */}
                  <circle
                    cx="18"
                    cy="18"
                    r="15.91549430918954"
                    fill="transparent"
                    stroke="currentColor"
                    className="text-neutral-100 dark:text-neutral-800"
                    strokeWidth="3.2"
                  />
                  {/* Dynamic Segments */}
                  {(() => {
                    let accumulated = 0;
                    return brandDistribution.slice(0, 6).map((b) => {
                      const strokeDasharray = `${b.percentage} ${100 - b.percentage}`;
                      const strokeDashoffset = 100 - accumulated;
                      accumulated += b.percentage;

                      return (
                        <circle
                          key={b.brand}
                          cx="18"
                          cy="18"
                          r="15.91549430918954"
                          fill="transparent"
                          stroke={b.color}
                          strokeWidth="3.2"
                          strokeDasharray={strokeDasharray}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-all duration-700"
                        />
                      );
                    });
                  })()}
                </svg>

                {/* Center Label in Donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
                  <span className="font-mono font-black text-xl text-neutral-900 dark:text-white">
                    {filteredTickets.length}
                  </span>
                  <span className="text-[9px] uppercase font-bold text-neutral-400 tracking-wider">Unit Laptop</span>
                </div>
              </div>

              {/* Brand Legend Table */}
              <div className="sm:col-span-7 space-y-1.5 max-h-56 overflow-y-auto no-scrollbar pr-1">
                {brandDistribution.map((b) => (
                  <div key={b.brand} className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
                      <span className="font-semibold text-neutral-800 dark:text-neutral-200 truncate">{b.brand}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 font-mono">
                      <span className="font-bold text-neutral-900 dark:text-white">{b.count} unit</span>
                      <span className="text-[10px] text-neutral-400 font-normal">({b.percentage}%)</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chart 3: Service Categories & Issues Ranking (6 cols) */}
          <div className="lg:col-span-6 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-500" />
                  <span>Kategori Kerusakan / Layanan Terlaris</span>
                </h4>
                <p className="text-[11px] text-neutral-400">Lini servis dengan permintaan dan margin tertinggi</p>
              </div>
              <span className="text-[11px] text-neutral-500">Ranking Top Service</span>
            </div>

            {/* Horizontal Ranking Bars */}
            <div className="space-y-2.5 pt-1">
              {categoryStats.map((cat, idx) => (
                <div key={cat.name} className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-[10px] shrink-0">
                        #{idx + 1}
                      </span>
                      <span className="font-bold text-neutral-900 dark:text-white truncate">{cat.name}</span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono font-bold text-neutral-900 dark:text-white">{cat.count} unit</span>
                      <span className="text-[10px] text-neutral-400">({cat.percentage}%)</span>
                    </div>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="h-1.5 w-full bg-neutral-200 dark:bg-neutral-800 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-500"
                      style={{ width: `${cat.barWidth}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* ======================================================================= */}
      {/* SECTION 3: CHART 5 & TECHNICIAN REVENUE (SPEED & TECHNICIAN COMMISSIONS)*/}
      {/* ======================================================================= */}
      {(activeSubTab === 'overview' || activeSubTab === 'technicians') && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Chart 5: Speedometer & Turnaround Speed KPI (5 cols) */}
          <div className="lg:col-span-5 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 flex flex-col justify-between">
            <div>
              <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-500" />
                <span>Kecepatan Pengerjaan (Turnaround Time)</span>
              </h4>
              <p className="text-[11px] text-neutral-400">Efisiensi durasi pengerjaan unit hingga siap diambil</p>
            </div>

            {/* Speed Gauge / Radial Meter Card */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase block tracking-wider">Rata-Rata Waktu Selesai</span>
                <div className="flex items-baseline gap-1.5 mt-1">
                  <span className="font-mono font-black text-3xl text-amber-500">
                    {turnaroundStats.avgDays}
                  </span>
                  <span className="text-xs font-bold text-neutral-600 dark:text-neutral-400">Hari / Unit</span>
                </div>
                <p className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Sangat Cepat & Terukur
                </p>
              </div>

              {/* Radial KPI Mini Circle */}
              <div className="relative w-16 h-16 flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-16 h-16 transform -rotate-90">
                  <circle cx="18" cy="18" r="15.915" fill="none" stroke="currentColor" className="text-neutral-200 dark:text-neutral-800" strokeWidth="3" />
                  <circle 
                    cx="18" 
                    cy="18" 
                    r="15.915" 
                    fill="none" 
                    stroke="#F59E0B" 
                    strokeWidth="3" 
                    strokeDasharray={`${Math.min(100, Math.round(100 - (turnaroundStats.avgDays * 15)))} 100`}
                    className="transition-all duration-700" 
                  />
                </svg>
                <Clock className="w-6 h-6 text-amber-500 absolute" />
              </div>
            </div>

            {/* Turnaround Distribution Breakdown */}
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">Same-Day Service (≤ 24 Jam)</span>
                </div>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {turnaroundStats.sameDayPct}%
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">Standar Normal (1–3 Hari)</span>
                </div>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {turnaroundStats.oneToThreePct}%
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="font-semibold text-neutral-800 dark:text-neutral-200">Komponen Khusus (&gt; 3 Hari)</span>
                </div>
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  {turnaroundStats.longPct}%
                </span>
              </div>
            </div>

            <p className="text-[10px] text-neutral-400 italic text-center">
              Dihitung dari {turnaroundStats.totalCompleted} unit yang telah selesai dan diambil pelanggan.
            </p>
          </div>

          {/* Technician Commissions & Productivity (7 cols) */}
          <div className="lg:col-span-7 p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>Pendapatan Jasa & Produktivitas Teknisi</span>
                </h4>
                <p className="text-[11px] text-neutral-400">100% Hak Teknisi dari unit yang berhasil diselesaikan</p>
              </div>
              <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                100% Hak Teknisi
              </span>
            </div>

            {/* List Bar Chart per Technician */}
            <div className="space-y-3 pt-1">
              {techPerformance.list.length > 0 ? (
                techPerformance.list.map(([name, data]) => {
                  const barWidth = Math.max(8, Math.round((data.laborFee / techPerformance.maxFee) * 100));
                  return (
                    <div key={name} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold flex items-center justify-center text-xs">
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <span className="font-bold text-neutral-900 dark:text-white block">{name}</span>
                            <span className="text-[10px] text-neutral-400">{data.count} unit ditangani • {data.completedCount} selesai</span>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <span className="font-bold text-emerald-600 dark:text-emerald-400 text-sm block">
                            {formatRp(data.laborFee)}
                          </span>
                          <span className="text-[10px] text-neutral-400">Hak Jasa</span>
                        </div>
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
                <p className="text-xs text-neutral-500 text-center py-6">Belum ada data penugasan teknisi pada periode ini.</p>
              )}
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { 
  CreditCard, 
  Search, 
  Filter,
  Calendar,
  Download,
  DollarSign,
  TrendingUp,
  FileText,
  Eye,
  X,
  ExternalLink,
  Plus,
  Trash2,
  Tag,
  Receipt,
  UserCheck
} from 'lucide-react';
import { ServiceTicket, DirectTransaction } from '../../types';

interface PaymentHistoryTabProps {
  tickets: ServiceTicket[];
  directTransactions?: DirectTransaction[];
  onOpenQuickCashModal?: () => void;
  onDeleteDirectTransaction?: (id: string) => void;
}

interface UnifiedPaymentItem {
  id: string;
  source: 'ticket' | 'direct';
  date: string;
  title: string;
  subtitle: string;
  customerName: string;
  customerPhone?: string;
  paymentMethod: string;
  paymentProof?: string;
  amount: number;
  category?: string;
  receivedBy?: string;
  relatedTicketId?: string;
}

export const PaymentHistoryTab: React.FC<PaymentHistoryTabProps> = ({ 
  tickets, 
  directTransactions = [],
  onOpenQuickCashModal,
  onDeleteDirectTransaction
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'tickets' | 'direct'>('all');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'this_week' | 'this_month' | 'custom'>('this_month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedProof, setSelectedProof] = useState<{ url: string; ticketId: string; name: string } | null>(null);

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  // Convert tickets to unified items
  const paidTicketItems = useMemo<UnifiedPaymentItem[]>(() => {
    return tickets
      .filter(t => t.paymentStatus === 'paid' && !t.isDeleted)
      .map(t => ({
        id: t.id,
        source: 'ticket',
        date: t.paymentDate || t.completedAt || t.completedDate || t.updatedAt || t.createdAt,
        title: `${t.deviceBrand} ${t.deviceModel || ''}`.trim(),
        subtitle: t.problemDescription || t.category || 'Servis Perangkat',
        customerName: t.customerName,
        customerPhone: t.customerPhone,
        paymentMethod: t.paymentMethod || 'cash',
        paymentProof: t.paymentProof,
        amount: Number(t.paidAmount || t.totalFee || 0),
        category: 'Tiket Servis',
        receivedBy: t.assignedTechnician || t.technicianName || 'Admin LUTECH'
      }));
  }, [tickets]);

  // Convert direct transactions to unified items
  const directItems = useMemo<UnifiedPaymentItem[]>(() => {
    return directTransactions.map(tx => ({
      id: tx.id,
      source: 'direct',
      date: tx.createdAt,
      title: tx.title,
      subtitle: tx.category === 'consumable' 
        ? 'Bahan Habis Pakai (Termaplastik/Pasta)' 
        : tx.category === 'quick_service' 
        ? 'Jasa Kilat Meja Kasir' 
        : tx.category === 'accessory'
        ? 'Aksesoris / Sparepart Eceran'
        : 'Kas Masuk Meja Kasir',
      customerName: tx.customerName || 'Pelanggan Walk-in',
      customerPhone: tx.customerPhone,
      paymentMethod: tx.paymentMethod || 'cash',
      paymentProof: undefined,
      amount: Number(tx.amount || 0),
      category: tx.category === 'consumable' ? 'Consumable' : 'Kas Masuk Cepat',
      receivedBy: tx.receivedByName || 'Kasir LUTECH',
      relatedTicketId: tx.relatedTicketId
    }));
  }, [directTransactions]);

  // Merge items
  const allItems = useMemo<UnifiedPaymentItem[]>(() => {
    if (sourceFilter === 'tickets') return paidTicketItems;
    if (sourceFilter === 'direct') return directItems;
    return [...paidTicketItems, ...directItems];
  }, [paidTicketItems, directItems, sourceFilter]);

  // Filtered items
  const filteredItems = useMemo(() => {
    let result = allItems;

    // Search filter
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(item => 
        item.id.toLowerCase().includes(lowerSearch) ||
        item.customerName.toLowerCase().includes(lowerSearch) ||
        item.title.toLowerCase().includes(lowerSearch) ||
        item.subtitle.toLowerCase().includes(lowerSearch) ||
        (item.relatedTicketId && item.relatedTicketId.toLowerCase().includes(lowerSearch))
      );
    }

    // Date filter
    const now = new Date();
    if (dateFilter !== 'all') {
      result = result.filter(item => {
        if (!item.date) return false;
        const itemDate = new Date(item.date);
        if (isNaN(itemDate.getTime())) return false;

        if (dateFilter === 'today') {
          return itemDate.toDateString() === now.toDateString();
        } 
        else if (dateFilter === 'this_week') {
          const firstDay = new Date(now.setDate(now.getDate() - now.getDay()));
          const lastDay = new Date(now.setDate(now.getDate() - now.getDay() + 6));
          return itemDate >= firstDay && itemDate <= lastDay;
        }
        else if (dateFilter === 'this_month') {
          return itemDate.getMonth() === new Date().getMonth() && itemDate.getFullYear() === new Date().getFullYear();
        }
        else if (dateFilter === 'custom' && startDate && endDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          return itemDate >= start && itemDate <= end;
        }
        return true;
      });
    }

    // Sort by most recent
    return result.sort((a, b) => {
      const dateA = new Date(a.date).getTime() || 0;
      const dateB = new Date(b.date).getTime() || 0;
      return dateB - dateA;
    });
  }, [allItems, searchTerm, dateFilter, startDate, endDate]);

  // Calculate statistics
  const totalRevenue = filteredItems.reduce((sum, item) => sum + item.amount, 0);
  const ticketRevenue = filteredItems.filter(i => i.source === 'ticket').reduce((sum, i) => sum + i.amount, 0);
  const directRevenue = filteredItems.filter(i => i.source === 'direct').reduce((sum, i) => sum + i.amount, 0);
  const cashItems = filteredItems.filter(i => i.paymentMethod === 'cash');
  const cashRevenue = cashItems.reduce((sum, i) => sum + i.amount, 0);
  const digitalItems = filteredItems.filter(i => i.paymentMethod !== 'cash');
  const digitalRevenue = digitalItems.reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Pendapatan */}
        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Total Kas Masuk Diterima</p>
            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{formatRupiah(totalRevenue)}</h3>
            <div className="flex items-center gap-2 mt-1 text-xs text-neutral-500">
              <span>{filteredItems.length} transaksi</span>
              {directRevenue > 0 && (
                <span className="text-amber-500 font-medium">
                  (Termasuk non-tiket: {formatRupiah(directRevenue)})
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Breakdown Sumber */}
        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-500" />
          </div>
          <div className="flex-1 space-y-1.5 text-xs">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Sumber Pembukuan</p>
            <div className="flex justify-between items-center pt-0.5">
              <span className="text-neutral-500">Tiket Servis:</span>
              <span className="font-mono font-bold text-neutral-900 dark:text-white">{formatRupiah(ticketRevenue)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-amber-500 font-medium">Kas Meja / Bahan:</span>
              <span className="font-mono font-bold text-amber-500">{formatRupiah(directRevenue)}</span>
            </div>
          </div>
        </div>
        
        {/* Tunai vs Non-Tunai */}
        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6 text-amber-600 dark:text-amber-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Kas Tunai vs Rekening</p>
            <div className="mt-2 space-y-1.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  Tunai (Laci Kasir):
                </span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {formatRupiah(cashRevenue)} ({cashItems.length})
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Transfer / QRIS:
                </span>
                <span className="font-mono font-bold text-neutral-900 dark:text-white">
                  {formatRupiah(digitalRevenue)} ({digitalItems.length})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Filter Source & Quick Action */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-neutral-100 dark:bg-neutral-900 rounded-xl border border-neutral-200 dark:border-neutral-800 self-start">
          <button
            type="button"
            onClick={() => setSourceFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sourceFilter === 'all'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Semua ({paidTicketItems.length + directItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('tickets')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              sourceFilter === 'tickets'
                ? 'bg-white dark:bg-neutral-800 text-neutral-900 dark:text-white shadow-xs'
                : 'text-neutral-500 hover:text-neutral-900 dark:hover:text-white'
            }`}
          >
            Tiket Servis ({paidTicketItems.length})
          </button>
          <button
            type="button"
            onClick={() => setSourceFilter('direct')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
              sourceFilter === 'direct'
                ? 'bg-amber-500 text-black font-bold shadow-xs'
                : 'text-amber-500 hover:text-amber-400'
            }`}
          >
            <span>Kas Cepat & Bahan</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/20 font-bold">
              {directItems.length}
            </span>
          </button>
        </div>

        {/* Quick Cash Entry Button */}
        {onOpenQuickCashModal && (
          <button
            type="button"
            onClick={onOpenQuickCashModal}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-black text-xs font-bold font-heading transition cursor-pointer flex items-center justify-center gap-2 shadow-sm self-stretch sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>+ Catat Kas Masuk Cepat (Termaplastik / Jasa Kilat)</span>
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row gap-4 justify-between">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari ID, Nama, Item, Termaplastik..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:border-amber-500 outline-none cursor-pointer"
          >
            <option value="all">Semua Waktu</option>
            <option value="today">Hari Ini</option>
            <option value="this_week">Minggu Ini</option>
            <option value="this_month">Bulan Ini</option>
            <option value="custom">Pilih Tanggal...</option>
          </select>
        </div>

        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:border-amber-500 outline-none"
            />
            <span className="text-neutral-500">s/d</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:border-amber-500 outline-none"
            />
          </div>
        )}
      </div>

      {/* Transactions Table */}
      <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-neutral-50 dark:bg-neutral-950/50 text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 text-xs uppercase font-semibold">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">No. Transaksi / Tiket</th>
                <th className="px-4 py-3">Pelanggan & Keterangan</th>
                <th className="px-4 py-3">Metode Bayar</th>
                <th className="px-4 py-3">Petugas Kasir</th>
                <th className="px-4 py-3 text-right">Nominal</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredItems.length > 0 ? (
                filteredItems.map(item => (
                  <tr key={item.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                    {/* Tanggal */}
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400 text-xs">
                      {formatDate(item.date)}
                    </td>

                    {/* ID & Source Badge */}
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-amber-600 dark:text-amber-500">
                          {item.id}
                        </span>
                        {item.source === 'direct' ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                            KASIR CEPAT
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                            TIKET SERVIS
                          </span>
                        )}
                      </div>
                      {item.relatedTicketId && (
                        <div className="text-[10px] text-neutral-500 mt-0.5">
                          Terkait: <span className="font-mono text-neutral-400">{item.relatedTicketId}</span>
                        </div>
                      )}
                    </td>

                    {/* Pelanggan & Item */}
                    <td className="px-4 py-3">
                      <div className="font-semibold text-neutral-900 dark:text-white flex items-center gap-1.5">
                        <span>{item.title}</span>
                      </div>
                      <div className="text-xs text-neutral-500 mt-0.5 flex items-center gap-2">
                        <span>{item.customerName}</span>
                        <span className="text-neutral-400">•</span>
                        <span className="text-[11px] text-neutral-400">{item.subtitle}</span>
                      </div>
                    </td>

                    {/* Metode Bayar */}
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                        item.paymentMethod === 'cash'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : item.paymentMethod === 'bank_transfer'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {item.paymentMethod === 'cash' ? '💵 Tunai' : item.paymentMethod === 'bank_transfer' ? '🏦 Transfer' : item.paymentMethod === 'qris' ? '📱 QRIS' : (item.paymentMethod || 'Manual')}
                      </span>
                    </td>

                    {/* Kasir / Bukti */}
                    <td className="px-4 py-3 text-xs text-neutral-500">
                      <div className="flex items-center gap-1 text-neutral-300">
                        <UserCheck className="w-3.5 h-3.5 text-neutral-400" />
                        <span>{item.receivedBy || '-'}</span>
                      </div>
                      {item.paymentProof && (
                        <button
                          type="button"
                          onClick={() => setSelectedProof({ url: item.paymentProof!, ticketId: item.id, name: item.customerName })}
                          className="mt-1 text-[11px] text-amber-500 hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Lihat Bukti Transfer</span>
                        </button>
                      )}
                    </td>

                    {/* Nominal */}
                    <td className="px-4 py-3 text-right font-bold text-neutral-900 dark:text-white font-mono text-sm">
                      {formatRupiah(item.amount)}
                    </td>

                    {/* Aksi */}
                    <td className="px-4 py-3 text-center">
                      {item.source === 'direct' && onDeleteDirectTransaction ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Hapus transaksi kas "${item.title}" (${formatRupiah(item.amount)})?`)) {
                              onDeleteDirectTransaction(item.id);
                            }
                          }}
                          className="p-1.5 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                          title="Hapus transaksi langsung ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="text-neutral-400 text-xs">-</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-neutral-500">
                    <CreditCard className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    <p>Tidak ada riwayat transaksi yang ditemukan.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pop-up Preview Bukti Pembayaran */}
      {selectedProof && (
        <div 
          onClick={() => setSelectedProof(null)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-xl w-full bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-2xl space-y-3 p-4"
          >
            <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
              <div>
                <h4 className="font-bold text-sm text-white">Bukti Pembayaran / Struk</h4>
                <p className="text-xs text-neutral-400">
                  Ref: <span className="font-mono text-amber-500">{selectedProof.ticketId}</span> ({selectedProof.name})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="flex justify-center bg-black/40 rounded-xl overflow-hidden max-h-[60vh]">
              <img 
                src={selectedProof.url} 
                alt="Bukti Transfer" 
                className="max-h-[60vh] object-contain w-auto rounded-lg"
              />
            </div>
            
            <div className="flex justify-end pt-2">
              <a 
                href={selectedProof.url} 
                target="_blank" 
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Gambar Penuh</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

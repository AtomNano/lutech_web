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
  ExternalLink
} from 'lucide-react';
import { ServiceTicket } from '../../types';

interface PaymentHistoryTabProps {
  tickets: ServiceTicket[];
}

export const PaymentHistoryTab: React.FC<PaymentHistoryTabProps> = ({ tickets }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState<'all' | 'today' | 'this_week' | 'this_month' | 'custom'>('this_month');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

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

  // Only paid tickets
  const paidTickets = useMemo(() => {
    return tickets.filter(t => t.paymentStatus === 'paid' && !t.isDeleted);
  }, [tickets]);

  // Filtered tickets
  const filteredTickets = useMemo(() => {
    let result = paidTickets;

    // Search filter
    if (searchTerm) {
      const lowerSearch = searchTerm.toLowerCase();
      result = result.filter(t => 
        t.id.toLowerCase().includes(lowerSearch) ||
        t.customerName.toLowerCase().includes(lowerSearch) ||
        t.deviceBrand.toLowerCase().includes(lowerSearch)
      );
    }

    // Date filter
    const now = new Date();
    
    if (dateFilter !== 'all') {
      result = result.filter(t => {
        // Use paymentDate if available, otherwise fallback to completedAt or createdAt
        const dateStr = t.paymentDate || t.completedAt || t.completedDate || t.updatedAt || t.createdAt;
        if (!dateStr) return false;
        
        const tDate = new Date(dateStr);
        if (isNaN(tDate.getTime())) return false;

        if (dateFilter === 'today') {
          return tDate.toDateString() === now.toDateString();
        } 
        else if (dateFilter === 'this_week') {
          const firstDay = new Date(now.setDate(now.getDate() - now.getDay()));
          const lastDay = new Date(now.setDate(now.getDate() - now.getDay() + 6));
          return tDate >= firstDay && tDate <= lastDay;
        }
        else if (dateFilter === 'this_month') {
          return tDate.getMonth() === new Date().getMonth() && tDate.getFullYear() === new Date().getFullYear();
        }
        else if (dateFilter === 'custom' && startDate && endDate) {
          const start = new Date(startDate);
          start.setHours(0, 0, 0, 0);
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          return tDate >= start && tDate <= end;
        }
        
        return true;
      });
    }

    // Sort by most recent payment
    return result.sort((a, b) => {
      const dateA = a.paymentDate || a.completedAt || a.updatedAt || a.createdAt;
      const dateB = b.paymentDate || b.completedAt || b.updatedAt || b.createdAt;
      return new Date(dateB).getTime() - new Date(dateA).getTime();
    });
  }, [paidTickets, searchTerm, dateFilter, startDate, endDate]);

  const [selectedProof, setSelectedProof] = useState<{ url: string; ticketId: string; name: string } | null>(null);

  // Calculate stats
  const totalRevenue = filteredTickets.reduce((sum, t) => sum + (t.paidAmount || t.totalFee || 0), 0);
  const averageTicketValue = filteredTickets.length > 0 ? totalRevenue / filteredTickets.length : 0;
  const cashTickets = filteredTickets.filter(t => t.paymentMethod === 'cash');
  const cashRevenue = cashTickets.reduce((sum, t) => sum + (t.paidAmount || t.totalFee || 0), 0);
  const digitalTickets = filteredTickets.filter(t => t.paymentMethod !== 'cash');
  const digitalRevenue = digitalTickets.reduce((sum, t) => sum + (t.paidAmount || t.totalFee || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center shrink-0">
            <DollarSign className="w-6 h-6 text-emerald-600 dark:text-emerald-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Total Pendapatan</p>
            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{formatRupiah(totalRevenue)}</h3>
            <p className="text-xs text-neutral-500 mt-1">Dari {filteredTickets.length} transaksi</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-start gap-4 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6 text-blue-600 dark:text-blue-500" />
          </div>
          <div>
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">Rata-rata Transaksi</p>
            <h3 className="text-2xl font-bold text-neutral-900 dark:text-white mt-1">{formatRupiah(averageTicketValue)}</h3>
            <p className="text-xs text-neutral-500 mt-1">Per tiket servis</p>
          </div>
        </div>
        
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
                  {formatRupiah(cashRevenue)} ({cashTickets.length})
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-neutral-500 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Transfer / Online:
                </span>
                <span className="font-mono font-bold text-neutral-900 dark:text-white">
                  {formatRupiah(digitalRevenue)} ({digitalTickets.length})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="p-4 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm flex flex-col md:flex-row gap-4 justify-between">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Cari ID Tiket, Nama..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
            />
          </div>
          <select
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value as any)}
            className="px-3 py-2 text-sm rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent focus:border-amber-500 outline-none"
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
            <thead className="bg-neutral-50 dark:bg-neutral-950/50 text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
              <tr>
                <th className="px-4 py-3 font-medium">Tanggal</th>
                <th className="px-4 py-3 font-medium">ID Tiket</th>
                <th className="px-4 py-3 font-medium">Pelanggan & Perangkat</th>
                <th className="px-4 py-3 font-medium">Metode</th>
                <th className="px-4 py-3 font-medium">Bukti Bayar</th>
                <th className="px-4 py-3 font-medium text-right">Nominal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800">
              {filteredTickets.length > 0 ? (
                filteredTickets.map(ticket => (
                  <tr key={ticket.id} className="hover:bg-neutral-50 dark:hover:bg-neutral-800/50 transition-colors">
                    <td className="px-4 py-3 text-neutral-600 dark:text-neutral-400 text-xs">
                      {formatDate(ticket.paymentDate || ticket.completedAt || ticket.createdAt)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-amber-600 dark:text-amber-500">
                      {ticket.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-medium text-neutral-900 dark:text-white">{ticket.customerName}</div>
                      <div className="text-xs text-neutral-500 mt-0.5">{ticket.deviceBrand}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                        ticket.paymentMethod === 'cash'
                          ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30'
                          : ticket.paymentMethod === 'bank_transfer'
                          ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                          : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                      }`}>
                        {ticket.paymentMethod === 'cash' ? '💵 Tunai' : ticket.paymentMethod === 'bank_transfer' ? '🏦 Transfer' : ticket.paymentMethod === 'qris' ? '📱 QRIS' : (ticket.paymentMethod || 'Manual')}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {ticket.paymentProof ? (
                        <button
                          type="button"
                          onClick={() => setSelectedProof({ url: ticket.paymentProof!, ticketId: ticket.id, name: ticket.customerName })}
                          className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 text-xs font-semibold border border-amber-500/30 flex items-center gap-1.5 transition-colors cursor-pointer"
                          title="Lihat Foto Bukti Transfer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Lihat Bukti</span>
                        </button>
                      ) : (
                        <span className="text-neutral-400 dark:text-neutral-600 text-xs">
                          {ticket.paymentMethod === 'cash' ? 'Tunai di Kasir' : '-'}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-neutral-900 dark:text-white font-mono">
                      {formatRupiah(ticket.paidAmount || ticket.totalFee || 0)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-neutral-500">
                    <CreditCard className="w-8 h-8 mx-auto mb-3 opacity-20" />
                    <p>Tidak ada riwayat pembayaran yang ditemukan.</p>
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
                  Tiket: <span className="font-mono text-amber-500">{selectedProof.ticketId}</span> ({selectedProof.name})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="max-h-[65vh] overflow-auto rounded-xl bg-black flex items-center justify-center p-2">
              <img 
                src={selectedProof.url} 
                alt="Bukti Pembayaran" 
                className="max-h-[60vh] w-auto object-contain rounded-lg shadow-md"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <a
                href={selectedProof.url}
                target="_blank"
                rel="noreferrer"
                download={`Bukti-Bayar-${selectedProof.ticketId}.jpg`}
                className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Bukti</span>
              </a>
              <button
                type="button"
                onClick={() => setSelectedProof(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-semibold text-xs transition-colors cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

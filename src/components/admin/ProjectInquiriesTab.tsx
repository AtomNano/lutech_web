import React, { useEffect, useState } from 'react';
import {
  Cpu,
  Code2,
  PhoneCall,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Clock,
  MessageSquare,
  Calendar,
  Building2,
  Search,
  Loader2,
  Save,
} from 'lucide-react';
import { ProjectInquiry, ProjectInquiryStatus } from '../../types';
import { InquiryService } from '../../services/inquiryService';

interface ProjectInquiriesTabProps {
  onCountChange?: (newCount: number) => void;
}

const STATUS_OPTIONS: { value: ProjectInquiryStatus; label: string; color: string }[] = [
  { value: 'new', label: 'Order Baru', color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30' },
  { value: 'discussing', label: 'Sedang Diskusi', color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30' },
  { value: 'quoted', label: 'Sudah Penawaran', color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30' },
  { value: 'in_progress', label: 'Dalam Pengerjaan', color: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30' },
  { value: 'completed', label: 'Selesai', color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' },
  { value: 'cancelled', label: 'Dibatalkan', color: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30' },
];

export const ProjectInquiriesTab: React.FC<ProjectInquiriesTabProps> = ({ onCountChange }) => {
  const [items, setItems] = useState<ProjectInquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDivision, setFilterDivision] = useState<'all' | 'iot' | 'code'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savingId, setSavingId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<Record<string, string>>({});

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await InquiryService.fetchInquiries();
      setItems(data);
      const newCount = data.filter((d) => d.status === 'new').length;
      if (onCountChange) onCountChange(newCount);
    } catch (err) {
      console.error('Failed to load inquiries:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleStatusChange = async (item: ProjectInquiry, nextStatus: ProjectInquiryStatus) => {
    setSavingId(item.id);
    try {
      const updated = await InquiryService.updateInquiry(item.id, { status: nextStatus });
      const nextList = items.map((i) => (i.id === item.id ? updated : i));
      setItems(nextList);
      if (onCountChange) onCountChange(nextList.filter((d) => d.status === 'new').length);
    } catch (err) {
      alert('Gagal mengubah status order.');
    } finally {
      setSavingId(null);
    }
  };

  const handleSaveNotes = async (item: ProjectInquiry) => {
    const notes = editingNotes[item.id] ?? item.adminNotes ?? '';
    setSavingId(item.id);
    try {
      const updated = await InquiryService.updateInquiry(item.id, { adminNotes: notes });
      setItems((prev) => prev.map((i) => (i.id === item.id ? updated : i)));
    } catch (err) {
      alert('Gagal menyimpan catatan.');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`Hapus order proyek ${id} secara permanen?`)) return;
    try {
      await InquiryService.deleteInquiry(id);
      const nextList = items.filter((i) => i.id !== id);
      setItems(nextList);
      if (onCountChange) onCountChange(nextList.filter((d) => d.status === 'new').length);
    } catch (err) {
      alert('Gagal menghapus order (pastikan login sebagai Owner/Admin).');
    }
  };

  const formatPhoneForWa = (phone: string) => {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('0')) return '62' + digits.slice(1);
    return digits;
  };

  const filtered = items.filter((item) => {
    if (filterDivision !== 'all' && item.division !== filterDivision) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        item.id.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.projectTitle.toLowerCase().includes(q) ||
        item.customerPhone.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const iotCount = items.filter((i) => i.division === 'iot').length;
  const codeCount = items.filter((i) => i.division === 'code').length;
  const newCount = items.filter((i) => i.status === 'new').length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
          <p className="text-[11px] font-bold text-neutral-500 uppercase">Total Order Proyek</p>
          <p className="text-2xl font-black text-neutral-950 dark:text-white mt-1">{items.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-amber-500/30">
          <p className="text-[11px] font-bold text-amber-600 dark:text-amber-400 uppercase">Perlu Ditindaklanjuti</p>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{newCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-cyan-500/30">
          <p className="text-[11px] font-bold text-cyan-600 dark:text-cyan-400 uppercase">Order Lutech IoT</p>
          <p className="text-2xl font-black text-cyan-600 dark:text-cyan-400 mt-1">{iotCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-violet-500/30">
          <p className="text-[11px] font-bold text-violet-600 dark:text-violet-400 uppercase">Order Lutech Code</p>
          <p className="text-2xl font-black text-violet-600 dark:text-violet-400 mt-1">{codeCount}</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {([
            { id: 'all', label: `Semua (${items.length})` },
            { id: 'iot', label: `Lutech IoT (${iotCount})` },
            { id: 'code', label: `Lutech Code (${codeCount})` },
          ] as const).map((btn) => (
            <button
              key={btn.id}
              onClick={() => setFilterDivision(btn.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                filterDivision === btn.id
                  ? 'bg-amber-500 text-black'
                  : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-300'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode, nama, judul..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>
          <button
            onClick={loadData}
            className="p-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500 text-neutral-600 dark:text-neutral-300 cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-2 text-neutral-500 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span>Memuat daftar order proyek...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-10 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-center space-y-2">
          <p className="font-heading font-bold text-base text-neutral-900 dark:text-white">Belum Ada Order Proyek</p>
          <p className="text-xs text-neutral-500">
            Pesanan yang dikirim dari website Lutech IoT dan Lutech Code akan otomatis muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => {
            const isIot = item.division === 'iot';
            const statusMeta = STATUS_OPTIONS.find((s) => s.value === item.status) || STATUS_OPTIONS[0];
            const noteVal = editingNotes[item.id] !== undefined ? editingNotes[item.id] : (item.adminNotes || '');

            return (
              <div
                key={item.id}
                className={`p-5 rounded-2xl bg-white dark:bg-neutral-900 border ${
                  isIot ? 'border-cyan-500/30' : 'border-violet-500/30'
                } space-y-4`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                          isIot
                            ? 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border border-cyan-500/30'
                            : 'bg-violet-500/15 text-violet-600 dark:text-violet-400 border border-violet-500/30'
                        }`}
                      >
                        {isIot ? <Cpu className="w-3 h-3" /> : <Code2 className="w-3 h-3" />}
                        {isIot ? 'Lutech IoT' : 'Lutech Code'}
                      </span>
                      <span className="font-mono text-xs font-bold text-neutral-700 dark:text-neutral-300">{item.id}</span>
                      <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${statusMeta.color}`}>
                        {statusMeta.label}
                      </span>
                      <span className="text-[11px] text-neutral-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <h3 className="font-heading font-bold text-base sm:text-lg text-neutral-950 dark:text-white">
                      {item.projectTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-neutral-600 dark:text-neutral-400">
                      <span><strong>Klien:</strong> {item.customerName} ({item.customerPhone})</span>
                      {item.organization && (
                        <span className="flex items-center gap-1">
                          <Building2 className="w-3.5 h-3.5" /> {item.organization}
                        </span>
                      )}
                      {item.deadline && (
                        <span className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-semibold">
                          <Calendar className="w-3.5 h-3.5" /> Deadline: {item.deadline}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Status & Action Controls */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={item.status}
                      disabled={savingId === item.id}
                      onChange={(e) => handleStatusChange(item, e.target.value as ProjectInquiryStatus)}
                      className="px-3 py-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-xs font-bold focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>

                    <a
                      href={`https://wa.me/${formatPhoneForWa(item.customerPhone)}?text=${encodeURIComponent(
                        `Halo ${item.customerName}, saya dari tim ${isIot ? 'LUTECH IoT' : 'LUTECH Code'} menindaklanjuti order ${item.id} (${item.projectTitle}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Chat WA</span>
                    </a>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 cursor-pointer"
                      title="Hapus Order"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Spec Details */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs bg-neutral-50 dark:bg-neutral-950/60 p-3.5 rounded-xl border border-neutral-200/70 dark:border-neutral-800">
                  <div><span className="text-neutral-500">Kategori:</span> <strong className="text-neutral-900 dark:text-white">{item.category}</strong></div>
                  <div><span className="text-neutral-500">Platform/Stack:</span> <strong className="text-neutral-900 dark:text-white">{item.platformOrStack || '-'}</strong></div>
                  <div><span className="text-neutral-500">Budget:</span> <strong className="text-emerald-600 dark:text-emerald-400">{item.budgetRange}</strong></div>
                </div>

                <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>

                {/* Internal Admin Notes */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="flex items-center gap-2 flex-1">
                    <MessageSquare className="w-4 h-4 text-neutral-400 shrink-0" />
                    <input
                      type="text"
                      value={noteVal}
                      onChange={(e) => setEditingNotes((prev) => ({ ...prev, [item.id]: e.target.value }))}
                      placeholder="Catatan internal teknisi / harga deal..."
                      className="w-full px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <button
                    onClick={() => handleSaveNotes(item)}
                    disabled={savingId === item.id}
                    className="px-3.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {savingId === item.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                    <span>Simpan Catatan</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

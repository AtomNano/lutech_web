import React, { useState } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  HelpCircle, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  X, 
  Save, 
  RotateCcw,
  Search,
  MessageSquare
} from 'lucide-react';
import { FaqItem } from '../../types';
import { StorageService } from '../../services/storage';

interface FaqManagementTabProps {
  onRefreshData?: () => void;
}

export const FaqManagementTab: React.FC<FaqManagementTabProps> = ({ onRefreshData }) => {
  const [faqs, setFaqs] = useState<FaqItem[]>(() => StorageService.getFaqs());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('layanan');
  const [categoryLabel, setCategoryLabel] = useState('Layanan & Prosedur');
  const [highlightsText, setHighlightsText] = useState('');

  const refreshFaqs = () => {
    const list = StorageService.getFaqs();
    setFaqs(list);
    if (onRefreshData) onRefreshData();
  };

  const resetForm = () => {
    setQuestion('');
    setAnswer('');
    setCategory('layanan');
    setCategoryLabel('Layanan & Prosedur');
    setHighlightsText('');
    setEditingId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (faq: FaqItem) => {
    setEditingId(faq.id);
    setQuestion(faq.question);
    setAnswer(faq.answer);
    setCategory(faq.category);
    setCategoryLabel(faq.categoryLabel || faq.category);
    setHighlightsText(faq.highlights ? faq.highlights.join('\n') : '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const highlightsList = highlightsText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const payload: Omit<FaqItem, 'id'> = {
      question: question.trim(),
      answer: answer.trim(),
      category: category.trim(),
      categoryLabel: categoryLabel.trim() || category.trim(),
      highlights: highlightsList
    };

    if (editingId) {
      StorageService.updateFaq(editingId, payload);
    } else {
      StorageService.addFaq(payload);
    }

    setIsModalOpen(false);
    resetForm();
    refreshFaqs();
  };

  const handleDelete = (id: string, q: string) => {
    if (window.confirm(`Hapus FAQ: "${q}"?`)) {
      StorageService.deleteFaq(id);
      refreshFaqs();
    }
  };

  const handleResetDefault = () => {
    if (window.confirm('Kembalikan semua daftar FAQ ke template default workshop resmi?')) {
      StorageService.resetFaqsToDefault();
      refreshFaqs();
    }
  };

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || faq.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const categories = Array.from(new Set(faqs.map(f => f.category)));

  return (
    <div className="space-y-6">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-xs">
        <div>
          <h2 className="font-heading font-black text-lg text-neutral-950 dark:text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-amber-500" />
            <span>Kelola FAQ & Pertanyaan Pelanggan</span>
          </h2>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Atur jawaban resmi terkait waktu pengerjaan, garansi, motherboard, dan kebijakan workshop yang tampil di website publik.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetDefault}
            className="px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
            title="Reset ke template bawaan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Default</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah FAQ Baru</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari pertanyaan atau kata kunci..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:border-amber-500 shadow-xs"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedCategory === 'all'
                ? 'bg-amber-500 text-neutral-950 font-bold'
                : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            Semua Kategori ({faqs.length})
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-neutral-950 font-bold'
                  : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFaqs.map((faq, index) => (
          <div 
            key={faq.id}
            className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex flex-col justify-between space-y-4 shadow-xs hover:border-amber-500/40 transition-all"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="px-2.5 py-1 rounded-md bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-400 font-bold text-[10px] tracking-wider uppercase border border-amber-200 dark:border-amber-500/20">
                  {faq.categoryLabel || faq.category}
                </span>
                <span className="text-[10px] font-mono text-neutral-400">#{index + 1}</span>
              </div>

              <h3 className="font-heading font-bold text-sm text-neutral-900 dark:text-white leading-snug">
                {faq.question}
              </h3>

              <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                {faq.answer}
              </p>

              {faq.highlights && faq.highlights.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
                  {faq.highlights.map((h, i) => (
                    <div key={i} className="flex items-start gap-2 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-neutral-100 dark:border-neutral-800/80">
              <button
                onClick={() => handleOpenEdit(faq)}
                className="px-3 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-amber-500" />
                <span>Edit</span>
              </button>

              <button
                onClick={() => handleDelete(faq.id, faq.question)}
                className="px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 dark:bg-red-500/10 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredFaqs.length === 0 && (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3">
          <MessageSquare className="w-8 h-8 text-neutral-400 mx-auto" />
          <p className="text-sm font-bold text-neutral-900 dark:text-white">Tidak ada pertanyaan ditemukan</p>
          <p className="text-xs text-neutral-500">Coba ubah kata kunci pencarian atau tambah pertanyaan baru.</p>
        </div>
      )}

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-black/30">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center">
                  <HelpCircle className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                </div>
                <h3 className="font-heading font-black text-base text-neutral-950 dark:text-white">
                  {editingId ? 'Edit Pertanyaan FAQ' : 'Tambah Pertanyaan FAQ Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSave} className="p-6 space-y-4 overflow-y-auto flex-1 text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Kode Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      const map: Record<string, string> = {
                        waktu: 'Estimasi Waktu',
                        garansi: 'Garansi Servis',
                        layanan: 'Servis Motherboard & Hardware',
                        keamanan: 'Transparansi & SOP',
                        pembayaran: 'Metode Pembayaran'
                      };
                      if (map[e.target.value]) setCategoryLabel(map[e.target.value]);
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="waktu">waktu (Estimasi Waktu)</option>
                    <option value="garansi">garansi (Garansi Servis)</option>
                    <option value="layanan">layanan (Servis Motherboard)</option>
                    <option value="keamanan">keamanan (Transparansi & SOP)</option>
                    <option value="pembayaran">pembayaran (Metode Pembayaran)</option>
                    <option value="lainnya">lainnya (Umum)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Label Kategori (Tampil di Website)</label>
                  <input
                    type="text"
                    required
                    value={categoryLabel}
                    onChange={(e) => setCategoryLabel(e.target.value)}
                    placeholder="Contoh: Estimasi Waktu"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Pertanyaan Lengkap *</label>
                <input
                  type="text"
                  required
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Contoh: Berapa lama estimasi waktu pengerjaan servis di LUTECH Padang?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 font-medium"
                />
              </div>

              <div>
                <label className="block text-neutral-700 dark:text-neutral-300 font-bold mb-1">Jawaban Utama *</label>
                <textarea
                  required
                  rows={3}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Penjelasan ringkas & jujur tentang prosedur workshop..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-neutral-700 dark:text-neutral-300 font-bold">Poin Sorotan / Rincian Bullet (1 Baris = 1 Poin)</label>
                  <span className="text-[10px] text-neutral-400">Opsional</span>
                </div>
                <textarea
                  rows={4}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  placeholder="Perawatan Ringan (1-3 Jam): Cleaning pasta thermal, ganti baterai/SSD&#10;Servis Jalur Kelistrikan (1-3 Hari): Diagnosa multimeter & running test"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono text-[11px] resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-200 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-bold text-xs transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan FAQ</span>
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
};

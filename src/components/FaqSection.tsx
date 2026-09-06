import React, { useState, useMemo } from 'react';
import { 
  HelpCircle, 
  ChevronDown, 
  Clock, 
  ShieldCheck, 
  CreditCard, 
  Truck, 
  Search, 
  Sparkles, 
  PhoneCall, 
  Lock, 
  CheckCircle2,
  Cpu
} from 'lucide-react';
import { CompanyInfo } from '../types';

interface FaqItem {
  id: string;
  category: 'waktu' | 'garansi' | 'pembayaran' | 'layanan' | 'keamanan';
  categoryLabel: string;
  icon: React.ElementType;
  question: string;
  answer: string;
  highlights?: string[];
}

interface FaqSectionProps {
  companyInfo?: CompanyInfo;
  onOpenAiConsultant?: () => void;
  onOpenBooking?: () => void;
}

const FAQ_DATA: FaqItem[] = [
  {
    id: 'faq-duration',
    category: 'waktu',
    categoryLabel: 'Estimasi Waktu',
    icon: Clock,
    question: 'Berapa lama estimasi waktu pengerjaan servis di LUTECH Padang?',
    answer: 'Waktu perbaikan bervariasi tergantung tingkat keparahan kendala unit Anda. Kami mengutamakan ketelitian uji stabilitas tegangan agar unit tidak kembali bermasalah.',
    highlights: [
      '⚡ Servis Cepat / Bisa Ditunggu (1 - 4 Jam): Maintenance thermal paste suhu dingin, instal ulang OS & software, ganti keyboard/baterai/LCD layar laptop.',
      '🔬 Servis Tingkat Lanjut (1 - 3 Hari Kerja): Perbaikan motherboard mati total, reballing chipset GPU, short circuit jalur daya 19V/3V/5V, dan pemulihan jalur korosi cairan.'
    ]
  },
  {
    id: 'faq-warranty',
    category: 'garansi',
    categoryLabel: 'Garansi Servis',
    icon: ShieldCheck,
    question: 'Bagaimana ketentuan dan masa garansi perbaikan di LUTECH?',
    answer: 'Setiap perbaikan dilindungi oleh Garansi Resmi LUTECH Padang. Nota digital dan segel hologram khusus berlaku sebagai bukti klaim sah tanpa prosedur berbelit-belit.',
    highlights: [
      '🛡️ Servis Mesin & Motherboard: Garansi pengerjaan 30 hingga 90 hari.',
      '📦 Sparepart Baru (SSD, RAM, LCD, Baterai, Adaptor): Garansi penggantian unit baru 3 bulan hingga 2 tahun (sesuai merek distributor resmi).',
      '✅ Bebas Biaya Pengecekan Ulang selama masa garansi aktif jika timbul gejala serupa.'
    ]
  },
  {
    id: 'faq-payment',
    category: 'pembayaran',
    categoryLabel: 'Metode Pembayaran',
    icon: CreditCard,
    question: 'Apa saja metode pembayaran yang diterima di LUTECH Padang?',
    answer: 'Kami menyediakan opsi pembayaran fleksibel, baik secara langsung di workshop maupun online tanpa perlu uang tunai.',
    highlights: [
      '📱 QRIS All Payment: Scan instan lewat BCA, Mandiri Livin, BRImo, BNI, Dana, OVO, GoPay, LinkAja, ShopeePay, dan seluruh m-Banking.',
      '🏦 Transfer Bank Langsung: Rekening resmi LUTECH dengan verifikasi invoice instan.',
      '💵 Tunai / Cash: Diterima langsung di kasir workshop saat pengambilan unit.',
      '🧾 Pelunasan hanya dilakukan setelah unit selesai diperbaiki dan lulus uji fungsi.'
    ]
  },
  {
    id: 'faq-pickup',
    category: 'layanan',
    categoryLabel: 'Antar Jemput',
    icon: Truck,
    question: 'Apakah melayani penjemputan dan pengantaran unit di wilayah Kota Padang?',
    answer: 'Ya, LUTECH menyediakan layanan Antar-Jemput (Pickup & Delivery) untuk seluruh kecamatan di Kota Padang (Padang Utara, Padang Barat, Padang Timur, Padang Selatan, Kuranji, Pauh, Lubuk Begalung, Nanggalo, Bungus, Koto Tangah). Teknisi kami menjemput unit langsung ke rumah, kantor, kampus, atau indekos Anda.',
    highlights: [
      '📋 Surat Tanda Terima Digital langsung diterbitkan saat penjemputan unit.',
      '🔍 Status perjalanan dan pengerjaan dapat dipantau real-time via menu Lacak Tiket.'
    ]
  },
  {
    id: 'faq-cost-cancel',
    category: 'layanan',
    categoryLabel: 'Transparansi Biaya',
    icon: Cpu,
    question: 'Bagaimana jika setelah diagnosa saya batal servis karena biaya?',
    answer: 'Di LUTECH Padang, transparansi adalah komitmen mutlak. Kami selalu mengonfirmasikan hasil diagnosa teknis dan estimasi total rincian biaya kepada Anda TERLEBIH DAHULU sebelum tindakan pengerjaan dimulai.',
    highlights: [
      '🚫 Tanpa Biaya Tersembunyi: Tidak ada biaya siluman atau penggantian komponen tanpa persetujuan Anda.',
      '👌 Bebas Konfirmasi: Jika Anda memutuskan tidak melanjutkan servis, unit dirakit kembali secara utuh dan dapat diambil tanpa denda.'
    ]
  },
  {
    id: 'faq-privacy',
    category: 'keamanan',
    categoryLabel: 'Keamanan Data',
    icon: Lock,
    question: 'Apakah data dan privasi file di dalam laptop/PC saya aman?',
    answer: 'Keamanan data dan privasi pelanggan adalah prioritas tertinggi kami. Seluruh proses perbaikan hardware dilakukan tanpa membuka, menyalin, atau melihat isi dokumen pribadi pelanggan.',
    highlights: [
      '🔒 Standar Operasional Ketat: Teknisi hanya menguji fungsionalitas hardware dan kestabilan sistem.',
      '💾 Opsi Backup Aman: Tersedia layanan backup data menyeluruh sebelum tindakan instalasi ulang atau penggantian drive penyimpanan.'
    ]
  }
];

export const FaqSection: React.FC<FaqSectionProps> = ({
  companyInfo,
  onOpenAiConsultant,
  onOpenBooking
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [openFaqId, setOpenFaqId] = useState<string | null>('faq-duration');

  const categories = [
    { id: 'all', label: 'Semua Pertanyaan' },
    { id: 'waktu', label: 'Waktu Servis' },
    { id: 'garansi', label: 'Garansi' },
    { id: 'pembayaran', label: 'Pembayaran' },
    { id: 'layanan', label: 'Antar Jemput & Biaya' },
    { id: 'keamanan', label: 'Keamanan Data' }
  ];

  const filteredFaqs = useMemo(() => {
    return FAQ_DATA.filter((item) => {
      const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
      const matchesSearch = 
        searchQuery.trim() === '' ||
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.highlights && item.highlights.some(h => h.toLowerCase().includes(searchQuery.toLowerCase())));
      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const toggleFaq = (id: string) => {
    setOpenFaqId(prev => (prev === id ? null : id));
  };

  return (
    <section id="faq-section" className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-4 border-b border-neutral-200 dark:border-neutral-800">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-amber-600 dark:text-amber-500 text-xs font-semibold">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Pusat Bantuan & FAQ Pelanggan</span>
          </div>
          <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-neutral-900 dark:text-white">
            Pertanyaan yang Sering <span className="text-amber-600 dark:text-amber-500">Ditanyakan</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Semua yang perlu Anda ketahui mengenai estimasi waktu perbaikan, garansi pengerjaan, metode pembayaran, hingga jaminan privasi data di LUTECH Padang.
          </p>
        </div>

        {/* Search Bar within FAQ */}
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari pertanyaan (misal: garansi, biaya)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition-colors shadow-none"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-neutral-400 hover:text-white bg-neutral-800 px-1.5 py-0.5 rounded"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => {
          const isActive = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 shadow-none ${
                isActive
                  ? 'bg-amber-500 text-neutral-950 font-bold border border-amber-500 shadow-none'
                  : 'bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-900 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-800 hover:text-black dark:hover:text-white shadow-none'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* FAQ Accordion List */}
      <div className="space-y-3">
        {filteredFaqs.length > 0 ? (
          filteredFaqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            const IconComponent = faq.icon;

            return (
              <div
                key={faq.id}
                className={`rounded-2xl border transition-all overflow-hidden shadow-none ${
                  isOpen
                    ? 'bg-white dark:bg-neutral-900 border-amber-500 dark:border-amber-500/60 shadow-none'
                    : 'bg-white dark:bg-neutral-900/60 border-neutral-300 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-700 shadow-none'
                }`}
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 transition-colors"
                >
                  <div className="flex items-start gap-3.5 sm:gap-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                      isOpen 
                        ? 'bg-amber-500 text-neutral-950 font-bold' 
                        : 'bg-neutral-100 dark:bg-neutral-800 text-amber-600 dark:text-amber-400 border border-neutral-300 dark:border-neutral-700'
                    }`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider block mb-1">
                        {faq.categoryLabel}
                      </span>
                      <h3 className="font-heading font-bold text-sm sm:text-base text-neutral-950 dark:text-white leading-snug">
                        {faq.question}
                      </h3>
                    </div>
                  </div>

                  <div className={`p-1.5 rounded-lg border transition-transform duration-200 shrink-0 ${
                    isOpen 
                      ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/30 text-amber-600 dark:text-amber-400 rotate-180' 
                      : 'bg-neutral-100 dark:bg-neutral-800/80 border-neutral-300 dark:border-neutral-700 text-neutral-900 dark:text-neutral-400'
                  }`}>
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-neutral-200 dark:border-neutral-800/80 space-y-3.5 animate-fadeIn">
                    <p className="text-xs sm:text-sm text-neutral-950 dark:text-neutral-300 leading-relaxed">
                      {faq.answer}
                    </p>

                    {faq.highlights && faq.highlights.length > 0 && (
                      <div className="p-3.5 sm:p-4 rounded-xl bg-amber-50 dark:bg-neutral-950/70 border border-amber-300 dark:border-neutral-800/90 space-y-2 shadow-none">
                        {faq.highlights.map((point, idx) => (
                          <div key={idx} className="flex items-start gap-2.5 text-xs text-neutral-950 dark:text-neutral-300 leading-relaxed font-medium">
                            <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        ) : (
          <div className="p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-center space-y-2 shadow-none">
            <HelpCircle className="w-8 h-8 text-neutral-500 mx-auto" />
            <p className="font-heading font-bold text-sm text-neutral-950 dark:text-white">Pertanyaan tidak ditemukan</p>
            <p className="text-xs text-neutral-800 dark:text-neutral-400">
              Tidak ada hasil yang sesuai dengan kata kunci "{searchQuery}". Coba kata kunci lain atau hubungi customer service kami.
            </p>
          </div>
        )}
      </div>

      {/* Support & Quick Action Card */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-5 shadow-none">
        <div className="space-y-1 text-center sm:text-left">
          <h4 className="font-heading font-bold text-sm sm:text-base text-neutral-950 dark:text-white flex items-center justify-center sm:justify-start gap-2">
            <span>Masih Memiliki Pertanyaan Lain Seputar Kendala Laptop / PC?</span>
          </h4>
          <p className="text-xs text-neutral-900 dark:text-neutral-400">
            Gunakan diagnostik AI gratis 24/7 kami atau hubungi teknisi LUTECH langsung via WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
          {onOpenAiConsultant && (
            <button
              onClick={onOpenAiConsultant}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-950 dark:text-amber-400 hover:text-black dark:hover:text-amber-300 text-xs font-bold border border-neutral-300 dark:border-amber-500/30 flex items-center gap-1.5 transition-all shadow-none"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>Diagnosa AI Gratis</span>
            </button>
          )}

          <a
            href={`https://wa.me/${companyInfo?.whatsapp || '6285805786626'}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20bertanya%20seputar%20servis`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold flex items-center gap-1.5 transition-all border border-amber-500 shadow-none"
          >
            <PhoneCall className="w-3.5 h-3.5" />
            <span>Chat WhatsApp CS</span>
          </a>
        </div>
      </div>
    </section>
  );
};

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Wrench, 
  QrCode, 
  Receipt, 
  Video, 
  Image as ImageIcon, 
  ExternalLink, 
  Copy, 
  FileText, 
  Check, 
  Phone, 
  Calendar, 
  DollarSign, 
  ArrowRight,
  Sparkles,
  Printer,
  ChevronRight,
  ShieldCheck,
  SearchX,
  FileQuestion,
  HelpCircle,
  Share2,
  MessageCircle,
  X,
  ListOrdered,
  Hourglass,
  Zap,
  Play,
  Camera,
  Laptop,
  Package,
  Cpu
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CompanyInfo, ServiceTicket, TicketStatus } from '../types';
import { StorageService } from '../services/storage';
import { ApiService } from '../services/apiService';
import { initialCompanyInfo } from '../data/initialData';
import { EmptyState } from './EmptyState';
import { formatWhatsAppNumber } from '../utils/phone';
import { calculateQueueInfo } from '../utils/queue';
import { isVideoUrl, parseMediaUrl } from '../utils/media';

interface TicketTrackerProps {
  initialSearchQuery?: string;
  initialTicketId?: string;
  companyInfo?: CompanyInfo;
  tickets?: ServiceTicket[];
  onOpenPayment?: (ticket: ServiceTicket) => void;
  onOpenPaymentModal?: (ticket: ServiceTicket) => void;
  onOpenInvoiceModal?: (ticket: ServiceTicket) => void;
  onOpenBooking?: () => void;
}

const STATUS_STEPS: { key: TicketStatus; label: string; desc: string }[] = [
  { key: 'pending', label: '1. Antrean', desc: 'Unit terdaftar' },
  { key: 'diagnosing', label: '2. Diagnosa', desc: 'Analisa teknisi' },
  { key: 'waiting_approval', label: '3. Konfirmasi Biaya', desc: 'Tunggu persetujuan' },
  { key: 'repairing', label: '4. Dikerjakan', desc: 'Perbaikan unit' },
  { key: 'testing', label: '5. Quality Test', desc: 'QC & running test' },
  { key: 'ready_for_pickup', label: '6. Siap Diambil', desc: 'Selesai & diuji' },
  { key: 'completed', label: '7. Selesai', desc: 'Tuntas diserahkan' },
];

export function normalizeTicket(t: any): ServiceTicket {
  if (!t) return t;
  
  let symptoms = t.symptoms;
  if (typeof symptoms === 'string') {
    try {
      symptoms = JSON.parse(symptoms);
    } catch {
      symptoms = symptoms ? symptoms.split(',').map((s: string) => s.trim()).filter(Boolean) : [];
    }
  }
  if (!Array.isArray(symptoms)) {
    symptoms = [];
  }

  let repairItems = t.repairItems;
  if (typeof repairItems === 'string') {
    try {
      repairItems = JSON.parse(repairItems);
    } catch {
      repairItems = [];
    }
  }
  if (!Array.isArray(repairItems)) {
    repairItems = [];
  }

  let media = t.media;
  if (typeof media === 'string') {
    try {
      media = JSON.parse(media);
    } catch {
      media = [];
    }
  }
  if (!Array.isArray(media)) {
    media = [];
  }

  const laborFee = Number(t.laborFee || t.serviceFee || 0);
  const partsFee = Number(t.partsFee || t.sparepartCost || 0);
  const totalFee = Number(t.totalFee || (laborFee + partsFee) || 0);
  const discount = Number(t.discount || 0);
  const paidAmount = Number(t.paidAmount !== undefined && t.paidAmount !== null ? t.paidAmount : (t.paymentStatus === 'paid' ? totalFee : 0));

  return {
    ...t,
    symptoms,
    repairItems,
    media,
    totalFee,
    partsFee,
    laborFee,
    discount,
    paidAmount,
  };
}

function getStatusStepIndex(status: TicketStatus): number {
  switch (status) {
    case 'pending': return 0;
    case 'diagnosing': return 1;
    case 'waiting_approval': return 2;
    case 'in_progress':
    case 'repairing': return 3;
    case 'qc_testing':
    case 'testing': return 4;
    case 'ready_for_pickup': return 5;
    case 'completed': return 6;
    case 'cancelled': return -1;
    default: return 0;
  }
}

export const TicketTracker: React.FC<TicketTrackerProps> = ({
  initialSearchQuery = '',
  initialTicketId = '',
  companyInfo = initialCompanyInfo,
  tickets = [],
  onOpenPayment,
  onOpenPaymentModal,
  onOpenInvoiceModal,
  onOpenBooking,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const handlePayment = onOpenPayment || onOpenPaymentModal || (() => {});
  const [searchQuery, setSearchQuery] = useState(initialTicketId || initialSearchQuery);
  const [ticket, setTicket] = useState<ServiceTicket | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [activeMediaTab, setActiveMediaTab] = useState<'all' | 'before' | 'in_progress' | 'result'>('all');
  const [selectedMedia, setSelectedMedia] = useState<string | null>(null);

  const [allTickets, setAllTickets] = useState<ServiceTicket[]>([]);
  const searchedQueryRef = useRef<string>('');
  const [showPaymentSuccessModal, setShowPaymentSuccessModal] = useState(false);

  // Auto detect Xendit payment=success return
  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const paymentStatus = urlParams.get('payment');
      const trackId = urlParams.get('track') || urlParams.get('ticket') || initialTicketId;

      if (paymentStatus === 'success') {
        setShowPaymentSuccessModal(true);
        confetti({
          particleCount: 120,
          spread: 80,
          origin: { y: 0.6 }
        });

        if (trackId) {
          const cleanId = trackId.replace(/[*_~`]/g, '').trim().toUpperCase();
          fetch('/api/xendit/verify-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ticketId: cleanId })
          })
            .then(res => res.json())
            .then(data => {
              if (data.success && data.ticket) {
                setTicket(normalizeTicket(data.ticket));
                StorageService.updateTicket(data.ticket.id, data.ticket);
              }
            })
            .catch(err => console.warn('Auto verify payment error:', err));
        }
      }
    } catch (e) {
      console.error(e);
    }
  }, [initialTicketId]);

  // Ensure allTickets is populated for queue calculation
  useEffect(() => {
    if (tickets && tickets.length > 0) {
      setAllTickets(tickets);
    } else {
      const cached = StorageService.getTickets();
      if (cached && cached.length > 0) {
        setAllTickets(cached);
      }
    }

    // Background fetch to ensure latest active workshop queue
    ApiService.getTickets()
      .then(fetched => {
        if (Array.isArray(fetched) && fetched.length > 0) {
          setAllTickets(fetched);
          StorageService.saveTickets(fetched);
        }
      })
      .catch(() => {});
  }, [tickets]);

  useEffect(() => {
    const query = (initialTicketId || initialSearchQuery || '').trim();
    if (query) {
      if (searchedQueryRef.current !== query || !ticket) {
        searchedQueryRef.current = query;
        setSearchQuery(query);
        handleSearch(query);
      }
    } else {
      // Do not auto-select any customer's ticket when visitor arrives without a query
      setTicket(null);
      setNotFound(false);
    }
  }, [initialSearchQuery, initialTicketId]);

  const handleSearch = async (queryToSearch: string) => {
    // Strip asterisks, backticks, tildes, underscores, and extra spaces (often copied from WhatsApp *ID*)
    const raw = queryToSearch !== undefined ? queryToSearch : searchQuery;
    const q = (raw || '').replace(/[*_~`]/g, '').trim();
    if (!q) return;

    setIsSearching(true);
    setNotFound(false);

    // Background refresh helper to always fetch the freshest state from backend MySQL
    const refreshFromServer = (targetId: string) => {
      if (!targetId) return;
      ApiService.getTicketById(targetId).then(fresh => {
        if (fresh) {
          const normFresh = normalizeTicket(fresh);
          setTicket(normFresh);
          StorageService.updateTicket(fresh.id, normFresh);
        }
      }).catch(() => {});
    };

    try {
      // 1. Check in prop tickets first (in-memory fast)
      if (tickets && tickets.length > 0) {
        const clean = q.toUpperCase();
        const digits = q.replace(/\D/g, '');
        const foundInProps = tickets.find(t => 
          (t.id && t.id.trim().toUpperCase() === clean) ||
          (digits.length >= 4 && t.customerPhone && t.customerPhone.replace(/\D/g, '').includes(digits)) ||
          (t.customerName && t.customerName.toLowerCase().includes(q.toLowerCase()))
        );
        if (foundInProps) {
          setTicket(normalizeTicket(foundInProps));
          setNotFound(false);
          setIsSearching(false);
          syncUrlTrackParam(foundInProps.id);
          refreshFromServer(foundInProps.id);
          return;
        }
      }

      // 2. Check in StorageService (localStorage cache)
      const foundLocal = StorageService.getTicketById(q);
      if (foundLocal) {
        setTicket(normalizeTicket(foundLocal));
        setNotFound(false);
        setIsSearching(false);
        syncUrlTrackParam(foundLocal.id);
        refreshFromServer(foundLocal.id);
        return;
      }

      const listLocal = StorageService.searchTickets(q);
      if (listLocal.length > 0) {
        setTicket(normalizeTicket(listLocal[0]));
        setNotFound(false);
        setIsSearching(false);
        syncUrlTrackParam(listLocal[0].id);
        refreshFromServer(listLocal[0].id);
        return;
      }

      // 3. Query Backend MySQL via ApiService!
      const directTicket = await ApiService.getTicketById(q);
      if (directTicket) {
        const normDirect = normalizeTicket(directTicket);
        setTicket(normDirect);
        setNotFound(false);
        // Cache it
        const current = StorageService.getTickets();
        if (!current.some(t => t.id === directTicket.id)) {
          StorageService.saveTickets([normDirect, ...current]);
        }
        setIsSearching(false);
        syncUrlTrackParam(directTicket.id);
        return;
      }

      // 4. Fallback search via search endpoint
      const searchResults = await ApiService.searchTickets(q);
      if (searchResults && searchResults.length > 0) {
        const normSearch = normalizeTicket(searchResults[0]);
        setTicket(normSearch);
        setNotFound(false);
        // Cache them
        const current = StorageService.getTickets();
        const merged = [normSearch, ...current.filter(c => c.id !== normSearch.id)];
        StorageService.saveTickets(merged);
        setIsSearching(false);
        syncUrlTrackParam(normSearch.id);
        return;
      }

      // Not found anywhere
      setTicket(null);
      setNotFound(true);
    } catch (err) {
      console.error('Ticket search error:', err);
      setNotFound(true);
    } finally {
      setIsSearching(false);
    }
  };

  const syncUrlTrackParam = (id: string) => {
    try {
      const url = new URL(window.location.href);
      if (url.searchParams.get('track') !== id) {
        url.searchParams.set('track', id);
        window.history.replaceState({}, '', url.toString());
      }
    } catch (_) {}
  };

  const handleCopyId = () => {
    if (ticket) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ticket.id).catch(() => {
          const textArea = document.createElement('textarea');
          textArea.value = ticket.id;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        });
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = ticket.id;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleCopyLink = () => {
    if (ticket) {
      const origin = window.location.origin || 'https://lutech.luthfiserver.site';
      const url = `${origin}/?track=${encodeURIComponent(ticket.id)}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).catch(() => {
          const textArea = document.createElement('textarea');
          textArea.value = url;
          document.body.appendChild(textArea);
          textArea.select();
          document.execCommand('copy');
          document.body.removeChild(textArea);
        });
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const handleSendPaymentConfirmationToTech = (paidTicket: ServiceTicket) => {
    const origin = window.location.origin || 'https://lutech.luthfiserver.site';
    const trackUrl = `${origin}/?track=${encodeURIComponent(paidTicket.id)}`;
    const cleanPhone = formatWhatsAppNumber(safeCompany.whatsapp || '6285805786626');
    const text = encodeURIComponent(
      `Halo Teknisi LUTECH Padang! 👋\n\n` +
      `Saya telah menyelesaikan pembayaran untuk servis unit saya:\n` +
      `📌 *No. Tiket*: *${paidTicket.id}*\n` +
      `👤 *Nama*: *${paidTicket.customerName}*\n` +
      `💻 *Perangkat*: ${paidTicket.deviceBrand} ${paidTicket.deviceModel || ''}\n` +
      `💰 *Total Pembayaran*: Rp ${(paidTicket.totalFee || 0).toLocaleString('id-ID')} (*LUNAS* via Xendit / Online Gateway)\n` +
      `🔗 *Cek Nota Lunas*: ${trackUrl}\n\n` +
      `Unit sudah saya bayar ya min, mohon dicek dan dilanjutkan proses servisnya. Terima kasih banyak!`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  const currentStepIdx = ticket ? getStatusStepIndex(ticket.status) : 0;
  const queueInfo = calculateQueueInfo(
    ticket,
    allTickets.length > 0 ? allTickets : (tickets || []),
    safeCompany.dailyCapacity || 2
  );

  // Synthesize media items from ticket.media and dedicated stage fields
  const ticketMedia: Array<{ id: string; url: string; caption?: string; stage?: 'before' | 'in_progress' | 'result' | 'after' }> = [
    ...(Array.isArray(ticket?.media) ? ticket.media : []),
    ...(ticket?.beforeImageUrl && !ticket?.media?.some(m => m.url === ticket.beforeImageUrl) ? [{
      id: 'bef-media',
      url: ticket.beforeImageUrl,
      caption: 'Kondisi Awal Unit Masuk',
      stage: 'before' as const
    }] : []),
    ...(ticket?.progressImageUrl && !ticket?.media?.some(m => m.url === ticket.progressImageUrl) ? [{
      id: 'prog-media',
      url: ticket.progressImageUrl,
      caption: 'Proses Pengerjaan & Pengujian',
      stage: 'in_progress' as const
    }] : []),
    ...(ticket?.afterImageUrl && !ticket?.media?.some(m => m.url === ticket.afterImageUrl) ? [{
      id: 'aft-media',
      url: ticket.afterImageUrl,
      caption: 'Hasil Akhir Servis Selesai',
      stage: 'result' as const
    }] : []),
  ];

  const filteredMedia = ticketMedia.filter(m => {
    if (activeMediaTab === 'all') return true;
    if (activeMediaTab === 'result') return m.stage === 'result' || m.stage === 'after';
    return m.stage === activeMediaTab;
  });

  const handlePrintInvoice = () => {
    if (ticket && onOpenInvoiceModal) {
      onOpenInvoiceModal(ticket);
    } else {
      window.print();
    }
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Search Header */}
      <div className="max-w-3xl mx-auto text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-[#1A1A1A] border border-amber-300 dark:border-[#FFC107]/40 text-amber-800 dark:text-[#FFC107] text-xs font-bold shadow-sm">
          <Search className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC107]" />
          <span>Sistem Pelacakan Servis Transparan LUTECH Padang</span>
        </div>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-neutral-950 dark:text-white">
          Lacak Status Pengerjaan & Rincian Biaya
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Masukkan nomor tiket servis dari nota Anda atau nomor WhatsApp yang didaftarkan saat penyerahan unit.
        </p>

        {/* Search Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSearch(searchQuery);
          }}
          className="pt-3 flex flex-col sm:flex-row gap-2 max-w-xl mx-auto"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 dark:text-neutral-500" />
            <input
              id="tracker-search-input"
              type="text"
              placeholder="Masukkan Nomor Tiket Servis atau No. WhatsApp (08...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value.replace(/[*_~`]/g, ''))}
              className="w-full pl-11 pr-4 py-3 rounded-xl bg-white dark:bg-[#141414] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-neutral-500 text-sm focus:outline-none focus:border-amber-500 dark:focus:border-[#FFC107] shadow-sm dark:shadow-inner"
            />
          </div>
          <button
            type="submit"
            id="tracker-search-submit-btn"
            disabled={isSearching}
            className="px-6 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-neutral-950 font-black text-sm shadow-md transition-all shrink-0 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70 active:scale-95"
          >
            {isSearching ? (
              <>
                <div className="w-4 h-4 border-2 border-neutral-950 border-t-transparent rounded-full animate-spin" />
                <span>Mencari...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4 text-neutral-950" />
                <span>Lacak Tiket</span>
              </>
            )}
          </button>
        </form>

      </div>

      {/* Not Found Empty State */}
      {notFound && (
        <EmptyState
          icon={SearchX}
          badgeText="Tiket Tidak Ditemukan"
          title={`Nomor "${searchQuery || 'Tiket'}" Belum Terdaftar`}
          description="Pastikan penulisan nomor tiket sudah sesuai dengan nota Anda, atau gunakan nomor WhatsApp yang didaftarkan saat penyerahan unit ke workshop LUTECH Padang."
          primaryAction={{
            label: 'Booking Servis Baru',
            onClick: onOpenBooking || (() => {}),
            icon: Wrench,
          }}
          secondaryAction={{
            label: 'Hubungi CS via WhatsApp',
            href: `https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20menanyakan%20status%20servis%20saya%20dengan%20nomor/kontak:%20${encodeURIComponent(searchQuery || '')}`,
            icon: Phone,
          }}
        />
      )}

      {/* When no ticket is selected and not found is false */}
      {!ticket && !notFound && (
        <EmptyState
          icon={FileQuestion}
          badgeText="Pelacakan Servis Online"
          title="Masukkan Nomor Tiket Servis Anda"
          description="Cek status terkini pengerjaan laptop & PC Anda secara transparan lengkap dengan dokumentasi foto/video pengerjaan, rincian biaya komponen, dan estimasi selesai."
          primaryAction={{
            label: 'Daftar Servis Baru',
            onClick: onOpenBooking || (() => {}),
            icon: Wrench,
          }}
          secondaryAction={{
            label: 'Konsultasi WhatsApp',
            href: `https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20konsultasi%20servis%20PC/Laptop`,
            icon: Phone,
          }}
        />
      )}

      {/* Ticket Result Details */}
      {ticket && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column (8 cols): Progress Stages, Detailed Diagnosis, Video/Photo Proof */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Main Status Header Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md dark:shadow-xl space-y-6">
              
              {/* Top Meta */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-200 dark:border-neutral-800 pb-5">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs text-neutral-600 dark:text-neutral-400 font-medium">Nomor Tiket:</span>
                    <span className="font-mono font-black text-lg text-amber-700 dark:text-amber-500 tracking-wider bg-amber-50 dark:bg-amber-950/40 px-2.5 py-0.5 rounded-lg border border-amber-300 dark:border-amber-500/30">
                      {ticket.id}
                    </span>
                    <button
                      id="copy-ticket-id-btn"
                      onClick={handleCopyId}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 border ${
                        copied
                          ? 'bg-amber-500 text-neutral-950 border-amber-400 font-bold shadow-md shadow-amber-500/20'
                          : 'bg-neutral-100 dark:bg-neutral-800/90 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 dark:hover:text-white border-neutral-300 dark:border-neutral-700 hover:border-amber-500/50'
                      }`}
                      title="Salin Nomor Tiket ID"
                      aria-label="Salin Nomor Tiket ID"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-neutral-950 stroke-[3]" />
                          <span>ID Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Salin ID Tiket</span>
                        </>
                      )}
                    </button>

                    <button
                      id="copy-ticket-link-btn"
                      onClick={handleCopyLink}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 border ${
                        copiedLink
                          ? 'bg-amber-500 text-neutral-950 border-amber-400 font-bold shadow-md shadow-amber-500/20'
                          : 'bg-neutral-100 dark:bg-neutral-800/90 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 dark:hover:text-white border-neutral-300 dark:border-neutral-700 hover:border-amber-500/50'
                      }`}
                      title="Salin Link Langsung ke Tiket Ini"
                      aria-label="Salin Link Langsung ke Tiket Ini"
                    >
                      {copiedLink ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-neutral-950 stroke-[3]" />
                          <span>Link Tersalin!</span>
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                          <span>Salin Link Lacak</span>
                        </>
                      )}
                    </button>
                  </div>
                  <h2 className="font-heading font-extrabold text-xl sm:text-2xl text-neutral-950 dark:text-white mt-1">
                    {ticket.deviceBrand} {ticket.deviceModel && ticket.deviceModel !== ticket.deviceBrand ? ticket.deviceModel : ''}
                  </h2>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Pemilik: <strong className="text-neutral-900 dark:text-neutral-200">{ticket.customerName}</strong> ({ticket.city}) • Tgl Masuk: {ticket.createdAt}
                  </p>
                </div>

                {/* Status Badge */}
                <div className="flex flex-col items-start sm:items-end gap-1.5">
                  <span className={`px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                    ticket.status === 'completed' 
                      ? 'bg-amber-50 dark:bg-neutral-900 border border-amber-300 dark:border-neutral-700 text-amber-800 dark:text-amber-500'
                      : ticket.status === 'ready_for_pickup'
                        ? 'bg-amber-100 dark:bg-neutral-900 border border-amber-400 dark:border-neutral-700 text-amber-900 dark:text-amber-400'
                        : (ticket.status === 'in_progress' || ticket.status === 'repairing')
                          ? 'bg-amber-50 dark:bg-neutral-900 border border-amber-300 dark:border-neutral-700 text-amber-800 dark:text-amber-400'
                          : (ticket.status === 'qc_testing' || ticket.status === 'testing')
                            ? 'bg-purple-50 dark:bg-neutral-900 border border-purple-300 dark:border-purple-800 text-purple-700 dark:text-purple-300'
                            : 'bg-amber-100 dark:bg-amber-950 border border-amber-400 dark:border-amber-500/50 text-amber-900 dark:text-amber-300'
                  }`}>
                    <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
                    <span>
                      {ticket.status === 'pending' && 'Antrean Diagnosa'}
                      {ticket.status === 'diagnosing' && 'Sedang Dicek'}
                      {ticket.status === 'waiting_approval' && 'Menunggu Persetujuan Biaya'}
                      {(ticket.status === 'in_progress' || ticket.status === 'repairing') && 'Sedang Dikerjakan'}
                      {(ticket.status === 'qc_testing' || ticket.status === 'testing') && 'QC & Running Test'}
                      {ticket.status === 'ready_for_pickup' && 'Selesai - Siap Diambil'}
                      {ticket.status === 'completed' && 'Selesai & Diserahkan'}
                      {ticket.status === 'cancelled' && 'Dibatalkan'}
                    </span>
                  </span>

                  <span className="text-[11px] text-neutral-600 dark:text-neutral-400 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
                    <span>
                      Estimasi: {ticket.estimatedCompletion || (queueInfo.isActive ? queueInfo.estimatedDaysText : 'Dalam proses diagnosa')}
                      {queueInfo.isActive && (
                        <strong className="ml-1 text-amber-700 dark:text-amber-400 font-mono">
                          (Antrean #{queueInfo.queueNumber})
                        </strong>
                      )}
                    </span>
                  </span>
                </div>
              </div>

              {/* LIVE QUEUE & COMPLETION ESTIMATION CARD */}
              {queueInfo.isActive ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-neutral-50 dark:to-neutral-950 border border-amber-500/30 shadow-md space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-500/20 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-amber-500 text-neutral-950">
                        <ListOrdered className="w-4 h-4" />
                      </span>
                      <div>
                        <h4 className="font-heading font-black text-sm text-neutral-900 dark:text-white flex items-center gap-1.5">
                          <span>Posisi Antrean & Estimasi Pengerjaan</span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                            Live Workshop
                          </span>
                        </h4>
                        <p className="text-[11px] text-neutral-600 dark:text-neutral-400">
                          Urutan pengerjaan unit di meja teknisi LUTECH Padang (FIFO: Masuk duluan, dikerjakan duluan)
                        </p>
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <span className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-400">
                        Kapasitas Bengkel: <strong className="text-amber-700 dark:text-amber-400">{safeCompany.dailyCapacity || 2} unit/hari</strong>
                      </span>
                    </div>
                  </div>

                  {/* Metric Highlights */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* Box 1: Nomor Antrean */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900/90 border border-amber-500/30 shadow-sm flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-amber-500 text-neutral-950 flex flex-col items-center justify-center font-black shrink-0 shadow-md shadow-amber-500/20">
                        <span className="text-[10px] uppercase font-bold leading-none">Antrean</span>
                        <span className="text-xl font-mono leading-tight">#{queueInfo.queueNumber}</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">Nomor Urut Unit</div>
                        <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                          Urutan ke-{queueInfo.queueNumber} dari {queueInfo.totalActive} unit
                        </div>
                        <div className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">
                          {queueInfo.aheadCount === 0 ? 'Sedang giliran pertama!' : `${queueInfo.aheadCount} unit di depan`}
                        </div>
                      </div>
                    </div>

                    {/* Box 2: Unit di Depan */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900/90 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-center gap-3">
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        queueInfo.aheadCount === 0 
                          ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                          : 'bg-neutral-100 dark:bg-neutral-800 text-amber-600 dark:text-amber-400'
                      }`}>
                        {queueInfo.aheadCount === 0 ? <Zap className="w-6 h-6 animate-pulse" /> : <Hourglass className="w-6 h-6" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">Antrean di Depan</div>
                        <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                          {queueInfo.aheadCount === 0 ? 'Giliran Unit Anda' : `${queueInfo.aheadCount} Laptop/PC Menunggu`}
                        </div>
                        <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                          {queueInfo.aheadCount === 0 ? 'Sedang/segera dikerjakan' : 'Selesai bertahap per antrean'}
                        </div>
                      </div>
                    </div>

                    {/* Box 3: Estimasi Selesai */}
                    <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900/90 border border-neutral-200 dark:border-neutral-800 shadow-sm flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                        <Calendar className="w-6 h-6" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[11px] text-neutral-500 dark:text-neutral-400 font-medium">Estimasi Waktu Selesai</div>
                        <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                          {queueInfo.estimatedDateFormatted}
                        </div>
                        <div className={`text-[10px] font-medium ${ticket.estimatedCompletion ? 'text-amber-600 dark:text-amber-400 font-semibold' : 'text-neutral-500 dark:text-neutral-400'}`}>
                          {queueInfo.estimatedDaysText}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Queue Visual Progress Bar */}
                  <div className="p-3 rounded-xl bg-white/70 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-neutral-700 dark:text-neutral-300">
                        Visual Antrean Workshop ({queueInfo.totalActive} Unit Terdaftar):
                      </span>
                      <span className="text-amber-700 dark:text-amber-400 font-mono font-bold">
                        Unit Anda: Posisi #{queueInfo.queueNumber}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                      {Array.from({ length: Math.min(queueInfo.totalActive, 10) }).map((_, i) => {
                        const pos = i + 1;
                        const isYourUnit = pos === queueInfo.queueNumber;
                        const isPast = pos < queueInfo.queueNumber;
                        return (
                          <div
                            key={pos}
                            className={`flex-1 min-w-[50px] p-1.5 rounded-lg text-center transition-all border ${
                              isYourUnit
                                ? 'bg-amber-500 text-neutral-950 border-amber-400 font-extrabold shadow-sm ring-2 ring-amber-500/40'
                                : isPast
                                ? 'bg-neutral-200 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-400 border-neutral-300 dark:border-neutral-700'
                                : 'bg-neutral-100 dark:bg-neutral-900/50 text-neutral-400 dark:text-neutral-600 border-neutral-200 dark:border-neutral-800'
                            }`}
                          >
                            <div className="text-[9px] font-mono leading-none">#{pos}</div>
                            <div className="text-[8px] truncate mt-0.5">
                              {isYourUnit ? 'Unit Anda' : isPast ? 'Dikerjakan' : 'Antrean'}
                            </div>
                          </div>
                        );
                      })}
                      {queueInfo.totalActive > 10 && (
                        <div className="text-[10px] text-neutral-400 px-2 font-mono">
                          +{queueInfo.totalActive - 10} lagi
                        </div>
                      )}
                    </div>

                    <div className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1 flex items-start gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>{queueInfo.explanationText}</span>
                    </div>
                  </div>
                </div>
              ) : queueInfo.isFinished ? (
                <div className="p-4 sm:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 shadow-md flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-500 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-heading font-black text-sm text-emerald-600 dark:text-emerald-400">
                      Giliran Pengerjaan Selesai — Unit Siap Diambil!
                    </h4>
                    <p className="text-xs text-neutral-700 dark:text-neutral-300">
                      {queueInfo.explanationText}
                    </p>
                  </div>
                </div>
              ) : null}

              {/* Alert Banner: Menunggu Persetujuan Biaya */}
              {ticket.status === 'waiting_approval' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-orange-500/15 via-amber-500/10 to-orange-500/15 border border-orange-500/40 text-orange-900 dark:text-orange-300 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg shadow-orange-500/5 animate-pulse">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-xl bg-orange-500/20 border border-orange-500/40 flex items-center justify-center shrink-0 mt-0.5">
                      <AlertCircle className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-neutral-950 dark:text-white flex items-center gap-2">
                        <span>Menunggu Persetujuan Biaya & Sparepart</span>
                        <span className="px-2 py-0.5 rounded text-[10px] bg-orange-500 text-white font-black uppercase">Wajib Konfirmasi</span>
                      </h4>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-1 leading-relaxed">
                        Teknisi telah menyelesaikan diagnosa awal dan menentukan estimasi biaya serta suku cadang. Silakan tinjau estimasi biaya dan hubungi teknisi kami untuk konfirmasi pengerjaan.
                      </p>
                    </div>
                  </div>
                  <a
                    href={`https://wa.me/${safeCompany.whatsapp || '6285805786626'}?text=${encodeURIComponent(`Halo Tim Teknisi LUTECH Padang, saya ingin konfirmasi persetujuan biaya untuk tiket *${ticket.id}* (${ticket.deviceBrand || 'Unit'}) atas nama *${ticket.customerName}*. Mohon dilanjutkan proses servisnya ya.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full md:w-auto px-4 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-xs shrink-0 flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer hover:scale-[1.02]"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Setujui via WhatsApp</span>
                  </a>
                </div>
              )}

              {/* Alert Banner: Dibatalkan */}
              {ticket.status === 'cancelled' && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-800 dark:text-rose-300 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-bold text-sm text-neutral-950 dark:text-white">Tiket Servis Dibatalkan</h4>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">
                      Proses servis untuk unit ini telah dibatalkan. Jika Anda ingin mengambil unit kembali atau ada pertanyaan, silakan hubungi workshop LUTECH Padang.
                    </p>
                  </div>
                </div>
              )}

              {/* Progress Timeline Stepper */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-400">
                  Tahapan Pengerjaan Real-Time
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                  {STATUS_STEPS.map((step, idx) => {
                    const isDone = currentStepIdx > idx;
                    const isCurrent = currentStepIdx === idx;
                    return (
                      <div 
                        key={step.key} 
                        className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                          isCurrent
                            ? 'bg-amber-100/70 dark:bg-amber-500/15 border-amber-500 text-amber-900 dark:text-amber-400 shadow-sm'
                            : isDone
                              ? 'bg-neutral-50 dark:bg-neutral-950 border-neutral-300 dark:border-neutral-700 text-amber-700 dark:text-amber-500'
                              : 'bg-neutral-50/50 dark:bg-neutral-950/60 border-neutral-200 dark:border-neutral-800/80 text-neutral-400 dark:text-neutral-500'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-mono font-bold">0{idx + 1}</span>
                          {isDone ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
                          ) : isCurrent ? (
                            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
                          ) : (
                            <Clock className="w-3.5 h-3.5 text-neutral-400 dark:text-neutral-600" />
                          )}
                        </div>
                        <div>
                          <p className={`text-xs font-bold leading-tight ${isCurrent ? 'text-neutral-950 dark:text-white' : isDone ? 'text-neutral-800 dark:text-neutral-200' : 'text-neutral-400 dark:text-neutral-500'}`}>
                            {step.label.split('. ')[1]}
                          </p>
                          <p className="text-[10px] text-neutral-600 dark:text-neutral-400 mt-0.5">{step.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {ticket.statusNotes && (
                  <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-700 dark:text-neutral-300 flex items-start gap-2.5">
                    <Wrench className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-amber-700 dark:text-amber-500">Catatan Teknisi ({(ticket.assignedTechnician || ticket.technicianName || 'Tim Teknisi LUTECH')}):</strong>
                      <p className="mt-0.5 text-neutral-700 dark:text-neutral-300">{ticket.statusNotes}</p>
                    </div>
                  </div>
                )}
              </div>

            </div>

            {/* Problem & Technical Diagnosis Breakdown */}
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md dark:shadow-xl space-y-4">
              <h3 className="font-heading font-bold text-base text-neutral-950 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                <span>Hasil Diagnosa & Solusi Perbaikan</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                
                {/* Kendala Awal */}
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-neutral-600 dark:text-neutral-400 font-bold uppercase tracking-wider text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Kendala Saat Masuk</span>
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed">
                    {ticket.problemDescription}
                  </p>
                  {Array.isArray(ticket.symptoms) && ticket.symptoms.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {ticket.symptoms.map((symp, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-400">
                          • {symp}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Solusi Teknisi */}
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800/80 space-y-2">
                  <div className="flex items-center gap-2 text-amber-700 dark:text-amber-500 font-bold uppercase tracking-wider text-[11px]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Solusi & Tindakan Teknisi</span>
                  </div>
                  <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed font-medium">
                    {ticket.solutionProvided || ticket.diagnosis || ticket.diagnosedProblem || (
                      ticket.status === 'pending'
                        ? 'Unit berada dalam antrean pengerjaan. Analisa teknis dan catatan tindakan akan diinput teknisi saat proses diagnosa dimulai.'
                        : ticket.status === 'diagnosing'
                          ? 'Teknisi sedang melakukan pengecekan menyeluruh pada unit untuk menganalisa kerusakan fisik & sistem.'
                          : ticket.status === 'waiting_approval'
                            ? 'Teknisi telah menyelesaikan diagnosa awal dan merinci estimasi biaya serta suku cadang yang dibutuhkan. Menunggu persetujuan dari pemilik unit.'
                          : (ticket.status === 'in_progress' || ticket.status === 'repairing')
                            ? 'Unit sedang dalam penanganan teknisi sesuai keluhan yang dilaporkan. Rincian solusi & penggantian komponen akan dicatat teknisi setelah pengerjaan.'
                            : (ticket.status === 'qc_testing' || ticket.status === 'testing')
                              ? 'Perbaikan telah selesai dieksekusi. Unit saat ini sedang menjalani tahap Quality Control (QC) dan uji performa.'
                              : (ticket.status === 'completed' || ticket.status === 'ready_for_pickup')
                                ? 'Seluruh tindakan perbaikan telah selesai dilaksanakan dan unit telah siap.'
                                : 'Belum ada catatan diagnosa khusus dari teknisi.'
                    )}
                  </p>
                  <div className="text-[11px] text-neutral-600 dark:text-neutral-400 pt-1">
                    <span>Teknisi Penangung Jawab: <strong className="text-neutral-900 dark:text-neutral-200">{(ticket.assignedTechnician || ticket.technicianName || 'Tim Teknisi LUTECH')}</strong></span>
                  </div>
                </div>

              </div>
            </div>

            {/* Unit Details, Specs & Deposited Accessories */}
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md dark:shadow-xl space-y-4">
              <h3 className="font-heading font-bold text-base text-neutral-950 dark:text-white flex items-center gap-2">
                <Laptop className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                <span>Detail Perangkat & Kelengkapan Dititipkan</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                {/* 1. Perangkat & Tipe */}
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider block">Perangkat & Tipe</span>
                  <p className="font-bold text-sm text-neutral-900 dark:text-white">
                    {ticket.deviceBrand} {ticket.deviceModel && ticket.deviceModel !== ticket.deviceBrand ? ticket.deviceModel : ''}
                  </p>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Tipe: <span className="capitalize font-semibold text-neutral-800 dark:text-neutral-200">{ticket.deviceType || 'Laptop'}</span>
                  </p>
                  {ticket.deviceSerial && ticket.deviceSerial !== '-' && (
                    <p className="text-neutral-500 font-mono text-[11px]">
                      Serial No: {ticket.deviceSerial}
                    </p>
                  )}
                </div>

                {/* 2. Kelengkapan Unit Dititipkan */}
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-amber-500" />
                      <span>Kelengkapan Dititipkan</span>
                    </span>
                    <span className="text-[10px] text-amber-700 dark:text-amber-400 font-bold">
                      {ticket.accessories && ticket.accessories.length > 0 ? `${ticket.accessories.length} Item` : 'Unit Saja'}
                    </span>
                  </div>
                  {ticket.accessories && ticket.accessories.length > 0 ? (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {ticket.accessories.map((acc, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                        >
                          ✓ {acc}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-neutral-500 italic pt-1">Hanya unit utama, tidak ada kelengkapan tambahan.</p>
                  )}
                </div>

                {/* 3. Spesifikasi Unit & Keamanan */}
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-1.5">
                  <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-amber-500" />
                    <span>Spesifikasi & Keamanan</span>
                  </span>
                  {ticket.deviceSpecs ? (
                    <p className="text-neutral-800 dark:text-neutral-200 font-medium">
                      {ticket.deviceSpecs}
                    </p>
                  ) : (
                    <p className="text-neutral-400 italic">Spesifikasi belum dirinci.</p>
                  )}
                  {ticket.devicePassword && (
                    <div className="pt-1.5 border-t border-neutral-200/60 dark:border-neutral-800/60 flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>PIN QC: Tersimpan aman untuk teknisi</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Video & Documentation Proof Gallery */}
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md dark:shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-heading font-bold text-base text-neutral-950 dark:text-white flex items-center gap-2">
                    <Video className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                    <span>Dokumentasi Foto & Video Pengerjaan</span>
                  </h3>
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Transparansi LUTECH Padang: Bukti kondisi komponen sebelum, saat pengerjaan, dan hasil akhir.
                  </p>
                </div>

                {/* Filter Stage */}
                <div className="flex items-center gap-1 bg-neutral-100 dark:bg-neutral-950 p-1 rounded-lg border border-neutral-200 dark:border-neutral-800 text-xs">
                  {(['all', 'before', 'in_progress', 'result'] as const).map(tab => (
                    <button
                      key={tab}
                      onClick={() => setActiveMediaTab(tab)}
                      className={`px-2.5 py-1 rounded-md capitalize transition-colors ${
                        activeMediaTab === tab 
                          ? 'bg-white dark:bg-neutral-800 text-amber-700 dark:text-amber-500 font-semibold shadow-sm' 
                          : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-neutral-200'
                      }`}
                    >
                      {tab === 'all' ? 'Semua' : tab === 'before' ? 'Awal' : tab === 'in_progress' ? 'Proses' : 'Hasil'}
                    </button>
                  ))}
                </div>
              </div>

              {filteredMedia.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  {filteredMedia.map((m) => {
                    const parsed = parseMediaUrl(m.url);
                    const isVideo = parsed.type !== 'image';
                    return (
                      <div 
                        key={m.id}
                        onClick={() => setSelectedMedia(m.url)}
                        className="group relative rounded-xl overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 cursor-pointer aspect-video"
                      >
                        {isVideo ? (
                          <div className="w-full h-full relative bg-neutral-900 flex items-center justify-center">
                            {parsed.type === 'video' ? (
                              <video 
                                src={`${parsed.embedUrl}#t=0.1`} 
                                className="w-full h-full object-cover opacity-80" 
                                preload="metadata" 
                                muted 
                                playsInline 
                              />
                            ) : (
                              <div className="w-full h-full bg-neutral-900 flex items-center justify-center">
                                <Video className="w-10 h-10 text-amber-500/70" />
                              </div>
                            )}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <span className="w-10 h-10 rounded-full bg-amber-500/90 text-neutral-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                                <Play className="w-4 h-4 fill-current ml-0.5" />
                              </span>
                            </div>
                            <span className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/75 text-[10px] font-bold text-amber-400 flex items-center gap-1 border border-amber-500/30">
                              <Video className="w-3 h-3" /> VIDEO
                            </span>
                          </div>
                        ) : (
                          <img 
                            src={m.url} 
                            alt={m.caption} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-2.5">
                          <span className="text-[10px] font-bold text-amber-300 uppercase">
                            {m.stage === 'before' ? 'Kondisi Awal' : m.stage === 'in_progress' ? 'Pengerjaan' : 'Hasil Akhir'}
                          </span>
                          <p className="text-[11px] text-white font-medium line-clamp-1">{m.caption}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 text-center space-y-2">
                  <Video className="w-8 h-8 text-neutral-400 dark:text-neutral-600 mx-auto" />
                  <p className="text-xs text-neutral-600 dark:text-neutral-400">
                    Dokumentasi video/foto sedang diupload oleh teknisi {(ticket.assignedTechnician || ticket.technicianName || 'Tim Teknisi LUTECH')}.
                  </p>
                </div>
              )}
            </div>

          </div>

          {/* Right Column (4 cols): Itemized Invoice, QRIS Payment, Print, WhatsApp */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Invoice & Pricing Card */}
            <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-md dark:shadow-xl space-y-5">
              
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                  <h3 className="font-heading font-bold text-neutral-950 dark:text-white text-base">Rincian Nota Biaya</h3>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank')}
                    className="p-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 text-xs flex items-center gap-1 border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                    title="Buka Nota Resmi di Tab Baru"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Tab Baru</span>
                  </button>
                  <button
                    onClick={handlePrintInvoice}
                    className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-1 shadow-sm transition-all cursor-pointer active:scale-95"
                    title="Cetak Nota Servis Resmi"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Nota</span>
                  </button>
                </div>
              </div>

              {/* Itemized Repair Items */}
              <div className="space-y-2.5 text-xs">
                {Array.isArray(ticket.repairItems) && ticket.repairItems.length > 0 ? (
                  ticket.repairItems.map((item, idx) => {
                    const qty = item.quantity && item.quantity > 1 ? item.quantity : 1;
                    const sub = (Number(item.cost) || 0) * qty;
                    return (
                      <div key={item.id || idx} className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800/80 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-semibold text-neutral-800 dark:text-neutral-200">
                            {item.name} {qty > 1 ? `(${qty}x @ Rp ${Number(item.cost || 0).toLocaleString('id-ID')})` : ''}
                          </span>
                          <span className="font-mono text-amber-600 dark:text-amber-400 font-bold shrink-0">
                            Rp {sub.toLocaleString('id-ID')}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-neutral-600 dark:text-neutral-400">
                          <span className="capitalize">{item.category === 'sparepart' ? 'Komponen / Sparepart' : item.category === 'software' ? 'Software / OS' : 'Jasa Khusus'}</span>
                          <div className="flex items-center gap-1.5">
                            {item.isPaid ? (
                              <span className="text-[9px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-300 dark:border-emerald-500/30">
                                ✓ SUDAH DIBAYAR
                              </span>
                            ) : (
                              <span className="text-[9px] font-bold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-300 dark:border-amber-500/30">
                                BELUM DIBAYAR
                              </span>
                            )}
                            <span className="text-amber-700 dark:text-amber-500 font-medium">{item.warranty || 'Garansi Resmi'}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-neutral-500 dark:text-neutral-400 text-xs italic py-2">
                    {(ticket.sparepartCost || ticket.partsFee || 0) > 0 
                      ? `Komponen pengganti: ${ticket.replacedComponents && ticket.replacedComponents.length > 0 ? ticket.replacedComponents.join(', ') : 'Penggantian part hardware'}`
                      : 'Menunggu diagnosa selesai untuk rincian part pengganti.'}
                  </p>
                )}
              </div>

              {/* Price Calculation Summary */}
              {(() => {
                const labor = Number(ticket.laborFee || ticket.serviceFee || 0);
                const parts = Number(ticket.partsFee || ticket.sparepartCost || 0);
                const total = Number(ticket.totalFee || (labor + parts) || 0);
                const items = Array.isArray(ticket.repairItems) ? ticket.repairItems : [];
                const paidParts = items.filter(it => it.isPaid === true).reduce((sum, it) => sum + (Number(it.cost) || 0) * (it.quantity || 1), 0);
                const unpaidParts = Math.max(0, parts - paidParts);
                const paid = Number(ticket.paidAmount || (ticket.paymentStatus === 'paid' ? total : 0));
                const unpaid = Math.max(0, total - paid);
                const discount = Number(ticket.discount || 0);
                const dpVal = typeof ticket.dpAmount === 'number' ? ticket.dpAmount : Math.max(0, paid - paidParts);

                return (
                  <div className="space-y-2 pt-3 border-t border-neutral-200 dark:border-neutral-800 text-xs">
                    {parts > 0 && (
                      <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                        <span>
                          Total Sparepart:
                          {paidParts > 0 && (
                            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 ml-1">
                              (Lunas: Rp {paidParts.toLocaleString('id-ID')})
                            </span>
                          )}
                        </span>
                        <span className="font-mono">Rp {parts.toLocaleString('id-ID')}</span>
                      </div>
                    )}
                    {labor > 0 && (
                      <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                        <span>Biaya Jasa Servis:</span>
                        <span className="font-mono">Rp {labor.toLocaleString('id-ID')}</span>
                      </div>
                    )}
                    {discount > 0 && (
                      <div className="flex justify-between text-amber-700 dark:text-amber-500">
                        <span>Diskon Khusus:</span>
                        <span className="font-mono">- Rp {discount.toLocaleString('id-ID')}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-neutral-950 dark:text-white font-bold text-sm pt-2 border-t border-neutral-200 dark:border-neutral-800">
                      <span>Total Estimasi Proyek:</span>
                      <span className="font-mono text-amber-600 dark:text-amber-500 text-base">
                        Rp {total.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {paid > 0 && (
                      <div className="flex justify-between text-neutral-700 dark:text-neutral-300 font-semibold pt-1">
                        <span>
                          Sudah Dibayar:
                          {dpVal > 0 && paidParts > 0 && (
                            <span className="text-[10px] text-blue-600 dark:text-blue-400 ml-1">
                              (DP Jasa Rp {dpVal.toLocaleString('id-ID')})
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">
                          Rp {paid.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}

                    <div className="flex justify-between items-center text-neutral-950 dark:text-white font-black text-sm pt-1.5 border-t border-dashed border-amber-500/40">
                      <div>
                        <span>Sisa yang Harus Dilunasi:</span>
                        {unpaid > 0 && unpaidParts === 0 && (
                          <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-normal block">
                            (Tinggal sisa jasa servis saja)
                          </span>
                        )}
                      </div>
                      <span className={`font-mono text-base ${unpaid === 0 && total > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {unpaid === 0 && total > 0 ? 'Rp 0 (LUNAS)' : `Rp ${unpaid.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                  </div>
                );
              })()}

              {/* Payment Status & Action */}
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-neutral-600 dark:text-neutral-400">Status Pembayaran:</span>
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    ticket.paymentStatus === 'paid'
                      ? 'bg-emerald-50 dark:bg-neutral-900 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/30'
                      : ticket.paymentStatus === 'pending_verification'
                        ? 'bg-amber-50 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40 animate-pulse'
                        : ticket.paymentStatus === 'down_payment'
                          ? 'bg-amber-50 dark:bg-neutral-900 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-neutral-700'
                          : 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800'
                  }`}>
                    {ticket.paymentStatus === 'paid' && 'LUNAS'}
                    {ticket.paymentStatus === 'pending_verification' && 'MENUNGGU VERIFIKASI'}
                    {ticket.paymentStatus === 'down_payment' && `DP TERBAYAR (Rp ${(Number(ticket.paidAmount) || 0).toLocaleString('id-ID')})`}
                    {(ticket.paymentStatus === 'unpaid' || (ticket.paymentStatus as string) === 'pending') && 'BELUM DIBAYAR'}
                  </span>
                </div>

                {ticket.paymentStatus === 'pending_verification' && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 space-y-1.5">
                    <div className="flex items-center gap-1.5 font-bold">
                      <Clock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                      <span>Bukti Pembayaran Sedang Diverifikasi</span>
                    </div>
                    <p className="text-[11px] text-neutral-700 dark:text-neutral-300">
                      Bukti transfer/QRIS Anda telah diterima dan sedang dicocokkan oleh kasir kami. Status akan otomatis berubah menjadi LUNAS setelah diverifikasi.
                    </p>
                    <button
                      onClick={() => handlePayment(ticket)}
                      className="text-[11px] text-amber-700 dark:text-amber-400 underline font-medium hover:text-amber-800 dark:hover:text-amber-300"
                    >
                      Unggah Ulang Bukti / Ganti Metode
                    </button>
                  </div>
                )}

                {ticket.paymentStatus !== 'paid' && ticket.paymentStatus !== 'pending_verification' && (
                  <>
                    {(ticket.totalFee || 0) > 0 ? (
                      <button
                        id="pay-ticket-qris-btn"
                        onClick={() => handlePayment(ticket)}
                        className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-md flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                      >
                        {safeCompany.enableQris ? (
                          <QrCode className="w-4 h-4 text-neutral-950" />
                        ) : (
                          <DollarSign className="w-4 h-4 text-neutral-950" />
                        )}
                        <span>{
                          (() => {
                            const total = Number(ticket.totalFee || 0);
                            const paid = Number(ticket.paidAmount || 0);
                            const unpaid = Math.max(0, total - paid);
                            if (paid > 0 && unpaid > 0) {
                              return `Bayar Sisa Tagihan (Rp ${unpaid.toLocaleString('id-ID')})`;
                            }
                            return safeCompany.enableQris ? 'Bayar via QRIS / Transfer / Xendit' : 'Bayar Tunai di Kasir / Transfer';
                          })()
                        }</span>
                      </button>
                    ) : (
                      <div className="text-center p-3 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs text-neutral-500 dark:text-neutral-400">
                        <Clock className="w-4 h-4 mx-auto mb-1 opacity-50" />
                        <span>Menunggu pengecekan teknisi untuk total tagihan.</span>
                      </div>
                    )}
                  </>
                )}

                {ticket.paymentStatus === 'paid' && (
                  <div className="text-center p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-300 dark:border-emerald-500/30 text-xs text-emerald-800 dark:text-emerald-400 font-medium">
                    <ShieldCheck className="w-4 h-4 inline-block mr-1 text-emerald-600 dark:text-emerald-400" />
                    <span>Pembayaran telah diverifikasi lunas. Nota garansi aktif!</span>
                  </div>
                )}
              </div>

              {/* WhatsApp Direct Help */}
              <div className="pt-2">
                <a
                  href={`https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20menanyakan%20progres%20tiket%20*${ticket.id}*%20atas%20nama%20*${ticket.customerName}*`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-[#0D0D0D] dark:hover:bg-[#1A1A1A] border border-neutral-300 dark:border-[#2B2B2B] hover:border-amber-500 text-neutral-800 dark:text-neutral-300 hover:text-amber-700 dark:hover:text-[#FFC107] text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC107]" />
                  <span>Hubungi Teknisi via WhatsApp</span>
                </a>
              </div>

            </div>

            {/* Warranty Badge Card */}
            <div className="p-4 rounded-xl bg-white dark:bg-[#141414] border border-amber-300 dark:border-[#FFC107]/30 text-xs text-neutral-700 dark:text-neutral-300 space-y-2 shadow-sm">
              <div className="flex items-center gap-2 font-bold text-amber-700 dark:text-[#FFC107]">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-[#FFC107]" />
                <span>Garansi Resmi LUTECH Padang</span>
              </div>
              <p className="text-neutral-600 dark:text-neutral-300 text-[11px] leading-relaxed">
                Setiap servis dan sparepart dilindungi garansi resmi LUTECH. Segel utuh dan nota digital ini berlaku sebagai bukti klaim garansi transparan tanpa ribet.
              </p>
            </div>

          </div>

        </div>
      )}

      {/* Media Preview Modal (Foto / Video / YouTube / Drive) */}
      {selectedMedia && (() => {
        const parsed = parseMediaUrl(selectedMedia);
        return (
          <div 
            onClick={() => setSelectedMedia(null)}
            className="fixed inset-0 z-50 bg-neutral-950/90 backdrop-blur-md flex items-center justify-center p-4"
          >
            <div 
              className="relative max-w-4xl w-full max-h-[90vh] overflow-hidden rounded-2xl border border-neutral-800 bg-neutral-950 shadow-2xl flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center justify-between px-4 py-3 bg-neutral-900 border-b border-neutral-800">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  {parsed.type !== 'image' ? <Video className="w-4 h-4 text-amber-500" /> : <Camera className="w-4 h-4 text-amber-500" />}
                  {parsed.type !== 'image' ? 'Video Dokumentasi Servis LUTECH' : 'Foto Dokumentasi Servis LUTECH'}
                </span>
                <div className="flex items-center gap-2">
                  <a
                    href={parsed.rawUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 text-xs font-bold transition-colors flex items-center gap-1 border border-neutral-700"
                    title="Buka / Unduh file media"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Buka Media</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedMedia(null)}
                    className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    Tutup ✕
                  </button>
                </div>
              </div>

              <div className="p-2 flex flex-col items-center justify-center bg-black max-h-[82vh] overflow-auto">
                {parsed.type === 'youtube' || parsed.type === 'drive' ? (
                  <iframe 
                    src={parsed.embedUrl} 
                    className="w-full aspect-video rounded-lg min-h-[300px] sm:min-h-[450px]" 
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                    allowFullScreen 
                  />
                ) : parsed.type === 'video' ? (
                  <div className="w-full flex flex-col items-center justify-center">
                    <video 
                      src={parsed.embedUrl} 
                      controls 
                      playsInline
                      preload="auto"
                      className="w-full max-h-[72vh] rounded-lg object-contain bg-black shadow-lg" 
                    />
                    <div className="pt-2 text-center">
                      <a 
                        href={parsed.rawUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        download
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-amber-400 text-xs font-semibold border border-neutral-700 transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Buka / Unduh Video di Tab Baru</span>
                      </a>
                    </div>
                  </div>
                ) : (
                  <img 
                    src={parsed.rawUrl} 
                    alt="Preview Dokumentasi" 
                    className="w-full h-auto object-contain max-h-[78vh] rounded-lg" 
                  />
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Xendit Payment Success Celebratory Modal */}
      {showPaymentSuccessModal && ticket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6">
          <div className="relative w-full max-w-lg bg-white dark:bg-neutral-900 border border-emerald-500/40 rounded-3xl shadow-2xl overflow-hidden my-auto p-6 sm:p-8 text-center space-y-5 animate-in zoom-in-95 duration-300">
            <button
              onClick={() => {
                setShowPaymentSuccessModal(false);
                try {
                  const url = new URL(window.location.href);
                  url.searchParams.delete('payment');
                  url.searchParams.delete('provider');
                  window.history.replaceState({}, '', url.toString());
                } catch (_) {}
              }}
              className="absolute top-4 right-4 p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-16 h-16 rounded-3xl bg-emerald-50 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-500/40 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 border border-emerald-300 dark:border-emerald-600/40 text-[11px] font-extrabold text-emerald-800 dark:text-emerald-300">
                <Sparkles className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Pembayaran Berhasil Diverifikasi!</span>
              </div>
              <h3 className="font-heading font-black text-2xl text-neutral-950 dark:text-white">
                Tagihan Servis Lunas
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400 max-w-sm mx-auto">
                Terima kasih Kak <strong className="text-neutral-900 dark:text-white">{ticket.customerName}</strong>! Pembayaran via Xendit Automated Gateway telah diverifikasi lunas oleh sistem.
              </p>
            </div>

            {/* Bill Summary Card */}
            <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs space-y-2.5 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-200 dark:border-neutral-800">
                <span className="text-neutral-500">Nomor Tiket:</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-500">{ticket.id}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Perangkat:</span>
                <span className="font-semibold text-neutral-900 dark:text-white">{ticket.deviceBrand} {ticket.deviceModel || ''}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Total Biaya:</span>
                <span className="font-mono font-extrabold text-base text-emerald-600 dark:text-emerald-400">
                  Rp {(ticket.totalFee || 0).toLocaleString('id-ID')}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Status Pembayaran:</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 text-emerald-500 font-extrabold text-[10px]">
                  ● LUNAS (PAID)
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-neutral-500">Kanal Gateway:</span>
                <span className="text-neutral-700 dark:text-neutral-300 font-medium">Xendit Official Gateway</span>
              </div>
            </div>

            {/* Action Buttons: WA to Tech, Print Invoice, Done */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleSendPaymentConfirmationToTech(ticket)}
                className="w-full py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Kirim Bukti Pembayaran ke WhatsApp Bengkel</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank')}
                  className="py-2.5 px-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-neutral-300 dark:border-neutral-700 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-500" />
                  <span>Download / Cetak Nota</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowPaymentSuccessModal(false);
                    try {
                      const url = new URL(window.location.href);
                      url.searchParams.delete('payment');
                      url.searchParams.delete('provider');
                      window.history.replaceState({}, '', url.toString());
                    } catch (_) {}
                  }}
                  className="py-2.5 px-3 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>Lihat Progres Servis</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

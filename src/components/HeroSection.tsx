import React, { useState } from 'react';
import { 
  Search, 
  ShieldCheck, 
  Video, 
  Wrench, 
  Sparkles, 
  ArrowRight, 
  Clock, 
  Star, 
  Instagram, 
  QrCode,
  Zap,
  CheckCircle,
  Award,
  Users,
  Layers
} from 'lucide-react';
import { CompanyInfo, PortfolioItem, ServiceTicket } from '../types';
import { initialCompanyInfo } from '../data/initialData';
import { LutechLogo } from './LutechLogo';
import { isVideoUrl } from '../utils/media';

interface HeroSectionProps {
  companyInfo?: CompanyInfo;
  portfolios?: PortfolioItem[];
  tickets?: ServiceTicket[];
  onOpenBooking?: () => void;
  onNavigateToBooking?: () => void;
  onSearchTicket?: (query: string) => void;
  onNavigateToTrack?: (query: string) => void;
  onOpenAiConsultant?: () => void;
  onViewPortfolio?: (portfolioId?: string) => void;
  onNavigateToPortfolio?: (portfolioId?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  companyInfo = initialCompanyInfo,
  portfolios = [],
  tickets = [],
  onOpenBooking,
  onNavigateToBooking,
  onSearchTicket,
  onNavigateToTrack,
  onOpenAiConsultant = () => {},
  onViewPortfolio,
  onNavigateToPortfolio,
}) => {
  const [ticketInput, setTicketInput] = useState('');
  const safeCompany = companyInfo || initialCompanyInfo;

  const handleBooking = onOpenBooking || onNavigateToBooking || (() => {});
  const handleSearch = onSearchTicket || onNavigateToTrack || (() => {});
  const handlePortfolio = onViewPortfolio || onNavigateToPortfolio || (() => {});

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (ticketInput.trim()) {
      handleSearch(ticketInput.trim());
    }
  };

  const latestPortfolio = portfolios.length > 0 ? portfolios[0] : null;
  const activeTicket = tickets.find(t => t.status === 'in_progress' || t.status === 'repairing' || t.status === 'diagnosing' || t.status === 'pending') || (tickets.length > 0 ? tickets[0] : null);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'received': return '📥 Diterima';
      case 'diagnosing': return '🔍 Pengecekan / Diagnosa';
      case 'waiting_approval': return '⏳ Konfirmasi Biaya';
      case 'in_progress':
      case 'repairing': return '⚙️ Sedang Dikerjakan';
      case 'waiting_part': return '⏳ Menunggu Sparepart';
      case 'qc_testing':
      case 'testing': return '🧪 Quality Control & Testing';
      case 'ready_for_pickup':
      case 'ready': return '📦 Siap Diambil';
      case 'completed': return '✅ Selesai & Bergaransi';
      case 'cancelled': return '❌ Dibatalkan';
      default: return '⚙️ Diproses';
    }
  };

  return (
    <div className="relative overflow-hidden pt-6 pb-12 sm:pb-16 lg:pt-10 lg:pb-20 border-b border-neutral-200 dark:border-[#2B2B2B] bg-white dark:bg-black">
      {/* Background Decorative Gold Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-[#FFC107]/10 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-40 right-10 w-[300px] h-[300px] bg-[#FFC107]/5 blur-[100px] rounded-full pointer-events-none -z-10" />

      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        
        {/* Main Grid: Left Content & Right Interactive Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-14 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <div className="lg:col-span-7 xl:col-span-7 space-y-5 sm:space-y-6 text-center lg:text-left">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-50 dark:bg-[#1A1A1A] border border-amber-300 dark:border-[#FFC107]/40 text-amber-800 dark:text-[#FFC107] text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#FFC107] animate-ping" />
              <span>LUTECH Service • Pusat Servis & Tracking PC / Laptop Padang</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-heading font-black text-clamp-hero tracking-tight text-neutral-950 dark:text-white leading-tight">
              Solusi Terpercaya <br className="hidden sm:inline" />
              <span className="text-amber-600 dark:text-[#FFC107]">
                Perbaikan, Perawatan & Upgrade
              </span> PC & Laptop Anda
            </h1>

            {/* Official Brand Statement with Gold Accent */}
            <div className="border-l-4 border-amber-500 pl-4 py-1 text-left bg-neutral-100 dark:bg-[#1A1A1A]/40 rounded-r-xl">
              <p className="text-neutral-800 dark:text-neutral-200 text-sm sm:text-base lg:text-lg leading-relaxed font-medium">
                {safeCompany.description}
              </p>
              <p className="text-xs text-amber-600 dark:text-[#FFC107] font-semibold mt-1">
                📍 {safeCompany.address}, {safeCompany.city}
              </p>
            </div>

            {/* Quick Ticket Tracker Search Box */}
            <div className="pt-2 max-w-xl mx-auto lg:mx-0">
              <form 
                onSubmit={handleSearchSubmit}
                className="p-1.5 rounded-2xl bg-white dark:bg-[#1A1A1A] border border-neutral-300 dark:border-[#FFC107]/40 shadow-sm dark:shadow-none flex flex-col sm:flex-row gap-2"
              >
                <div className="flex items-center gap-2 px-3 flex-1">
                  <Search className="w-5 h-5 text-amber-500 dark:text-[#FFC107] shrink-0" />
                  <input
                    id="hero-ticket-search-input"
                    type="text"
                    placeholder="Lacak nomor tiket atau No. WhatsApp Anda..."
                    value={ticketInput}
                    onChange={(e) => setTicketInput(e.target.value)}
                    className="w-full bg-transparent border-none text-neutral-900 dark:text-white placeholder-neutral-500 dark:placeholder-neutral-400 text-sm focus:outline-none py-2 font-medium"
                  />
                </div>
                <button
                  type="submit"
                  id="hero-search-ticket-btn"
                  className="px-6 py-2.5 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-black text-sm flex items-center justify-center gap-2 transition-all shrink-0 active:scale-95 shadow-none"
                >
                  <Search className="w-4 h-4 text-black" />
                  <span>Cek Status</span>
                </button>
              </form>
              {tickets.length > 0 ? (
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mt-2 text-[11px] text-neutral-600 dark:text-neutral-400">
                  <span>Tiket Terdaftar:</span>
                  {tickets.slice(0, 2).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => handleSearch(t.id)}
                      className="text-amber-600 dark:text-[#FFC107] underline hover:text-neutral-950 dark:hover:text-white font-mono font-bold"
                    >
                      {t.id}
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-neutral-600 dark:text-neutral-400 mt-2 text-center lg:text-left">
                  Status pengerjaan unit & dokumentasi foto/video dapat dicek transparan kapan saja.
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                id="hero-ecosystem-hub-btn"
                onClick={() => {
                  const el = document.getElementById('ecosystem-hub');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 text-white dark:text-neutral-950 font-black text-sm flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-[#FFC107] dark:text-amber-600" />
                <span>3 Divisi Bisnis</span>
              </button>

              <button
                id="hero-book-service-btn"
                onClick={handleBooking}
                className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-black text-sm shadow-md shadow-[#FFC107]/20 flex items-center justify-center gap-2 active:scale-95 transition-all"
              >
                <Wrench className="w-4 h-4 text-black" />
                <span>Form Booking Servis</span>
                <ArrowRight className="w-4 h-4 text-black" />
              </button>

              <button
                id="hero-view-portfolio-btn"
                onClick={() => handlePortfolio()}
                className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-white hover:bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 hover:border-amber-500/60 text-neutral-800 dark:text-neutral-200 hover:text-neutral-950 dark:hover:text-white font-semibold text-sm flex items-center justify-center gap-2 transition-all group shadow-sm"
              >
                <Instagram className="w-4 h-4 text-pink-600 dark:text-neutral-400 group-hover:scale-110 transition-transform" />
                <span>Video Reels</span>
              </button>

              <button
                id="hero-ai-consult-btn"
                onClick={onOpenAiConsultant}
                className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-amber-50 dark:bg-[#1A1A1A] border border-amber-300 dark:border-[#FFC107]/30 hover:bg-amber-100 dark:hover:bg-[#2B2B2B] text-amber-800 dark:text-[#FFC107] font-semibold text-sm flex items-center justify-center gap-2 transition-all shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-amber-600 dark:text-[#FFC107] animate-pulse" />
                <span>Diagnosa AI</span>
              </button>
            </div>

          </div>

          {/* Right Column: Live Workshop Preview & Instagram Highlight */}
          <div className="lg:col-span-5 xl:col-span-5">
            <div className="relative rounded-2xl bg-white dark:bg-[#141414] border border-neutral-200 dark:border-[#2B2B2B] p-4 sm:p-6 shadow-md dark:shadow-2xl space-y-4 sm:space-y-5">
              
              {/* Top Card Header with LUTECH Logo */}
              <div className="flex items-center justify-between border-b border-neutral-200 dark:border-[#2B2B2B] pb-4">
                <div className="flex items-center gap-3">
                  <LutechLogo size="sm" showSubtitle={false} />
                  <div>
                    <h3 className="font-heading font-bold text-neutral-900 dark:text-white text-sm">Workshop LUTECH Padang</h3>
                    <p className="text-[11px] text-amber-600 dark:text-amber-500 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 inline-block animate-pulse" /> Buka & Siap Menerima Servis
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-amber-50 dark:bg-[#FFC107]/10 border border-amber-200 dark:border-[#FFC107]/30 px-2 py-1 rounded-lg text-amber-800 dark:text-[#FFC107] text-xs font-bold">
                  <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                  <span>4.9 / 5.0</span>
                </div>
              </div>

              {/* Instagram Reel Spotlight / Workshop Highlight */}
              <div 
                role="button"
                tabIndex={0}
                onClick={() => handlePortfolio(latestPortfolio?.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handlePortfolio(latestPortfolio?.id);
                  }
                }}
                className="relative rounded-xl overflow-hidden group cursor-pointer border border-neutral-200 dark:border-[#2B2B2B] aspect-video bg-neutral-100 dark:bg-[#0D0D0D] focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
              >
                {(() => {
                  const isVideo = latestPortfolio && (latestPortfolio.mediaType === 'video' || isVideoUrl(latestPortfolio.mediaUrl) || isVideoUrl(latestPortfolio.thumbnailUrl));
                  const videoSrc = latestPortfolio ? (isVideoUrl(latestPortfolio.mediaUrl) ? latestPortfolio.mediaUrl : (isVideoUrl(latestPortfolio.thumbnailUrl) ? latestPortfolio.thumbnailUrl : (latestPortfolio.mediaType === 'video' ? latestPortfolio.mediaUrl : ''))) : '';
                  const posterImg = latestPortfolio && !isVideoUrl(latestPortfolio.thumbnailUrl) ? latestPortfolio.thumbnailUrl : undefined;

                  if (isVideo && videoSrc) {
                    return (
                      <video 
                        src={videoSrc}
                        poster={posterImg}
                        muted
                        playsInline
                        preload="metadata"
                        loop
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                      />
                    );
                  }

                  return (
                    <img 
                      src={latestPortfolio?.thumbnailUrl || "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop"} 
                      alt={latestPortfolio?.title || "Workshop LUTECH Padang"}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop";
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                    />
                  );
                })()}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-900/90 border border-neutral-700 text-white flex items-center gap-1">
                      <Instagram className="w-3 h-3 text-pink-400" />
                      {latestPortfolio ? 'REELS TERBARU' : 'INSTAGRAM RESMI'}
                    </span>
                    <span className="text-[11px] text-neutral-200 font-semibold">{safeCompany.instagramHandle}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-[#FFC107] transition-colors line-clamp-1">
                    {latestPortfolio ? latestPortfolio.title : `Workshop Servis & Upgrade Terpercaya`}
                  </h4>
                  <p className="text-xs text-neutral-200 line-clamp-1">
                    {latestPortfolio ? latestPortfolio.solution : `Transparansi video pengerjaan reparasi motherboard, ganti LCD, & rakit PC di Padang.`}
                  </p>
                </div>
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/70 border border-[#FFC107]/40 backdrop-blur-md flex items-center justify-center text-[#FFC107] group-hover:bg-[#FFC107] group-hover:text-black transition-colors">
                  <Video className="w-4 h-4" />
                </div>
              </div>

              {/* Live Tracking Showcase Pill */}
              {activeTicket ? (
                <div 
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (activeTicket?.id) {
                      handleSearch(activeTicket.id);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (activeTicket?.id) {
                        handleSearch(activeTicket.id);
                      }
                    }
                  }}
                  className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-[#2B2B2B] hover:border-amber-500/40 cursor-pointer space-y-2 transition-colors focus:outline-none focus:ring-2 focus:ring-[#FFC107]"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-400 font-mono font-semibold">Tiket: {activeTicket.id}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 dark:bg-[#FFC107]/10 text-amber-800 dark:text-[#FFC107] border border-amber-300 dark:border-[#FFC107]/30 font-bold text-[11px]">
                      {getStatusLabel(activeTicket.status)}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs text-neutral-800 dark:text-neutral-200">
                      <span className="truncate max-w-[200px] font-medium">{activeTicket.deviceBrand || activeTicket.deviceModel} - {activeTicket.serviceCategory}</span>
                      <span className="font-bold text-amber-600 dark:text-[#FFC107]">Lihat Detail →</span>
                    </div>
                    <div className="w-full h-1.5 bg-neutral-200 dark:bg-[#2B2B2B] rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 to-[#FFC107] rounded-full" 
                        style={{ width: activeTicket.status === 'completed' ? '100%' : (activeTicket.status === 'ready_for_pickup' || (activeTicket.status as string) === 'ready') ? '90%' : (activeTicket.status === 'testing' || activeTicket.status === 'qc_testing') ? '80%' : (activeTicket.status === 'in_progress' || activeTicket.status === 'repairing') ? '65%' : '35%' }}
                      />
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-[#2B2B2B] space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-800 dark:text-neutral-300 font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-[#FFC107]" />
                      <span>Pelacakan Transparan & Bergaransi</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700 font-medium text-[10px]">
                      Real-time
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Setiap unit servis didaftarkan ke sistem dengan nomor tiket unik & dokumentasi foto/video teknisi.
                  </p>
                </div>
              )}

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-[#2B2B2B]">
                  <p className="font-heading font-extrabold text-amber-600 dark:text-[#FFC107] text-lg sm:text-xl">
                    {safeCompany.handledUnitsText || '1.500+'}
                  </p>
                  <p className="text-[10px] text-neutral-600 dark:text-neutral-400 font-medium">Unit Tertangani</p>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-[#2B2B2B]">
                  <p className="font-heading font-extrabold text-neutral-900 dark:text-white text-lg sm:text-xl">
                    {safeCompany.maxWarrantyText || '90 Hari'}
                  </p>
                  <p className="text-[10px] text-neutral-600 dark:text-neutral-400 font-medium">Maks Garansi</p>
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-[#1A1A1A] border border-neutral-200 dark:border-[#2B2B2B]">
                  <p className="font-heading font-extrabold text-amber-600 dark:text-amber-500 text-lg sm:text-xl">
                    {safeCompany.transparencyText || '100%'}
                  </p>
                  <p className="text-[10px] text-neutral-600 dark:text-neutral-400 font-medium">Video Transparan</p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* 4 Brand Values Banner as shown in Brand Identity: BERGARANSI, CEPAT, PROFESIONAL, TERPERCAYA */}
        <div className="mt-12 pt-8 border-t border-neutral-200 dark:border-[#2B2B2B]">
          <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-[#141414] border border-neutral-200 dark:border-[#2B2B2B] shadow-sm dark:shadow-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              
              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#FFC107]/10 border border-amber-200 dark:border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-amber-600 dark:text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-neutral-900 dark:text-white tracking-wide uppercase">BERGARANSI</h4>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">Jaminan sparepart & servis</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#FFC107]/10 border border-amber-200 dark:border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-amber-600 dark:text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-neutral-900 dark:text-white tracking-wide uppercase">CEPAT</h4>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">Pengerjaan tepat waktu</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#FFC107]/10 border border-amber-200 dark:border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-amber-600 dark:text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-neutral-900 dark:text-white tracking-wide uppercase">PROFESIONAL</h4>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">Teknisi ahli & alat modern</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#FFC107]/10 border border-amber-200 dark:border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-5 h-5 text-amber-600 dark:text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-neutral-900 dark:text-white tracking-wide uppercase">TERPERCAYA</h4>
                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400">Transparan dokumentasi video</p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

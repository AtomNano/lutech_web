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
  Users
} from 'lucide-react';
import { CompanyInfo } from '../types';
import { initialCompanyInfo } from '../data/initialData';
import { LutechLogo } from './LutechLogo';

interface HeroSectionProps {
  companyInfo?: CompanyInfo;
  onOpenBooking?: () => void;
  onNavigateToBooking?: () => void;
  onSearchTicket?: (query: string) => void;
  onNavigateToTrack?: (query: string) => void;
  onOpenAiConsultant?: () => void;
  onViewPortfolio?: () => void;
  onNavigateToPortfolio?: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  companyInfo = initialCompanyInfo,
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

  return (
    <div className="relative overflow-hidden pt-6 pb-14 lg:pt-10 lg:pb-20 border-b border-[#2B2B2B] bg-black">
      {/* Background Decorative Gold Glows */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[650px] h-[350px] bg-[#FFC107]/10 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-40 right-10 w-[300px] h-[300px] bg-[#FFC107]/5 blur-[100px] rounded-full pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main Grid: Left Content & Right Interactive Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A1A] border border-[#FFC107]/40 text-[#FFC107] text-xs font-semibold shadow-sm">
              <span className="w-2 h-2 rounded-full bg-[#FFC107] animate-ping" />
              <span>Pusat Servis & Solusi PC / Laptop Terbaik di Padang</span>
            </div>

            {/* Main Headline */}
            <h1 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white leading-tight">
              Solusi Terpercaya <br className="hidden sm:inline" />
              <span className="text-[#FFC107]">
                Perbaikan, Perawatan & Upgrade
              </span> PC & Laptop Anda
            </h1>

            {/* Official Brand Statement with Gold Accent */}
            <div className="border-l-4 border-[#FFC107] pl-4 py-1 text-left bg-[#1A1A1A]/40 rounded-r-xl">
              <p className="text-slate-200 text-base sm:text-lg leading-relaxed font-medium">
                {safeCompany.description}
              </p>
              <p className="text-xs text-[#FFC107] font-semibold mt-1">
                📍 {safeCompany.address}, {safeCompany.city}
              </p>
            </div>

            {/* Quick Ticket Tracker Search Box */}
            <div className="pt-2 max-w-xl mx-auto lg:mx-0">
              <form 
                onSubmit={handleSearchSubmit}
                className="p-1.5 rounded-2xl bg-[#1A1A1A] border border-[#FFC107]/40 shadow-xl shadow-black/60 flex flex-col sm:flex-row gap-2"
              >
                <div className="flex items-center gap-2 px-3 flex-1">
                  <Search className="w-5 h-5 text-[#FFC107] shrink-0" />
                  <input
                    id="hero-ticket-search-input"
                    type="text"
                    placeholder="Lacak tiket servis Anda (contoh: LTK-202608-8821 atau No. HP)..."
                    value={ticketInput}
                    onChange={(e) => setTicketInput(e.target.value)}
                    className="w-full bg-transparent border-none text-white placeholder-slate-400 text-sm focus:outline-none py-2 font-medium"
                  />
                </div>
                <button
                  type="submit"
                  id="hero-search-ticket-btn"
                  className="px-6 py-2.5 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-black text-sm flex items-center justify-center gap-2 transition-all shrink-0 active:scale-95 shadow-md"
                >
                  <Search className="w-4 h-4 text-black" />
                  <span>Cek Status</span>
                </button>
              </form>
              <div className="flex items-center justify-center lg:justify-start gap-4 mt-2 text-[11px] text-slate-400">
                <span>Contoh Tiket Demo: <button type="button" onClick={() => handleSearch('LTK-202608-8821')} className="text-[#FFC107] underline hover:text-white font-mono">LTK-202608-8821</button></span>
                <span>•</span>
                <span><button type="button" onClick={() => handleSearch('LTK-202608-8794')} className="text-[#FFC107] underline hover:text-white font-mono">LTK-202608-8794</button></span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <button
                id="hero-book-service-btn"
                onClick={handleBooking}
                className="px-6 py-3.5 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-black text-base shadow-lg shadow-[#FFC107]/20 flex items-center gap-2 active:scale-95 transition-all"
              >
                <Wrench className="w-5 h-5 text-black" />
                <span>Form Booking Servis</span>
                <ArrowRight className="w-4 h-4 text-black" />
              </button>

              <button
                id="hero-view-portfolio-btn"
                onClick={handlePortfolio}
                className="px-5 py-3.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-amber-500/60 text-neutral-200 hover:text-white font-semibold text-sm flex items-center gap-2 transition-all group"
              >
                <Instagram className="w-4 h-4 text-neutral-400 group-hover:scale-110 transition-transform" />
                <span>Video Pengerjaan ({safeCompany.instagramHandle})</span>
              </button>

              <button
                id="hero-ai-consult-btn"
                onClick={onOpenAiConsultant}
                className="px-4 py-3.5 rounded-xl bg-[#1A1A1A] border border-[#FFC107]/30 hover:bg-[#2B2B2B] text-[#FFC107] font-semibold text-sm flex items-center gap-2 transition-all"
              >
                <Sparkles className="w-4 h-4 text-[#FFC107] animate-pulse" />
                <span>Diagnosa AI</span>
              </button>
            </div>

          </div>

          {/* Right Column: Live Workshop Preview & Instagram Highlight */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl bg-[#141414] border border-[#2B2B2B] p-6 shadow-2xl space-y-5">
              
              {/* Top Card Header with LUTECH Logo */}
              <div className="flex items-center justify-between border-b border-[#2B2B2B] pb-4">
                <div className="flex items-center gap-3">
                  <LutechLogo size="sm" showSubtitle={false} />
                  <div>
                    <h3 className="font-heading font-bold text-white text-sm">Workshop LUTECH Padang</h3>
                    <p className="text-[11px] text-amber-500 font-semibold flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-amber-500 inline-block animate-pulse" /> Buka & Siap Menerima Servis
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-[#FFC107]/10 border border-[#FFC107]/30 px-2 py-1 rounded-lg text-[#FFC107] text-xs font-bold">
                  <Star className="w-3 h-3 fill-[#FFC107] text-[#FFC107]" />
                  <span>4.9 / 5.0</span>
                </div>
              </div>

              {/* Instagram Reel Spotlight Mock */}
              <div 
                onClick={handlePortfolio}
                className="relative rounded-xl overflow-hidden group cursor-pointer border border-[#2B2B2B] aspect-video bg-[#0D0D0D]"
              >
                <img 
                  src="https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop" 
                  alt="Servis Motherboard LUTECH Padang"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D0D] via-[#0D0D0D]/50 to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-neutral-800 border border-neutral-700 text-neutral-200 flex items-center gap-1">
                      <Instagram className="w-3 h-3 text-neutral-400" />
                      REELS TERBARU
                    </span>
                    <span className="text-[11px] text-neutral-300 font-semibold">{safeCompany.instagramHandle}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white group-hover:text-[#FFC107] transition-colors line-clamp-1">
                    Restorasi Asus TUF Mati Total Kena Air Es ⚡
                  </h4>
                  <p className="text-xs text-slate-300 line-clamp-1">
                    Diagnosa jalur short IC & hemat jutaan rupiah dibanding ganti board!
                  </p>
                </div>
                <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#0D0D0D]/80 border border-[#FFC107]/40 backdrop-blur-md flex items-center justify-center text-[#FFC107] group-hover:bg-[#FFC107] group-hover:text-black transition-colors">
                  <Video className="w-4 h-4" />
                </div>
              </div>

              {/* Live Tracking Showcase Pill */}
              <div className="p-3.5 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400 font-mono font-semibold">Tiket: LTK-202608-8821</span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FFC107]/10 text-[#FFC107] border border-[#FFC107]/30 font-bold text-[11px]">
                    ⚙️ Sedang Dikerjakan
                  </span>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-200">
                    <span>Asus ROG Strix - Ganti IC Power 19V</span>
                    <span className="font-bold text-[#FFC107]">Progres 75%</span>
                  </div>
                  {/* Progress bar in Gold */}
                  <div className="w-full h-1.5 bg-[#2B2B2B] rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-[#FFC107] to-amber-500 w-3/4 rounded-full" />
                  </div>
                </div>
              </div>

              {/* Stats Row */}
              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="p-2.5 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B]">
                  <p className="font-heading font-extrabold text-[#FFC107] text-lg sm:text-xl">1.500+</p>
                  <p className="text-[10px] text-slate-400 font-medium">Unit Tertangani</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B]">
                  <p className="font-heading font-extrabold text-white text-lg sm:text-xl">90 Hari</p>
                  <p className="text-[10px] text-slate-400 font-medium">Maks Garansi</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B]">
                  <p className="font-heading font-extrabold text-amber-500 text-lg sm:text-xl">100%</p>
                  <p className="text-[10px] text-neutral-400 font-medium">Video Transparan</p>
                </div>
              </div>

            </div>
          </div>

        </div>

        {/* 4 Brand Values Banner as shown in Brand Identity: BERGARANSI, CEPAT, PROFESIONAL, TERPERCAYA */}
        <div className="mt-12 pt-8 border-t border-[#2B2B2B]">
          <div className="p-4 sm:p-6 rounded-2xl bg-[#141414] border border-[#2B2B2B] shadow-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              
              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-white tracking-wide uppercase">BERGARANSI</h4>
                  <p className="text-[11px] text-slate-400">Jaminan sparepart & servis</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <Zap className="w-5 h-5 text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-white tracking-wide uppercase">CEPAT</h4>
                  <p className="text-[11px] text-slate-400">Pengerjaan tepat waktu</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5 text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-white tracking-wide uppercase">PROFESIONAL</h4>
                  <p className="text-[11px] text-slate-400">Teknisi ahli & alat modern</p>
                </div>
              </div>

              <div className="flex items-center gap-3 p-2">
                <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center shrink-0">
                  <CheckCircle className="w-5 h-5 text-[#FFC107]" />
                </div>
                <div>
                  <h4 className="font-heading font-black text-sm text-white tracking-wide uppercase">TERPERCAYA</h4>
                  <p className="text-[11px] text-slate-400">Transparan dokumentasi video</p>
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

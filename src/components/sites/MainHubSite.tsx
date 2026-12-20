import React, { useState } from 'react';
import {
  Wrench,
  Cpu,
  Code2,
  ArrowRight,
  ArrowUpRight,
  Search,
  MapPin,
  PhoneCall,
  Terminal,
  Activity,
  Globe,
  LogIn,
  LayoutDashboard,
  Menu,
  X,
  ShieldCheck,
  Layers,
  Zap,
} from 'lucide-react';
import { CompanyInfo, StaffUser } from '../../types';
import { LutechLogo } from '../LutechLogo';
import { ThemeToggle } from '../ThemeToggle';
import { SiteKey, navigateToSite, SITE_META } from '../../utils/siteRouter';

interface MainHubSiteProps {
  companyInfo: CompanyInfo;
  activeTicketsCount: number;
  isAdminAuthenticated: boolean;
  currentStaffUser: StaffUser | null;
  onSwitchSite: (site: SiteKey) => void;
  onQuickTrackTicket: (ticketId: string) => void;
  onOpenAdmin: () => void;
}

export const MainHubSite: React.FC<MainHubSiteProps> = ({
  companyInfo,
  activeTicketsCount,
  isAdminAuthenticated,
  currentStaffUser,
  onSwitchSite,
  onQuickTrackTicket,
  onOpenAdmin,
}) => {
  const [quickTicket, setQuickTicket] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleEnterDivision = (target: SiteKey) => {
    navigateToSite(target, onSwitchSite);
  };

  const handleQuickTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickTicket.trim()) {
      onQuickTrackTicket(quickTicket.trim());
    }
  };

  const whatsappNum = companyInfo.whatsapp || '6282284992910';

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F5F5F2] dark:bg-[#0E0E10] text-neutral-900 dark:text-[#E5E1E4] antialiased selection:bg-[#FFB800] selection:text-black transition-colors"
      style={{ fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Swiss Industrial Fixed Header */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-[#0E0E10]/95 backdrop-blur-md border-b border-neutral-200 dark:border-[#242429]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Left: Brand + Coordinates */}
          <div className="flex items-center gap-4">
            <div
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="cursor-pointer flex items-center gap-2.5 shrink-0"
            >
              <LutechLogo size="sm" showSubtitle={false} />
            </div>
            <div className="hidden xl:flex items-center gap-2 px-2.5 py-1 bg-neutral-100 dark:bg-[#1C1B1D] border border-neutral-200 dark:border-[#2A2A2E] text-[11px] font-mono text-neutral-600 dark:text-[#A9A49D]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4CD7F6] animate-pulse" />
              <span>MAIN HUB // 0.9416° S, 100.3702° E</span>
            </div>
          </div>

          {/* Center: Numbered Division Navigation */}
          <nav className="hidden md:flex items-center gap-6 font-mono text-xs tracking-wider">
            <button
              onClick={() => handleEnterDivision('service')}
              className="text-neutral-600 dark:text-[#B5AEA4] hover:text-amber-600 dark:hover:text-[#FFB800] transition-colors cursor-pointer"
            >
              01 SERVICE
            </button>
            <button
              onClick={() => handleEnterDivision('iot')}
              className="text-neutral-600 dark:text-[#B5AEA4] hover:text-cyan-600 dark:hover:text-[#4CD7F6] transition-colors cursor-pointer"
            >
              02 IOT
            </button>
            <button
              onClick={() => handleEnterDivision('code')}
              className="text-neutral-600 dark:text-[#B5AEA4] hover:text-violet-600 dark:hover:text-[#D0BCFF] transition-colors cursor-pointer"
            >
              03 CODE
            </button>
            <a
              href="#manifesto"
              className="text-neutral-600 dark:text-[#B5AEA4] hover:text-neutral-950 dark:hover:text-white transition-colors"
            >
              MANIFESTO
            </a>
          </nav>

          {/* Right: Operational Status + Staff Portal + CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-neutral-100 dark:bg-[#1C1B1D] border border-neutral-200 dark:border-[#2A2A2E] font-mono text-[11px] text-neutral-600 dark:text-[#A9A49D]">
              <span className="text-[#FFB800]">●</span>
              <span>WORKSHOP OPEN [09:00 - 21:00 WIB]</span>
            </div>
            <ThemeToggle size="sm" />
            <button
              onClick={onOpenAdmin}
              className="px-3 py-1.5 font-mono text-xs text-neutral-700 dark:text-[#CFC8BE] hover:text-neutral-950 dark:hover:text-white border border-neutral-300 dark:border-[#2E2E34] bg-white dark:bg-[#18181B] flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {isAdminAuthenticated ? <LayoutDashboard className="w-3.5 h-3.5 text-[#FFB800]" /> : <LogIn className="w-3.5 h-3.5" />}
              <span>{isAdminAuthenticated ? (currentStaffUser?.name.split(' ')[0] || 'Admin') : 'Staff Portal'}</span>
            </button>
            <a
              href={`https://wa.me/${whatsappNum}?text=Halo%20LUTECH,%20saya%20ingin%20konsultasi%20layanan%20LUTECH`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-1.5 bg-[#FFB800] hover:bg-[#FFCA3A] text-black font-bold text-xs tracking-wide uppercase transition-colors"
            >
              Hubungi Kami
            </a>
          </div>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle size="sm" />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border border-neutral-300 dark:border-[#2E2E34] bg-white dark:bg-[#1C1B1D]"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#FFB800]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-[#131315] border-t border-neutral-200 dark:border-[#242429] px-4 py-4 space-y-2 font-mono text-xs">
            <button
              onClick={() => { setMobileMenuOpen(false); handleEnterDivision('service'); }}
              className="w-full flex items-center justify-between px-3.5 py-3 bg-neutral-100 dark:bg-[#1C1B1D] border-l-2 border-[#FFB800] font-bold"
            >
              <span>01 // LUTECH SERVICE</span>
              <ArrowUpRight className="w-4 h-4 text-[#FFB800]" />
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); handleEnterDivision('iot'); }}
              className="w-full flex items-center justify-between px-3.5 py-3 bg-neutral-100 dark:bg-[#1C1B1D] border-l-2 border-[#4CD7F6] font-bold"
            >
              <span>02 // LUTECH IOT</span>
              <ArrowUpRight className="w-4 h-4 text-[#4CD7F6]" />
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); handleEnterDivision('code'); }}
              className="w-full flex items-center justify-between px-3.5 py-3 bg-neutral-100 dark:bg-[#1C1B1D] border-l-2 border-[#A078FF] font-bold"
            >
              <span>03 // LUTECH CODE</span>
              <ArrowUpRight className="w-4 h-4 text-[#A078FF]" />
            </button>
            <button
              onClick={() => { setMobileMenuOpen(false); onOpenAdmin(); }}
              className="w-full py-2.5 border border-neutral-300 dark:border-[#2E2E34] text-center font-bold"
            >
              {isAdminAuthenticated ? 'BUKA ADMIN DASHBOARD' : 'PORTAL STAF & ADMIN'}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ==================== HERO MATRIX: 12-COLUMN TELEMETRY GRID ==================== */}
        <section className="w-full border-b border-neutral-200 dark:border-[#242429]">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
              {/* Left 7 Cols: Editorial Headline + Command Bar + Telemetry Stats */}
              <div className="lg:col-span-7 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  {/* Micro Telemetry Node Strip */}
                  <div className="inline-flex flex-wrap items-center gap-2 px-3 py-1 bg-neutral-200/70 dark:bg-[#1C1B1D] border border-neutral-300 dark:border-[#2C2B30] font-mono text-[11px] text-neutral-700 dark:text-[#B5AEA4]">
                    <span className="w-1.5 h-1.5 bg-[#FFB800] animate-pulse" />
                    <span className="text-amber-700 dark:text-[#FFB800] font-semibold">[SYS.NODE // HUB-PDG-01]</span>
                    <span className="opacity-40">/</span>
                    <span className="tracking-widest">STATUS: OPERATIONAL</span>
                    <span className="opacity-40">/</span>
                    <span className="text-cyan-700 dark:text-[#4CD7F6]">3 DIVISIONS LIVE</span>
                  </div>

                  {/* Oversized Space Grotesk Uppercase Headline */}
                  <h1 className="font-bold text-3xl sm:text-5xl lg:text-[3.35rem] leading-[1.06] tracking-[-0.035em] text-neutral-950 dark:text-[#F4F4F0] uppercase">
                    Satu Ekosistem Teknologi untuk{' '}
                    <span className="text-amber-600 dark:text-[#FFB800]">Hardware</span>,{' '}
                    <span className="text-cyan-600 dark:text-[#4CD7F6]">IoT</span> &amp;{' '}
                    <span className="text-violet-600 dark:text-[#CFB6FF]">Software</span>.
                  </h1>

                  <p className="text-sm sm:text-base text-neutral-600 dark:text-[#B8B2A8] max-w-2xl leading-relaxed">
                    Sentral rekayasa teknologi di Padang, Sumatera Barat. Menyatukan laboratorium reparasi komputer presisi, riset mikrokontroler embedded IoT, dan software house modern dalam satu infrastruktur terpadu.
                  </p>
                </div>

                {/* Command-Bar Quick Ticket Tracker */}
                <div className="bg-white dark:bg-[#18181B] border border-neutral-300 dark:border-[#2B2B31] p-4 space-y-3">
                  <div className="flex items-center justify-between font-mono text-[11px] text-neutral-500 dark:text-[#9E9890]">
                    <span className="flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-[#FFB800]" />
                      <span>TELEMETRY SEARCH &amp; TICKET DISPATCH</span>
                    </span>
                    <span>PROTO_V4.2</span>
                  </div>

                  <form onSubmit={handleQuickTrackSubmit} className="flex flex-col sm:flex-row items-stretch gap-2">
                    <div className="relative flex-1 bg-neutral-100 dark:bg-[#0E0E10] border border-neutral-300 dark:border-[#2B2B31] flex items-center px-3 py-2.5">
                      <Search className="w-4 h-4 text-neutral-500 mr-2 shrink-0" />
                      <input
                        type="text"
                        value={quickTicket}
                        onChange={(e) => setQuickTicket(e.target.value)}
                        placeholder="Masukkan ID Tiket Servis atau No. WhatsApp (cth: LT-2026)..."
                        className="w-full bg-transparent font-mono text-xs sm:text-sm text-neutral-900 dark:text-white placeholder-neutral-500 focus:outline-none"
                      />
                      <span className="w-1.5 h-4 bg-[#FFB800] animate-pulse ml-1 shrink-0" />
                    </div>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#FFB800] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
                    >
                      <span>Lacak Status</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    <span className="text-neutral-500">AKSES CEPAT:</span>
                    <button
                      type="button"
                      onClick={() => handleEnterDivision('service')}
                      className="px-2 py-0.5 bg-neutral-100 dark:bg-[#232226] text-amber-700 dark:text-[#FFB800] hover:opacity-80 cursor-pointer"
                    >
                      [01] Booking Servis
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEnterDivision('iot')}
                      className="px-2 py-0.5 bg-neutral-100 dark:bg-[#232226] text-cyan-700 dark:text-[#4CD7F6] hover:opacity-80 cursor-pointer"
                    >
                      [02] Order TA IoT
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEnterDivision('code')}
                      className="px-2 py-0.5 bg-neutral-100 dark:bg-[#232226] text-violet-700 dark:text-[#CFB6FF] hover:opacity-80 cursor-pointer"
                    >
                      [03] Buat Website/App
                    </button>
                  </div>
                </div>

                {/* Triple Telemetry Stat Block */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="bg-white dark:bg-[#18181B] border border-neutral-200 dark:border-[#26262B] p-4 space-y-1">
                    <div className="font-mono text-[10px] text-amber-600 dark:text-[#FFB800] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#FFB800]" />
                      <span>METRIC // HARDWARE</span>
                    </div>
                    <div className="font-bold text-2xl sm:text-3xl tracking-tight text-neutral-950 dark:text-white">
                      {companyInfo.handledUnitsText || '1.500+'}
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-[#9E9890]">Unit PC &amp; Laptop Ditangani</div>
                  </div>

                  <div className="bg-white dark:bg-[#18181B] border border-neutral-200 dark:border-[#26262B] p-4 space-y-1">
                    <div className="font-mono text-[10px] text-cyan-600 dark:text-[#4CD7F6] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#4CD7F6]" />
                      <span>METRIC // EMBEDDED</span>
                    </div>
                    <div className="font-bold text-2xl sm:text-3xl tracking-tight text-neutral-950 dark:text-white">
                      ESP32 / Pi
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-[#9E9890]">Lab Riset, Sensor &amp; Tugas Akhir</div>
                  </div>

                  <div className="bg-white dark:bg-[#18181B] border border-neutral-200 dark:border-[#26262B] p-4 space-y-1">
                    <div className="font-mono text-[10px] text-violet-600 dark:text-[#CFB6FF] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 bg-[#CFB6FF]" />
                      <span>METRIC // CLOUD INST</span>
                    </div>
                    <div className="font-bold text-2xl sm:text-3xl tracking-tight text-neutral-950 dark:text-white">
                      99.9%
                    </div>
                    <div className="text-xs text-neutral-500 dark:text-[#9E9890]">Web App, POS &amp; Cloud Systems</div>
                  </div>
                </div>
              </div>

              {/* Right 5 Cols: Live Padang Workshop Telemetry Deck (Clean, no fake camera box) */}
              <div className="lg:col-span-5 flex flex-col justify-center gap-4">
                <div className="bg-white dark:bg-[#18181B] border border-neutral-300 dark:border-[#2B2B31] p-5 sm:p-6 space-y-4">
                  <div className="flex items-center justify-between font-mono text-[11px] pb-3 border-b border-neutral-200 dark:border-[#26262B]">
                    <span className="flex items-center gap-1.5 text-neutral-900 dark:text-white font-semibold">
                      <Activity className="w-3.5 h-3.5 text-[#FFB800]" />
                      <span>LIVE LAB TELEMETRY • WORKSHOP PADANG</span>
                    </span>
                    <span className="text-amber-600 dark:text-[#FFB800] font-bold">PDG-NODE</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono">
                    <div className="bg-neutral-100 dark:bg-[#111114] p-3.5 border border-neutral-200 dark:border-[#242429]">
                      <div className="text-[10px] text-neutral-500">GEO COORDINATES</div>
                      <div className="text-xs text-neutral-900 dark:text-white font-semibold mt-1">0.9416° S, 100.3702° E</div>
                      <div className="text-[10px] text-amber-600 dark:text-[#FFB800] mt-0.5">{companyInfo.city || 'Padang, Sumbar'}</div>
                    </div>
                    <div className="bg-neutral-100 dark:bg-[#111114] p-3.5 border border-neutral-200 dark:border-[#242429]">
                      <div className="text-[10px] text-neutral-500">JAM OPERASIONAL</div>
                      <div className="text-xs text-neutral-900 dark:text-white font-semibold mt-1">Senin - Sabtu: 09.00 - 21.00</div>
                      <div className="text-[10px] text-amber-600 dark:text-[#FFB800] mt-0.5">Walk-in &amp; Pick-up Ready</div>
                    </div>
                    <div className="bg-neutral-100 dark:bg-[#111114] p-3.5 border border-neutral-200 dark:border-[#242429]">
                      <div className="text-[10px] text-neutral-500">TIKET AKTIF</div>
                      <div className="text-xl font-bold text-amber-600 dark:text-[#FFB800] mt-1">{activeTicketsCount} UNIT</div>
                      <div className="text-[10px] text-neutral-500">Dalam Antrean / Pengerjaan</div>
                    </div>
                    <div className="bg-neutral-100 dark:bg-[#111114] p-3.5 border border-neutral-200 dark:border-[#242429]">
                      <div className="text-[10px] text-neutral-500">GARANSI RESMI</div>
                      <div className="text-xl font-bold text-amber-600 dark:text-[#FFB800] mt-1">{companyInfo.maxWarrantyText || '90 HARI'}</div>
                      <div className="text-[10px] text-neutral-500">Nota Digital &amp; QRIS</div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-200 dark:border-[#26262B] flex items-center justify-between font-mono text-[11px] text-neutral-500">
                    <span>STATUS EKOSISTEM:</span>
                    <span className="text-amber-600 dark:text-[#FFB800] font-bold">● 3 DIVISI ONLINE</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== ASYMMETRIC HORIZONTAL DIVISION DIRECTORY ==================== */}
        <section className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-[#242429]">
            <div>
              <div className="font-mono text-[11px] text-neutral-500 dark:text-[#9E9890] flex items-center gap-2">
                <span className="w-2 h-2 bg-neutral-900 dark:bg-white" />
                <span>THREE DEDICATED ARCHITECTURAL PLATFORMS</span>
              </div>
              <h2 className="font-bold text-2xl sm:text-3xl tracking-tight uppercase text-neutral-950 dark:text-white mt-1">
                Direktori Divisi Rekayasa Lutech
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#A9A49D] max-w-md">
              Setiap divisi memiliki website khusus dengan katalog, alur pemesanan, dan tim spesialis tersendiri. Klik untuk masuk.
            </p>
          </div>

          {/* DIVISION 01: LUTECH SERVICE */}
          <div
            onClick={() => handleEnterDivision('service')}
            className="group w-full bg-white dark:bg-[#161619] border border-neutral-300 dark:border-[#26262C] hover:border-[#FFB800] p-6 lg:p-8 transition-all cursor-pointer"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-0.5 bg-[#FFB800] text-black font-mono text-xs font-bold">
                    DIVISION // 01
                  </span>
                  <span className="font-mono text-xs text-amber-700 dark:text-[#FFB800]">
                    service.luthfiserver.site
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-bold text-2xl sm:text-4xl tracking-tight uppercase text-neutral-950 dark:text-white">
                    Lutech Service
                  </h3>
                  <span className="hidden sm:inline font-mono text-xs text-neutral-500">— Hardware Repair &amp; Live Tracking</span>
                </div>
                <p className="text-sm text-neutral-600 dark:text-[#B5AEA4] max-w-2xl leading-relaxed">
                  Laboratorium servis PC, Laptop, motherboard, dan upgrade performa bergaransi di Padang. Dilengkapi sistem pelacakan tiket real-time, diagnosa AI, booking jemput-antar, dokumentasi video, dan nota QRIS.
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">Live Ticket Tracking</span>
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">Micro-Soldering &amp; Mobo</span>
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">Garansi 90 Hari</span>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between items-start lg:items-end gap-4 border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-[#26262C] pt-4 lg:pt-0 lg:pl-6">
                <div className="w-12 h-12 bg-[#FFB800]/15 border border-[#FFB800]/40 text-[#FFB800] flex items-center justify-center">
                  <Wrench className="w-6 h-6" />
                </div>
                <div className="w-full lg:w-auto">
                  <div className="w-full px-6 py-3.5 bg-[#FFB800] group-hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-between gap-4 transition-colors">
                    <span>Masuk Website Service</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DIVISION 02: LUTECH IOT */}
          <div
            onClick={() => handleEnterDivision('iot')}
            className="group w-full bg-white dark:bg-[#161619] border border-neutral-300 dark:border-[#26262C] hover:border-[#4CD7F6] p-6 lg:p-8 transition-all cursor-pointer"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-0.5 bg-[#06B6D4] text-black font-mono text-xs font-bold">
                    DIVISION // 02
                  </span>
                  <span className="font-mono text-xs text-cyan-700 dark:text-[#4CD7F6]">
                    iot.luthfiserver.site
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-bold text-2xl sm:text-4xl tracking-tight uppercase text-neutral-950 dark:text-white">
                    Lutech IoT
                  </h3>
                  <span className="hidden sm:inline font-mono text-xs text-neutral-500">— Microcontroller, Riset &amp; Tugas Akhir</span>
                </div>
                <p className="text-sm text-neutral-600 dark:text-[#B5AEA4] max-w-2xl leading-relaxed">
                  Jasa custom proyek, riset laboratorium, dan Tugas Akhir mikrokontroler (ESP32, STM32, Arduino, Raspberry Pi). Mulai dari skematik, kalibrasi sensor, firmware C++/Python, hingga integrasi MQTT &amp; Web Dashboard.
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">ESP32 / STM32 / Pi</span>
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">Tugas Akhir &amp; PKM</span>
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">MQTT &amp; Cloud Telemetry</span>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between items-start lg:items-end gap-4 border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-[#26262C] pt-4 lg:pt-0 lg:pl-6">
                <div className="w-12 h-12 bg-[#06B6D4]/15 border border-[#06B6D4]/40 text-[#4CD7F6] flex items-center justify-center">
                  <Cpu className="w-6 h-6" />
                </div>
                <div className="w-full lg:w-auto">
                  <div className="w-full px-6 py-3.5 bg-[#06B6D4] group-hover:bg-[#22D3EE] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-between gap-4 transition-colors">
                    <span>Masuk Website IoT</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* DIVISION 03: LUTECH CODE */}
          <div
            onClick={() => handleEnterDivision('code')}
            className="group w-full bg-white dark:bg-[#161619] border border-neutral-300 dark:border-[#26262C] hover:border-[#A078FF] p-6 lg:p-8 transition-all cursor-pointer"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-0.5 bg-[#A078FF] text-black font-mono text-xs font-bold">
                    DIVISION // 03
                  </span>
                  <span className="font-mono text-xs text-violet-700 dark:text-[#D0BCFF]">
                    code.luthfiserver.site
                  </span>
                </div>
                <div className="flex items-baseline gap-3">
                  <h3 className="font-bold text-2xl sm:text-4xl tracking-tight uppercase text-neutral-950 dark:text-white">
                    Lutech Code
                  </h3>
                  <span className="hidden sm:inline font-mono text-xs text-neutral-500">— Software House &amp; Web Engineering</span>
                </div>
                <p className="text-sm text-neutral-600 dark:text-[#B5AEA4] max-w-2xl leading-relaxed">
                  Boutique software engineering studio untuk website bisnis berkonversi tinggi, web app full-stack, sistem informasi POS/ERP, integrasi payment gateway QRIS/Xendit, hingga deployment VPS &amp; proyek skripsi IT.
                </p>
                <div className="flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">React / Next.js / Laravel</span>
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">POS / ERP / SaaS</span>
                  <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222227] border border-neutral-200 dark:border-[#2E2E35]">QRIS &amp; WA Automation</span>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col justify-between items-start lg:items-end gap-4 border-t lg:border-t-0 lg:border-l border-neutral-200 dark:border-[#26262C] pt-4 lg:pt-0 lg:pl-6">
                <div className="w-12 h-12 bg-[#A078FF]/15 border border-[#A078FF]/40 text-[#D0BCFF] flex items-center justify-center">
                  <Code2 className="w-6 h-6" />
                </div>
                <div className="w-full lg:w-auto">
                  <div className="w-full px-6 py-3.5 bg-[#A078FF] group-hover:bg-[#B89AFF] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-between gap-4 transition-colors">
                    <span>Masuk Website Code</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== MANIFESTO & WORKSHOP CONTACT ==================== */}
        <section id="manifesto" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-px bg-neutral-200 dark:bg-[#26262C] border border-neutral-200 dark:border-[#26262C]">
            <div className="bg-white dark:bg-[#131316] p-6 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-amber-600 dark:text-[#FFB800]">
                <span>01 // SYNERGY</span>
                <Layers className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-base uppercase text-neutral-950 dark:text-white">End-to-End Hardware ke Cloud</h4>
              <p className="text-xs text-neutral-600 dark:text-[#A9A49D] leading-relaxed">
                Dari perbaikan mesin, perakitan mikrokontroler sensor, hingga dashboard web &amp; server produksi—semua dikerjakan dalam satu standar rekayasa.
              </p>
            </div>
            <div className="bg-white dark:bg-[#131316] p-6 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-cyan-600 dark:text-[#4CD7F6]">
                <span>02 // TRANSPARENCY</span>
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-base uppercase text-neutral-950 dark:text-white">Progres Terukur &amp; Bergaransi</h4>
              <p className="text-xs text-neutral-600 dark:text-[#A9A49D] leading-relaxed">
                Setiap tiket servis maupun brief proyek IoT/Code tercatat rapi di sistem kami dengan dokumentasi teknis dan garansi pasca-serah terima.
              </p>
            </div>
            <div className="bg-white dark:bg-[#131316] p-6 space-y-2.5">
              <div className="flex items-center justify-between font-mono text-[11px] text-violet-600 dark:text-[#D0BCFF]">
                <span>03 // LOCAL LAB</span>
                <Zap className="w-4 h-4" />
              </div>
              <h4 className="font-bold text-base uppercase text-neutral-950 dark:text-white">Workshop Fisik Kota Padang</h4>
              <p className="text-xs text-neutral-600 dark:text-[#A9A49D] leading-relaxed">
                Kunjungi langsung lab kami untuk drop-off unit, diskusi skematik Tugas Akhir, maupun demo aplikasi bersama tim engineer.
              </p>
            </div>
          </div>

          {/* Padang Lab Address Strip */}
          <div className="bg-white dark:bg-[#161619] border border-neutral-300 dark:border-[#26262C] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="font-mono text-xs text-amber-600 dark:text-[#FFB800] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                <span>HEADQUARTERS // PADANG, SUMATERA BARAT</span>
              </div>
              <h3 className="font-bold text-xl sm:text-2xl text-neutral-950 dark:text-white uppercase">
                {companyInfo.address}, {companyInfo.city}
              </h3>
              <p className="font-mono text-xs text-neutral-500 dark:text-[#9E9890]">
                {companyInfo.operatingHours} • HOTLINE: {companyInfo.phone}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={`https://wa.me/${whatsappNum}?text=Halo%20LUTECH,%20saya%20ingin%20konsultasi`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 bg-[#FFB800] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
              >
                <PhoneCall className="w-4 h-4" />
                <span>WhatsApp Hotline</span>
              </a>
              <a
                href={companyInfo.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-3 bg-neutral-100 dark:bg-[#222227] border border-neutral-300 dark:border-[#32323A] text-neutral-900 dark:text-white font-mono text-xs flex items-center gap-2 hover:border-[#FFB800] transition-colors"
              >
                <Globe className="w-4 h-4" />
                <span>Google Maps</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Architectural Minimal Footer */}
      <footer className="bg-white dark:bg-[#0A0A0C] border-t border-neutral-200 dark:border-[#242429] py-6">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-neutral-500">
          <p>© {new Date().getFullYear()} LUTECH TECHNOLOGY ECOSYSTEM // PADANG-ID. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-5">
            <button onClick={() => handleEnterDivision('service')} className="hover:text-[#FFB800] cursor-pointer">
              01_{SITE_META.service.shortName.toUpperCase()}
            </button>
            <button onClick={() => handleEnterDivision('iot')} className="hover:text-[#4CD7F6] cursor-pointer">
              02_{SITE_META.iot.shortName.toUpperCase()}
            </button>
            <button onClick={() => handleEnterDivision('code')} className="hover:text-[#D0BCFF] cursor-pointer">
              03_{SITE_META.code.shortName.toUpperCase()}
            </button>
            <button onClick={onOpenAdmin} className="hover:text-neutral-950 dark:hover:text-white cursor-pointer">
              STAFF_PORTAL
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

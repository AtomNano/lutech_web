import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { EcosystemHub } from './components/EcosystemHub';
import { MainHubSite } from './components/sites/MainHubSite';
import { LutechIotSite } from './components/sites/LutechIotSite';
import { LutechCodeSite } from './components/sites/LutechCodeSite';
import { SiteKey, SITE_META, detectCurrentSite, navigateToSite } from './utils/siteRouter';
import { ServiceBookingForm } from './components/ServiceBookingForm';
import { TicketTracker } from './components/TicketTracker';
import { InstagramPortfolio } from './components/InstagramPortfolio';
import { ServicesCatalog } from './components/ServicesCatalog';
import { AiConsultant } from './components/AiConsultant';
import { QrisPaymentModal } from './components/QrisPaymentModal';
import { InvoicePrintModal } from './components/InvoicePrintModal';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { WalkInTicketModal } from './components/admin/WalkInTicketModal';
import { FaqSection } from './components/FaqSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { StorageService } from './services/storage';
import { FirebaseService } from './services/firebaseService';
import { sendTicketNotificationEmail } from './services/mail';
import { useAppData } from './hooks/useAppData';
import { ServicesSkeleton, PortfolioSkeleton, HomeSectionSkeleton } from './components/Skeletons';
import { CompanyInfo, DeviceType, ServiceCategory, ServiceTicket, StaffUser } from './types';
import { 
  Wrench, 
  Sparkles, 
  Instagram, 
  ShieldCheck, 
  MapPin, 
  Clock, 
  ChevronRight, 
  Cpu, 
  Star,
  CheckCircle2,
  ArrowRight,
  PhoneCall,
  Laptop,
  Play,
  ArrowLeft,
  Code2
} from 'lucide-react';
import { isVideoUrl } from './utils/media';

export function App() {
  const { loading, companyInfo, tickets, portfolios, services, technicians, refreshAllData } = useAppData();
  const [activeSite, setActiveSite] = useState<SiteKey>(() => detectCurrentSite());

  useEffect(() => {
    document.title = SITE_META[activeSite].title;
  }, [activeSite]);

  useEffect(() => {
    const onPopState = () => {
      setActiveSite(detectCurrentSite());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  // Intelligent initial view from URL hash, params, or persisted session
  const [currentView, setCurrentView] = useState<'home' | 'booking' | 'tracking' | 'portfolio' | 'services' | 'admin'>(() => {
    try {
      if (typeof window !== 'undefined') {
        const params = new URLSearchParams(window.location.search);
        const hash = window.location.hash.toLowerCase();
        const pathname = window.location.pathname.toLowerCase();
        const viewParam = (params.get('view') || '').toLowerCase();

        if (
          hash === '#admin' || hash.startsWith('#admin') || 
          hash === '#login' || hash.startsWith('#login') || 
          pathname === '/admin' || pathname === '/login' || 
          pathname.startsWith('/admin') || pathname.startsWith('/login') || 
          viewParam === 'admin' || viewParam === 'login'
        ) {
          return 'admin';
        }
        if (params.get('track') || params.get('ticket') || params.get('id')) {
          return 'tracking';
        }
        if (pathname.includes('/booking') || params.has('booking') || viewParam === 'booking') {
          return 'booking';
        }
        if (pathname.includes('/portfolio') || viewParam === 'portfolio') {
          return 'portfolio';
        }
        if (pathname.includes('/services') || viewParam === 'services') {
          return 'services';
        }

        // If user is already authenticated as staff, stay in admin view upon page refresh
        const savedSession = StorageService.getAuthSession();
        const lastView = sessionStorage.getItem('lutek_active_view');
        if (savedSession && (lastView === 'admin' || !lastView)) {
          return 'admin';
        }
        if (lastView && ['home', 'booking', 'tracking', 'portfolio', 'services', 'admin'].includes(lastView)) {
          return lastView as any;
        }
      }
    } catch (_) {}
    return 'home';
  });
  
  // Tracking query passed from Hero / Navbar
  const [searchTicketId, setSearchTicketId] = useState<string>('');
  const [selectedPortfolioId, setSelectedPortfolioId] = useState<string | null>(null);
  const [prefilledServiceCategory, setPrefilledServiceCategory] = useState<ServiceCategory | undefined>(undefined);
  const [prefilledAiData, setPrefilledAiData] = useState<{
    deviceType: DeviceType;
    deviceBrand: string;
    description: string;
  } | null>(null);

  // Modals & Auth State
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  const [activePaymentTicket, setActivePaymentTicket] = useState<ServiceTicket | null>(null);
  const [activeInvoiceTicket, setActiveInvoiceTicket] = useState<ServiceTicket | null>(null);
  const [currentStaffUser, setCurrentStaffUser] = useState<StaffUser | null>(() => StorageService.getAuthSession());
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => !!StorageService.getAuthSession());

  // Keep URL hash & sessionStorage in sync with currentView to prevent losing view on refresh
  useEffect(() => {
    try {
      sessionStorage.setItem('lutek_active_view', currentView);
      if (currentView === 'admin') {
        if (!window.location.hash.toLowerCase().includes('admin') && !window.location.search.toLowerCase().includes('view=admin')) {
          window.history.replaceState(null, '', '#admin');
        }
      } else if (window.location.hash === '#admin') {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    } catch (_) {}
  }, [currentView]);

  // Auto record visitor view on mount
  useEffect(() => {
    StorageService.recordVisitor();
  }, []);

  // Auto detect direct ticket tracking, booking, admin, or walk-in intake link from URL
  useEffect(() => {
    const handleUrlRoute = () => {
      try {
        const params = new URLSearchParams(window.location.search);
        let trackParam = params.get('track') || params.get('ticket') || params.get('id');

        if (!trackParam) {
          const pathMatch = window.location.pathname.match(/^\/(?:track|lacak|tiket|ticket)\/([^/?#]+)/i);
          if (pathMatch && pathMatch[1]) {
            trackParam = decodeURIComponent(pathMatch[1]);
          }
        }

        if (!trackParam && window.location.hash) {
          const hashMatch = window.location.hash.match(/(?:track|ticket|tiket)[=/]([^&/?#]+)/i);
          if (hashMatch && hashMatch[1]) {
            trackParam = decodeURIComponent(hashMatch[1]);
          }
        }

        if (trackParam) {
          const cleanId = trackParam.replace(/[*_~`]/g, '').trim().toUpperCase();
          if (cleanId) {
            setSearchTicketId(cleanId);
            setCurrentView('tracking');
            return;
          }
        }

        // Direct Admin Route Check from URL (#admin, #login, ?view=admin, /admin, /login)
        const hash = window.location.hash.toLowerCase();
        const pathname = window.location.pathname.toLowerCase();
        const viewParam = (params.get('view') || '').toLowerCase();
        if (
          hash === '#admin' || hash.startsWith('#admin') || 
          hash === '#login' || hash.startsWith('#login') || 
          pathname === '/admin' || pathname === '/login' || 
          pathname.startsWith('/admin') || pathname.startsWith('/login') || 
          viewParam === 'admin' || viewParam === 'login'
        ) {
          setCurrentView('admin');
          return;
        }

        // Direct Walk-In POS / Intake Form Link (?form=walkin, ?walkin=true, ?intake=true, /walkin, /intake, /pos)
        const formParam = (params.get('form') || params.get('intake') || params.get('walkin') || '').toLowerCase();

        if (
          formParam === 'walkin' || 
          formParam === 'intake' || 
          formParam === 'pos' || 
          params.has('walkin') || 
          params.has('intake') ||
          pathname.includes('/intake') || 
          pathname.includes('/walkin') || 
          pathname.includes('/pos')
        ) {
          setIsWalkInModalOpen(true);
        } else if (
          params.has('booking') || 
          formParam === 'booking' || 
          pathname.includes('/booking') || 
          pathname.includes('/daftar') || 
          pathname.includes('/order') || 
          pathname.includes('/servis')
        ) {
          setCurrentView('booking');
        }
      } catch (e) {
        console.error('Error parsing route URL:', e);
      }
    };

    handleUrlRoute();
    window.addEventListener('popstate', handleUrlRoute);
    return () => window.removeEventListener('popstate', handleUrlRoute);
  }, []);

  const handleAdminLoginSuccess = (user: StaffUser) => {
    setCurrentStaffUser(user);
    setIsAdminAuthenticated(true);
    setCurrentView('admin');
    try {
      window.history.replaceState(null, '', '#admin');
      sessionStorage.setItem('lutek_active_view', 'admin');
    } catch (_) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminLogout = () => {
    StorageService.clearAuthSession();
    FirebaseService.logoutStaff().catch(e => console.error(e));
    setCurrentStaffUser(null);
    setIsAdminAuthenticated(false);
    try {
      sessionStorage.removeItem('lutek_active_view');
      window.history.replaceState(null, '', window.location.pathname);
    } catch (_) {}
    setCurrentView('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Quick navigation helpers
  const handleNavigateToTrack = (ticketId?: string) => {
    if (ticketId) {
      const clean = ticketId.replace(/[*_~`]/g, '').trim().toUpperCase();
      setSearchTicketId(clean);
      try {
        window.history.pushState({}, '', `/?track=${encodeURIComponent(clean)}`);
      } catch (_) {}
    } else {
      try {
        if (window.location.search.includes('track=')) {
          window.history.pushState({}, '', '/');
        }
      } catch (_) {}
    }
    setCurrentView('tracking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToBooking = (category?: ServiceCategory) => {
    if (category) {
      setPrefilledServiceCategory(category);
    }
    try {
      if (window.location.search.includes('track=')) {
        window.history.pushState({}, '', '/');
      }
    } catch (_) {}
    setCurrentView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBookingSuccess = (newTicket: ServiceTicket) => {
    // Send email notification to technician using SMTP credentials via mail service
    sendTicketNotificationEmail(newTicket, companyInfo);
    setSearchTicketId(newTicket.id);
    setCurrentView('tracking');
  };

  const handleAiPrefillBooking = (data: { deviceType: DeviceType; deviceBrand: string; description: string }) => {
    setPrefilledAiData(data);
    setCurrentView('booking');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isDedicatedAdmin = currentView === 'admin' && isAdminAuthenticated;
  const activeTicketsCount = tickets.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length;

  // Render Dedicated Multi-Site Portals (Main Hub, Lutech IoT, Lutech Code)
  if (activeSite === 'hub') {
    return (
      <MainHubSite
        companyInfo={companyInfo}
        activeTicketsCount={activeTicketsCount}
        isAdminAuthenticated={isAdminAuthenticated}
        currentStaffUser={currentStaffUser}
        onSwitchSite={(site) => setActiveSite(site)}
        onQuickTrackTicket={(ticketId) => {
          setSearchTicketId(ticketId.toUpperCase());
          setCurrentView('tracking');
          setActiveSite('service');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAdmin={() => {
          setCurrentView('admin');
          setActiveSite('service');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />
    );
  }

  if (activeSite === 'iot') {
    return (
      <LutechIotSite
        companyInfo={companyInfo}
        onSwitchSite={(site) => setActiveSite(site)}
      />
    );
  }

  if (activeSite === 'code') {
    return (
      <LutechCodeSite
        companyInfo={companyInfo}
        onSwitchSite={(site) => setActiveSite(site)}
      />
    );
  }

  return (
    <div className={`${isDedicatedAdmin ? 'h-[100dvh] overflow-hidden' : 'min-h-screen'} bg-neutral-50 dark:bg-black text-neutral-900 dark:text-neutral-200 flex flex-col selection:bg-amber-500 selection:text-black font-sans`}>
      
      {/* Top Ecosystem Switcher Bar (Lutech Service -> Hub / IoT / Code) */}
      {!isDedicatedAdmin && (
        <div className="bg-neutral-950 text-neutral-400 border-b border-neutral-800/80 text-[11px] py-1.5 px-4">
          <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto flex items-center justify-between gap-3">
            <button
              onClick={() => navigateToSite('hub', (site) => setActiveSite(site))}
              className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#FFC107] font-semibold transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3 h-3" />
              <span>Kembali ke LUTECH Main Hub</span>
            </button>
            <div className="hidden sm:flex items-center gap-4">
              <span className="text-neutral-500">Pindah Divisi:</span>
              <span className="text-[#FFC107] font-bold flex items-center gap-1">
                <Wrench className="w-3 h-3" /> Lutech Service
              </span>
              <button
                onClick={() => navigateToSite('iot', (site) => setActiveSite(site))}
                className="hover:text-cyan-400 flex items-center gap-1 cursor-pointer"
              >
                <Cpu className="w-3 h-3 text-cyan-400" /> Lutech IoT
              </button>
              <button
                onClick={() => navigateToSite('code', (site) => setActiveSite(site))}
                className="hover:text-violet-400 flex items-center gap-1 cursor-pointer"
              >
                <Code2 className="w-3 h-3 text-violet-400" /> Lutech Code
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Navbar - Only rendered on public website views */}
      {!isDedicatedAdmin && (
        <Navbar
          currentView={currentView}
          onNavigate={(view) => {
            setCurrentView(view as any);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          isAdminAuthenticated={isAdminAuthenticated}
          currentStaffUser={currentStaffUser}
          onAdminLoginClick={() => {
            setCurrentView('admin');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onAdminLogout={handleAdminLogout}
          onOpenAiConsultant={() => setIsAiModalOpen(true)}
          onOpenBooking={() => handleNavigateToBooking()}
          onOpenWalkIn={() => setIsWalkInModalOpen(true)}
        />
      )}

      {/* Main Content View Switcher */}
      <main className={`flex-1 ${isDedicatedAdmin ? 'h-full overflow-hidden' : ''}`}>
        <ErrorBoundary>
        
        {/* VIEW: HOME / LANDING PAGE */}
        {currentView === 'home' && (
          <div className="space-y-20 pb-20">
            
            {/* Hero Section */}
            <HeroSection
              companyInfo={companyInfo}
              portfolios={portfolios}
              tickets={tickets}
              onNavigateToTrack={handleNavigateToTrack}
              onNavigateToBooking={() => handleNavigateToBooking()}
              onOpenAiConsultant={() => setIsAiModalOpen(true)}
              onNavigateToPortfolio={(portfolioId) => {
                if (portfolioId && typeof portfolioId === 'string') {
                  setSelectedPortfolioId(portfolioId);
                }
                setCurrentView('portfolio');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* LUTECH Ecosystem Hub: 3 Distinct Business Divisions */}
            <EcosystemHub
              companyInfo={companyInfo}
              onNavigateToBooking={() => handleNavigateToBooking()}
              onNavigateToTracking={() => {
                setCurrentView('tracking');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              onNavigateToServices={() => {
                setCurrentView('services');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />

            {/* Value Proposition Highlights */}
            <section className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                <div className="p-6 rounded-2xl bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 shadow-none space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 flex items-center justify-center text-neutral-950 dark:text-white">
                    <Wrench className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-neutral-950 dark:text-white">Transparansi Tiket Online</h3>
                  <p className="text-xs text-neutral-950 dark:text-neutral-400 leading-relaxed">
                    Customer dapat memantau proses reparasi laptop detik demi detik, lengkap dengan foto komponen rusak & hasil pengukuran osiloskop.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 shadow-none space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 flex items-center justify-center text-neutral-950 dark:text-white">
                    <Instagram className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-neutral-950 dark:text-white">Dokumentasi Video Instagram</h3>
                  <p className="text-xs text-neutral-950 dark:text-neutral-400 leading-relaxed">
                    Setiap pengerjaan terekam jelas di akun <strong>{companyInfo?.instagramHandle || '@lutech_padang'}</strong>. Lihat portofolio restorasi motherboard dan rakitan PC gaming kami!
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-black border border-neutral-300 dark:border-neutral-800 shadow-none space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 flex items-center justify-center text-neutral-950 dark:text-white">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-bold text-lg text-neutral-950 dark:text-white">Garansi Pasti & QRIS Resmi</h3>
                  <p className="text-xs text-neutral-950 dark:text-neutral-400 leading-relaxed">
                    Garansi tertulis hingga 90 hari, nota digital resmi, dan kemudahan pembayaran via QRIS (BCA, Bank Nagari, GoPay, OVO, DANA).
                  </p>
                </div>

              </div>
            </section>

            {/* Quick Preview: Instagram Reels & Portofolio */}
            {loading ? (
              <HomeSectionSkeleton />
            ) : (
              <section className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div>
                    <span className="text-xs font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider flex items-center gap-1.5 mb-1">
                      <Instagram className="w-4 h-4" />
                      <span>Reels & Video Dokumentasi @lutech_padang</span>
                    </span>
                    <h2 className="font-heading font-extrabold text-2xl sm:text-3xl text-neutral-900 dark:text-white">
                      Lihat Cara Kami Memperbaiki <span className="text-amber-600 dark:text-amber-500">Unit Pelanggan</span>
                    </h2>
                  </div>

                  <button
                    onClick={() => {
                      setCurrentView('portfolio');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 transition-colors"
                  >
                    <span>Buka Semua Video Portofolio</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Embedded Mini Reels Grid or Empty State */}
                {portfolios.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {portfolios.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setCurrentView('portfolio');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="group rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/50 shadow-none overflow-hidden cursor-pointer transition-all hover:-translate-y-1"
                      >
                        <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-black overflow-hidden group">
                          {(() => {
                            const isVideo = item.mediaType === 'video' || isVideoUrl(item.mediaUrl) || isVideoUrl(item.thumbnailUrl) || isVideoUrl(item.afterImageUrl);
                            const videoSrc = isVideoUrl(item.mediaUrl) ? item.mediaUrl : (isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : (item.mediaType === 'video' ? item.mediaUrl : '')));
                            const posterImg = !isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (!isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : undefined);

                            if (isVideo && videoSrc) {
                              return (
                                <>
                                  <video
                                    src={videoSrc}
                                    poster={posterImg}
                                    muted
                                    playsInline
                                    preload="metadata"
                                    loop
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                  />
                                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center pointer-events-none">
                                    <div className="w-8 h-8 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center shadow-md">
                                      <Play className="w-3.5 h-3.5 fill-neutral-950 ml-0.5" />
                                    </div>
                                  </div>
                                </>
                              );
                            }

                            return (
                              <img
                                src={item.thumbnailUrl || item.afterImageUrl || item.mediaUrl || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop'}
                                alt={item.title}
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop';
                                }}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                              />
                            );
                          })()}
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded text-[10px] font-bold bg-neutral-900/90 text-white border border-neutral-700 pointer-events-none z-10">
                            {item.category}
                          </span>
                        </div>
                        <div className="p-4 space-y-2">
                          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-semibold">{item.deviceModel}</span>
                          <h4 className="font-heading font-bold text-xs text-neutral-900 dark:text-white line-clamp-1">{item.title}</h4>
                          <p className="text-[11px] text-neutral-600 dark:text-neutral-400 line-clamp-2">{item.solution}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 rounded-2xl bg-white dark:bg-neutral-900/60 border border-neutral-300 dark:border-neutral-800/80 text-center space-y-4 max-w-2xl mx-auto shadow-none">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
                      <Instagram className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-heading font-bold text-base text-neutral-950 dark:text-white">Galeri & Portofolio Dokumentasi</h3>
                      <p className="text-xs text-neutral-950 dark:text-neutral-400 leading-relaxed">
                        Dokumentasi foto & video pengerjaan servis unit pelanggan dapat dikelola melalui Admin Dashboard atau dipantau melalui Instagram resmi kami @lutech_padang.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        onClick={() => {
                          setCurrentView('booking');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-none transition-all flex items-center gap-1.5"
                      >
                        <Wrench className="w-4 h-4" />
                        <span>Booking Servis Unit Anda</span>
                      </button>
                      <a
                        href={companyInfo?.instagram || 'https://instagram.com/lutech_padang'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-medium text-xs border border-neutral-300 dark:border-neutral-700 transition-all flex items-center gap-1.5 shadow-none"
                      >
                        <Instagram className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                        <span>Kunjungi Instagram</span>
                      </a>
                    </div>
                  </div>
                )}
              </section>
            )}

            {/* Services Preview */}
            {loading ? (
              <HomeSectionSkeleton />
            ) : (
              <section className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="font-heading font-extrabold text-2xl text-neutral-900 dark:text-white">
                      Pilihan Jasa Servis & Perawatan
                    </h2>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400">Pilih kebutuhan perbaikan Anda atau konsultasikan dengan AI</p>
                  </div>
                  <button
                    onClick={() => setCurrentView('services')}
                    className="text-xs font-bold text-amber-600 dark:text-amber-500 hover:text-amber-700 dark:hover:text-amber-400 flex items-center gap-1"
                  >
                    <span>Lihat Katalog Lengkap</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {services.slice(0, 3).map((srv) => (
                    <div key={srv.id} className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-3 flex flex-col justify-between shadow-none">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-neutral-700 dark:text-neutral-300 uppercase">{srv.category}</span>
                          <span className="text-[11px] text-amber-600 dark:text-amber-500 font-medium">{srv.warranty}</span>
                        </div>
                        <h3 className="font-heading font-bold text-base text-neutral-900 dark:text-white">{srv.title}</h3>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400">{srv.shortDesc}</p>
                      </div>
                      <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-500 text-sm">
                          Mulai Rp {srv.startingPrice.toLocaleString()}
                        </span>
                        <button
                          onClick={() => handleNavigateToBooking()}
                          className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-none"
                        >
                          Pesan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* FAQ Section - Common Customer Questions */}
            <FaqSection
              companyInfo={companyInfo}
              onOpenAiConsultant={() => setIsAiModalOpen(true)}
              onOpenBooking={() => handleNavigateToBooking()}
            />

            {/* Workshop Location & Visit Info */}
            <section className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
              <div className="p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center shadow-none">
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-neutral-100 dark:bg-black border border-neutral-200 dark:border-neutral-800 text-amber-600 dark:text-amber-500 text-xs font-semibold">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Workshop Resmi di Kota Padang</span>
                  </div>
                  <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-neutral-900 dark:text-white">
                    Kunjungi Workshop LUTECH Padang
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
                    {companyInfo.address}, {companyInfo.city}. Tempat bersih, teknisi ramah, dan tersedia konsultasi kerusakan gratis di tempat.
                  </p>
                  
                  <div className="space-y-2 text-xs text-neutral-600 dark:text-neutral-300">
                    <p className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-neutral-400" />
                      <span>{companyInfo.operatingHours}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <PhoneCall className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                      <span>WhatsApp Hotline: <strong>{companyInfo.phone}</strong></span>
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    <a
                      href={`https://wa.me/${companyInfo.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20mau%20antar%20laptop%20ke%20workshop`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center gap-2 transition-all"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Chat WhatsApp Sebelum Datang</span>
                    </a>

                    <button
                      onClick={() => handleNavigateToBooking()}
                      className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-2 transition-all"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Booking Layanan Jemput Antar</span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl overflow-hidden border border-neutral-700 bg-black aspect-video relative">
                  <img
                    src="https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=1200&auto=format&fit=crop"
                    alt={`${companyInfo?.name || 'LUTECH'} Padang Workshop`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent flex items-end p-6">
                    <div>
                      <p className="font-heading font-bold text-white text-sm">{companyInfo?.name || 'LUTECH'} Padang Workshop Lab</p>
                      <p className="text-[11px] text-neutral-300">{companyInfo?.address || 'Jl. Jayapura No. F19, Ulak Karang Sel.'}, {companyInfo?.city || 'Padang'}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

          </div>
        )}

        {/* VIEW: BOOKING FORM */}
        {currentView === 'booking' && (
          <div className="py-8">
            <ServiceBookingForm
              companyInfo={companyInfo}
              prefilledCategory={prefilledServiceCategory}
              prefilledData={prefilledAiData || undefined}
              onBookingSuccess={handleBookingSuccess}
              onOpenAiConsultant={() => setIsAiModalOpen(true)}
              onClose={() => setCurrentView('home')}
            />
          </div>
        )}

        {/* VIEW: TRACKING TICKET */}
        {currentView === 'tracking' && (
          <div className="py-8">
            <TicketTracker
              companyInfo={companyInfo}
              tickets={tickets}
              initialTicketId={searchTicketId}
              onOpenInvoiceModal={(t) => setActiveInvoiceTicket(t)}
              onOpenPaymentModal={(t) => setActivePaymentTicket(t)}
              onOpenBooking={() => handleNavigateToBooking()}
            />
          </div>
        )}

        {/* VIEW: INSTAGRAM PORTFOLIO */}
        {currentView === 'portfolio' && (
          <InstagramPortfolio
            companyInfo={companyInfo}
            isLoading={loading}
            portfolios={portfolios}
            initialSelectedId={selectedPortfolioId}
            onOpenBooking={() => handleNavigateToBooking()}
          />
        )}

        {/* VIEW: SERVICES CATALOG */}
        {currentView === 'services' && (
          <ServicesCatalog
            companyInfo={companyInfo}
            isLoading={loading}
            onSelectService={(cat) => handleNavigateToBooking(cat)}
            onOpenBooking={() => handleNavigateToBooking()}
          />
        )}

        {/* VIEW: ADMIN MANAGEMENT DASHBOARD */}
        {currentView === 'admin' && (
          !isAdminAuthenticated ? (
            <AdminLogin 
              onSuccess={handleAdminLoginSuccess}
              onCancel={() => setCurrentView('home')}
            />
          ) : (
            <AdminDashboard
              tickets={tickets}
              technicians={technicians}
              companyInfo={companyInfo}
              currentStaffUser={currentStaffUser}
              portfolios={portfolios}
              onLogout={handleAdminLogout}
              onRefreshData={refreshAllData}
              onViewTicketDetail={(ticketId) => handleNavigateToTrack(ticketId)}
              onExitToWebsite={() => {
                setCurrentView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )
        )}

        </ErrorBoundary>
      </main>

      {/* Global Modals */}
      
      {/* 1. AI Diagnostic Consultant */}
      <AiConsultant
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onProceedToBooking={handleAiPrefillBooking}
      />

      {/* 2. QRIS & Bank Payment Modal */}
      <QrisPaymentModal
        ticket={activePaymentTicket}
        companyInfo={companyInfo}
        isOpen={!!activePaymentTicket}
        onClose={() => setActivePaymentTicket(null)}
        onPaymentSuccess={(updated) => {
          setActivePaymentTicket(null);
          // Auto refresh view
          if (currentView === 'tracking') {
            setSearchTicketId(updated.id);
          }
        }}
      />

      {/* 3. Printable Invoice & Receipt Modal */}
      <InvoicePrintModal
        ticket={activeInvoiceTicket}
        companyInfo={companyInfo}
        isOpen={!!activeInvoiceTicket}
        onClose={() => setActiveInvoiceTicket(null)}
      />

      {/* 4. Direct Walk-In POS / Intake Modal (Protected: Staff / Admin Only) */}
      <WalkInTicketModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
        technicians={technicians as any}
        companyInfo={companyInfo}
        currentStaffUser={currentStaffUser}
        isAdminAuthenticated={isAdminAuthenticated}
        onRequireLogin={() => {
          setCurrentView('admin');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onSuccess={(newTicket) => {
          refreshAllData();
          handleBookingSuccess(newTicket);
        }}
      />

      {/* Footer - Only rendered on public website views */}
      {!isDedicatedAdmin && (
        <Footer
          companyInfo={companyInfo}
          onNavigate={(view) => {
            setCurrentView(view as any);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      )}

    </div>
  );
}
export default App;

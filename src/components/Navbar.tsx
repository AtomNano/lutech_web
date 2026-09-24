import React from 'react';
import { 
  Search, 
  PlusCircle, 
  Instagram, 
  Bot, 
  LayoutDashboard, 
  PhoneCall, 
  Wrench, 
  Sparkles,
  Menu,
  X,
  ShieldCheck,
  LogIn,
  LogOut,
  User,
  Download,
  Receipt
} from 'lucide-react';
import { CompanyInfo, StaffUser } from '../types';
import { initialCompanyInfo } from '../data/initialData';
import { LutechLogo } from './LutechLogo';
import { ThemeToggle } from './ThemeToggle';
import { usePwaInstall } from '../hooks/usePwaInstall';

interface NavbarProps {
  currentTab?: string;
  currentView?: string;
  setCurrentTab?: (tab: string) => void;
  onNavigate?: (tab: string) => void;
  onOpenBooking?: () => void;
  onOpenTracker?: () => void;
  onOpenAiConsultant?: () => void;
  onOpenWalkIn?: () => void;
  isAdminAuthenticated?: boolean;
  currentStaffUser?: StaffUser | null;
  onAdminLoginClick?: () => void;
  onAdminLogout?: () => void;
  companyInfo?: CompanyInfo;
  activeTicketsCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  currentView,
  setCurrentTab,
  onNavigate,
  onOpenBooking = () => {},
  onOpenTracker = () => {},
  onOpenAiConsultant = () => {},
  onOpenWalkIn = () => {},
  isAdminAuthenticated = false,
  currentStaffUser = null,
  onAdminLoginClick,
  onAdminLogout = () => {},
  companyInfo = initialCompanyInfo,
  activeTicketsCount = 0,
}) => {
  const activeTab = currentTab || currentView || 'home';
  const handleTabChange = (tab: string) => {
    if (onNavigate) onNavigate(tab);
    else if (setCurrentTab) setCurrentTab(tab);
  };
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
  const { canInstall, installPwa } = usePwaInstall();

  const safeCompany = companyInfo || initialCompanyInfo;

  // Public customer navigation items (strictly no internal dashboard)
  interface NavItem {
    id: string;
    label: string;
    icon: any;
    badge?: string;
    highlight?: boolean;
  }

  const navItems: NavItem[] = [
    { id: 'home', label: 'Beranda', icon: ShieldCheck },
    { id: 'services', label: 'Layanan & Harga', icon: Wrench },
    { id: 'portfolio', label: 'Portofolio Reels', icon: Instagram },
    { id: 'tracker', label: 'Lacak Servis', icon: Search, badge: activeTicketsCount > 0 ? `${activeTicketsCount} Aktif` : undefined },
    { id: 'walkin', label: 'Nota Walk-In', icon: Receipt },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'ai-consult') {
      onOpenAiConsultant();
    } else if (id === 'walkin') {
      if (onOpenWalkIn) onOpenWalkIn();
    } else if (id === 'tracker' || id === 'tracking') {
      if (onOpenTracker) onOpenTracker();
      else handleTabChange('tracking');
    } else {
      handleTabChange(id);
    }
    setMobileMenuOpen(false);
  };

  const handleLoginClick = () => {
    if (onAdminLoginClick) {
      onAdminLoginClick();
    } else {
      handleTabChange('admin');
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-black/90 backdrop-blur-2xl border-b border-neutral-200 dark:border-neutral-800/60 shadow-xs dark:shadow-md dark:shadow-black/40 transition-all">
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
        <div className="flex items-center justify-between h-18 sm:h-20">
          
          {/* Brand Logo */}
          <div 
            id="brand-logo-btn"
            onClick={() => handleTabChange('home')}
            className="cursor-pointer group py-1 shrink-0"
          >
            <LutechLogo size="md" />
          </div>

          {/* Desktop Navigation Links (Clean Text Typography, High Hierarchy) */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative px-3.5 xl:px-4 py-2 rounded-xl text-sm transition-all duration-200 cursor-pointer select-none ${
                    isActive 
                      ? 'text-amber-600 dark:text-[#FFC107] font-bold bg-amber-500/10 dark:bg-[#FFC107]/10' 
                      : 'text-neutral-600 dark:text-neutral-400 font-medium hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900/60'
                  }`}
                >
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.badge && (
                    <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-100 dark:bg-neutral-800 text-amber-800 dark:text-amber-400 border border-amber-300 dark:border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls (Clean, Focused, Single High-Contrast CTA) */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {/* Minimalist Theme Toggle (Icon-only) */}
            <ThemeToggle size="md" />

            {/* Subtle Divider */}
            <div className="h-5 w-px bg-neutral-200 dark:bg-neutral-800 my-auto" />

            {/* Auth / Admin State Button */}
            {isAdminAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <button
                  id="nav-admin-dashboard-btn"
                  onClick={() => handleTabChange('admin')}
                  className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                    activeTab === 'admin'
                      ? 'bg-[#FFC107] text-black shadow-sm'
                      : 'bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 hover:border-amber-500/40'
                  }`}
                  title="Buka Dashboard Admin"
                >
                  {currentStaffUser?.avatarUrl ? (
                    <img 
                      src={currentStaffUser.avatarUrl} 
                      alt={currentStaffUser.name} 
                      className="w-4 h-4 rounded-full object-cover border border-amber-500/50" 
                    />
                  ) : (
                    <LayoutDashboard className="w-3.5 h-3.5 text-amber-500" />
                  )}
                  <span>{currentStaffUser ? currentStaffUser.name.split(' ')[0] : 'Admin'}</span>
                </button>

                <button
                  id="nav-admin-logout-btn"
                  onClick={onAdminLogout}
                  title="Keluar dari Akun Admin"
                  className="p-2 rounded-xl bg-neutral-100 hover:bg-red-50 dark:bg-neutral-900 dark:hover:bg-red-950/40 border border-neutral-300 dark:border-neutral-800 text-neutral-500 hover:text-red-500 dark:hover:text-red-400 hover:border-red-400 dark:hover:border-red-800 transition-colors cursor-pointer"
                  aria-label="Logout"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="nav-login-btn"
                onClick={handleLoginClick}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-900 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap"
                title="Masuk Akun Staf / Admin"
              >
                <User className="w-3.5 h-3.5" />
                <span>Masuk Staf</span>
              </button>
            )}

            {/* Direct Walk-In POS / Intake Button */}
            <button
              id="cta-walkin-navbar-btn"
              onClick={onOpenWalkIn}
              className="flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 dark:hover:bg-neutral-800 border border-neutral-300 dark:border-neutral-800 hover:border-amber-500/50 text-neutral-800 dark:text-neutral-200 hover:text-amber-600 dark:hover:text-amber-400 font-bold text-xs transition-all active:scale-95 cursor-pointer whitespace-nowrap"
              title="Input Tiket Servis Pelanggan Datang (Meja Servis / POS Walk-In)"
            >
              <Receipt className="w-3.5 h-3.5 text-amber-500" />
              <span>Nota Walk-In</span>
            </button>

            {/* The Primary Highlighted CTA Button: Daftar Servis */}
            <button
              id="cta-booking-navbar-btn"
              onClick={onOpenBooking}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-extrabold text-xs xl:text-sm shadow-sm active:scale-95 transition-all whitespace-nowrap cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 text-black" />
              <span>Daftar Servis</span>
            </button>
          </div>

          {/* Tablet & Mobile Controls (Screen < 1024px: Phones and Tablets) */}
          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle size="sm" />

            {/* Mobile Quick Walk-In Button */}
            <button
              id="cta-walkin-mobile-quick"
              onClick={onOpenWalkIn}
              className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-400 font-bold text-xs shadow-xs active:scale-95 transition-all flex items-center justify-center cursor-pointer"
              title="Input Nota Walk-In (Pelanggan Datang)"
            >
              <Receipt className="w-4 h-4 text-amber-500" />
            </button>

            <button
              id="cta-booking-mobile-quick"
              onClick={onOpenBooking}
              className="px-3 py-2 rounded-xl bg-amber-500 text-black font-extrabold text-xs shadow-sm flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <PlusCircle className="w-3.5 h-3.5 text-black" />
              <span>Daftar Servis</span>
            </button>

            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800/80 text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white hover:border-neutral-400 dark:hover:border-neutral-700 focus:outline-none transition-colors"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-amber-600 dark:text-amber-500" /> : <Menu className="w-5 h-5 text-neutral-800 dark:text-white" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile & Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/95 dark:bg-black/95 backdrop-blur-3xl border-b border-neutral-200 dark:border-neutral-800/80 px-4 sm:px-6 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2 duration-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    isActive ? 'bg-amber-50 dark:bg-neutral-800 text-amber-700 dark:text-amber-500 font-bold border border-amber-300 dark:border-amber-500/20' : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900 hover:text-neutral-950 dark:hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4 text-amber-600 dark:text-amber-500" />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-neutral-900 text-amber-800 dark:text-amber-500 border border-amber-300 dark:border-amber-500/30">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          
          <div className="pt-3 flex flex-col gap-2 border-t border-neutral-200 dark:border-neutral-800/60">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => {
                  onOpenBooking();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-sm shadow-md active:scale-95 transition-all"
              >
                <PlusCircle className="w-4 h-4 text-neutral-950" />
                <span>Daftar Servis Baru</span>
              </button>

              <button
                onClick={() => {
                  onOpenWalkIn();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-neutral-800 dark:text-neutral-200 font-bold text-xs active:scale-95 transition-all cursor-pointer"
              >
                <Receipt className="w-4 h-4 text-amber-500" />
                <span>Input Nota Walk-In</span>
              </button>
            </div>

            <a
              href={`https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20konsultasi`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800/60 text-neutral-800 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-amber-500 text-xs font-semibold"
            >
              <PhoneCall className="w-4 h-4 text-amber-500" />
              <span>WhatsApp</span>
            </a>

            {isAdminAuthenticated ? (
              <button
                onClick={() => {
                  handleTabChange('admin');
                  setMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-amber-500 text-xs font-bold"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </button>
            ) : (
              <button
                onClick={handleLoginClick}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800/60 text-neutral-700 dark:text-neutral-300 hover:text-neutral-950 dark:hover:text-white text-xs font-medium"
              >
                <LogIn className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                <span>Masuk Staf</span>
              </button>
            )}
          </div>

          {canInstall && (
            <button
              onClick={() => {
                installPwa();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/20 to-amber-500/5 border border-amber-500/40 text-amber-500 text-xs font-bold transition-all active:scale-98 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <Download className="w-4 h-4 text-amber-500" />
                <span>Pasang Aplikasi LUTECH di HP</span>
              </div>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-amber-500 text-black">INSTALL</span>
            </button>
          )}

          {isAdminAuthenticated && (
            <button
              onClick={() => {
                onAdminLogout();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-neutral-900 border border-neutral-800/60 text-red-400 text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar dari Admin</span>
            </button>
          )}
        </div>
      )}
    </header>
  );
};

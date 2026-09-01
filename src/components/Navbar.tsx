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
  User
} from 'lucide-react';
import { CompanyInfo, StaffUser } from '../types';
import { initialCompanyInfo } from '../data/initialData';
import { LutechLogo } from './LutechLogo';
import { ThemeToggle } from './ThemeToggle';

interface NavbarProps {
  currentTab?: string;
  currentView?: string;
  setCurrentTab?: (tab: string) => void;
  onNavigate?: (tab: string) => void;
  onOpenBooking?: () => void;
  onOpenTracker?: () => void;
  onOpenAiConsultant?: () => void;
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
    { id: 'portfolio', label: 'Video & Reels', icon: Instagram, badge: 'Instagram' },
    { id: 'tracker', label: 'Lacak Tiket', icon: Search, badge: activeTicketsCount > 0 ? `${activeTicketsCount} Aktif` : undefined },
  ];

  const handleNavClick = (id: string) => {
    if (id === 'ai-consult') {
      onOpenAiConsultant();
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
    <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-2xl border-b border-neutral-800/60 shadow-md shadow-black/40 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo */}
          <div 
            id="brand-logo-btn"
            onClick={() => handleTabChange('home')}
            className="cursor-pointer group py-1"
          >
            <LutechLogo size="md" />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden xl:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    item.highlight 
                      ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30 hover:border-amber-500 hover:bg-amber-500/20 font-semibold'
                      : isActive 
                        ? 'bg-neutral-800 text-amber-500 border border-amber-500/20 shadow-sm font-semibold' 
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${item.highlight ? 'text-amber-500' : isActive ? 'text-amber-500' : 'text-neutral-500'}`} />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-neutral-800 text-amber-500 border border-amber-500/40">
                      {item.badge}
                    </span>
                  )}
                  {item.highlight && (
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Medium Screen Navigation (Compact) */}
          <nav className="hidden md:flex xl:hidden items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-md-${item.id}`}
                  onClick={() => handleNavClick(item.id)}
                  title={item.label}
                  className={`relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                    item.highlight 
                      ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30 hover:border-amber-500 hover:bg-amber-500/20 font-semibold'
                      : isActive 
                        ? 'bg-neutral-800 text-amber-500 border border-amber-500/20 shadow-sm font-semibold' 
                        : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${item.highlight ? 'text-amber-500' : isActive ? 'text-amber-500' : 'text-neutral-500'}`} />
                  <span className="whitespace-nowrap">{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] font-bold px-1 py-0.2 rounded-full bg-neutral-800 text-amber-500 border border-amber-500/40">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-2.5">
            {/* Global Theme Toggle Button */}
            <ThemeToggle />

            <a
              href={`https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20konsultasi%20servis%20PC/Laptop`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800/60 text-neutral-300 hover:text-amber-500 hover:border-amber-500/40 text-xs font-semibold transition-colors whitespace-nowrap"
            >
              <PhoneCall className="w-3.5 h-3.5 text-amber-500" />
              <span>WA: {safeCompany.phone}</span>
            </a>

            {/* Auth / Admin State Button */}
            {isAdminAuthenticated ? (
              <div className="flex items-center gap-1.5">
                <button
                  id="nav-admin-dashboard-btn"
                  onClick={() => handleTabChange('admin')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                    activeTab === 'admin'
                      ? 'bg-amber-500 text-black shadow-md shadow-amber-900/30'
                      : 'bg-amber-500/10 text-amber-500 border border-amber-500/30 hover:bg-amber-500/20'
                  }`}
                >
                  {currentStaffUser?.avatarUrl ? (
                    <img 
                      src={currentStaffUser.avatarUrl} 
                      alt={currentStaffUser.name} 
                      className="w-5 h-5 rounded-full object-cover border border-amber-500/50" 
                    />
                  ) : (
                    <LayoutDashboard className="w-3.5 h-3.5" />
                  )}
                  <span>{currentStaffUser ? currentStaffUser.name.split(' ')[0] : 'Dashboard'}</span>
                </button>
                <button
                  id="nav-admin-logout-btn"
                  onClick={onAdminLogout}
                  title="Keluar / Logout"
                  className="p-2 rounded-xl bg-neutral-900 border border-neutral-800/60 text-neutral-400 hover:text-red-400 hover:border-red-500/40 transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="nav-login-btn"
                onClick={handleLoginClick}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800/60 text-neutral-300 hover:text-white hover:border-neutral-700 text-xs font-medium transition-all whitespace-nowrap"
                title="Masuk Akun / Staf"
              >
                <User className="w-3.5 h-3.5 text-neutral-400" />
                <span>Masuk</span>
              </button>
            )}

            <button
              id="cta-booking-navbar-btn"
              onClick={onOpenBooking}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-sm shadow-md shadow-amber-900/20 active:scale-95 transition-all whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4 text-black" />
              <span>Daftar Servis</span>
            </button>
          </div>

          {/* Tablet & Small Screen Action & Hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle size="sm" />

            <button
              id="cta-booking-mobile-quick"
              onClick={onOpenBooking}
              className="px-3 py-1.5 rounded-lg bg-amber-500 text-black font-extrabold text-xs shadow-sm"
            >
              Servis
            </button>
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl bg-neutral-900 border border-neutral-800/60 text-neutral-400 hover:text-white"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-black/95 backdrop-blur-3xl border-b border-neutral-800/60 px-4 pt-2 pb-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium ${
                  isActive ? 'bg-neutral-800 text-amber-500 font-semibold' : 'text-neutral-400 hover:bg-neutral-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5 text-amber-500" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-neutral-900 text-amber-500 border border-amber-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
          
          <div className="pt-4 flex flex-col gap-2 border-t border-neutral-800/60">
            <button
              onClick={() => {
                onOpenBooking();
                setMobileMenuOpen(false);
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-500 text-black font-extrabold text-sm shadow-md"
            >
              <PlusCircle className="w-4 h-4 text-black" />
              <span>Daftar Servis Baru (Isi Form)</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <a
                href={`https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20ingin%20konsultasi`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800/60 text-neutral-400 hover:text-amber-500 text-xs font-semibold"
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
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-xs font-semibold"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>
              ) : (
                <button
                  onClick={handleLoginClick}
                  className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800/60 text-neutral-300 hover:text-amber-500 text-xs font-medium"
                >
                  <LogIn className="w-4 h-4 text-amber-500" />
                  <span>Masuk Staf</span>
                </button>
              )}
            </div>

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
        </div>
      )}
    </header>
  );
};

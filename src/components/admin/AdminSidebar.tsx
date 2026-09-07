import React from 'react';
import {
  CreditCard, 
  LayoutDashboard, 
  Laptop, 
  Wrench, 
  Instagram, 
  HelpCircle, 
  Settings, 
  LogOut, 
  ExternalLink, 
  X, 
  ShieldCheck 
} from 'lucide-react';
import { StaffUser } from '../../types';
import { LutechLogo } from '../LutechLogo';
import { ThemeToggle } from '../ThemeToggle';

export type AdminTab = 'dashboard' | 'tickets' | 'payments' | 'services' | 'portfolios' | 'faq' | 'settings';

interface AdminSidebarProps {
  activeTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  currentStaffUser: StaffUser | null;
  ticketsCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onExitToWebsite: () => void;
  onLogout: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  activeTab,
  onSelectTab,
  currentStaffUser,
  ticketsCount,
  mobileOpen,
  onCloseMobile,
  onExitToWebsite,
  onLogout,
}) => {
  const navLinks: { id: AdminTab; label: string; icon: React.ElementType; badge?: string }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'tickets', label: 'Tickets', icon: Laptop, badge: ticketsCount > 0 ? `${ticketsCount}` : undefined },
    { id: 'services', label: 'Services', icon: Wrench },
    { id: 'portfolios', label: 'Portfolios', icon: Instagram },
    { id: 'faq', label: 'FAQ', icon: HelpCircle },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleTabClick = (id: AdminTab) => {
    onSelectTab(id);
    onCloseMobile();
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-xs md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        id="admin-sidebar"
        className={`
          fixed md:relative top-0 bottom-0 left-0 z-50 md:z-20
          w-64 min-w-[16rem] h-full bg-white dark:bg-neutral-900 border-r border-neutral-200 dark:border-neutral-800
          flex flex-col justify-between transition-transform duration-300 ease-in-out shadow-xl md:shadow-none shrink-0 overflow-y-auto
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Header Branding */}
        <div className="p-4 sm:p-5 border-b border-neutral-200 dark:border-neutral-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <LutechLogo variant="icon" size="sm" className="shrink-0" />
            <div className="min-w-0">
              <h2 className="font-heading font-black text-sm text-neutral-950 dark:text-white leading-tight tracking-wide truncate">
                LUTECH PADANG
              </h2>
              <span className="text-[10px] font-bold text-amber-600 dark:text-amber-500 tracking-wider flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                ADMIN PORTAL
              </span>
            </div>
          </div>
          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
            aria-label="Tutup Menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Authenticated Staff User Profile Card */}
        {currentStaffUser && (
          <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950/40 shrink-0">
            <div className="flex items-center gap-3">
              <img
                src={currentStaffUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'}
                alt={currentStaffUser.name}
                className="w-9 h-9 rounded-xl object-cover border border-amber-500/40 shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <p className="text-xs font-bold text-neutral-900 dark:text-white truncate">
                    {currentStaffUser.name}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="text-[10px] font-semibold text-amber-700 dark:text-amber-400 bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-300/40 truncate">
                    {currentStaffUser.roleLabel || 'Administrator'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Primary Navigation Links (Dashboard, Tickets, Services, Portfolios, FAQ, Settings) */}
        <nav className="p-3 flex-1 overflow-y-auto space-y-1">
          <p className="px-3 pb-2 text-[10px] font-extrabold uppercase tracking-wider text-neutral-400 dark:text-neutral-500">
            Navigasi Manajemen
          </p>

          {navLinks.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`admin-nav-${item.id}`}
                onClick={() => handleTabClick(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between transition-all cursor-pointer ${
                  isActive
                    ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                    : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800/80 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-neutral-950' : 'text-neutral-500 dark:text-neutral-400'}`} />
                  <span className="truncate">{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 ${
                    isActive ? 'bg-neutral-950 text-amber-400' : 'bg-neutral-200 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-neutral-200 dark:border-neutral-800 space-y-1.5 bg-neutral-50/60 dark:bg-neutral-950/20 shrink-0">
          <button
            id="admin-btn-view-website"
            onClick={onExitToWebsite}
            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span className="truncate">Kembali ke Website Publik</span>
          </button>

          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">Tema Tampilan</span>
            <ThemeToggle size="sm" />
          </div>

          <button
            id="admin-btn-logout"
            onClick={onLogout}
            className="w-full px-3 py-2 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center gap-2 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Keluar Akun (Logout)</span>
          </button>
        </div>
      </aside>
    </>
  );
};

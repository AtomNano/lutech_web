import React from 'react';
import { 
  MapPin, 
  Phone, 
  Clock, 
  Instagram, 
  ShieldCheck, 
  ArrowUpRight,
  CheckCircle2,
  Zap,
  Award
} from 'lucide-react';
import { CompanyInfo } from '../types';
import { initialCompanyInfo } from '../data/initialData';
import { LutechLogo } from './LutechLogo';
import { ThemeToggle } from './ThemeToggle';

interface FooterProps {
  companyInfo?: CompanyInfo;
  onNavigate?: (_tab: string) => void;
  onOpenBooking?: () => void;
  onOpenWalkIn?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ 
  companyInfo = initialCompanyInfo, 
  onNavigate = (_tab: string) => {}, 
  onOpenBooking = () => {},
  onOpenWalkIn = () => {}
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  return (
    <footer className="bg-white dark:bg-[#0D0D0D] border-t border-neutral-200 dark:border-[#2B2B2B] text-neutral-600 dark:text-neutral-400 text-sm transition-colors">
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-14 sm:pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          
          {/* Col 1: About LUTECH */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <LutechLogo size="md" />
            </div>
            <p className="text-xs text-neutral-700 dark:text-neutral-300 leading-relaxed font-medium">
              {safeCompany.description}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={safeCompany.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-[#1A1A1A] border border-neutral-300 dark:border-[#2B2B2B] flex items-center justify-center text-neutral-800 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-[#FFC107] hover:border-amber-500/50 transition-all shadow-sm"
                title="Instagram @lutech_padang"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={`https://wa.me/${safeCompany.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-neutral-100 dark:bg-[#1A1A1A] border border-neutral-300 dark:border-[#2B2B2B] flex items-center justify-center text-neutral-800 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-[#FFC107] hover:border-amber-500/50 transition-all shadow-sm"
                title="WhatsApp Hotline"
              >
                <Phone className="w-5 h-5 text-amber-600 dark:text-[#FFC107]" />
              </a>
            </div>
          </div>

          {/* Col 2: Services List based on brand identity */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-neutral-950 dark:text-white text-base">4 Layanan Utama</h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0" />
                <span>INSTALL & UPGRADE (OS & Software)</span>
              </li>
              <li className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0" />
                <span>DIAGNOSA & PERBAIKAN (Mobo/IC Power)</span>
              </li>
              <li className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0" />
                <span>CLEANING & PERAWATAN (Deep Clean Fan)</span>
              </li>
              <li className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0" />
                <span>UPGRADE PERFORMA (SSD/RAM/Custom PC)</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Navigation */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-neutral-950 dark:text-white text-base">Ekosistem LUTECH</h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <button 
                  onClick={() => {
                    onNavigate('home');
                    setTimeout(() => {
                      const el = document.getElementById('ecosystem-hub');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }} 
                  className="hover:text-amber-600 dark:hover:text-[#FFC107] transition-colors flex items-center gap-1"
                >
                  <span>Lutech Service (PC, Laptop & Tracking)</span>
                  <ArrowUpRight className="w-3 h-3 text-amber-600 dark:text-[#FFC107]" />
                </button>
              </li>
              <li>
                <button 
                  onClick={() => {
                    onNavigate('home');
                    setTimeout(() => {
                      const el = document.getElementById('ecosystem-hub');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }} 
                  className="hover:text-cyan-500 dark:hover:text-cyan-400 transition-colors flex items-center gap-1"
                >
                  <span>Lutech IoT (Smart Devices & Otomasi)</span>
                  <ArrowUpRight className="w-3 h-3 text-cyan-500" />
                </button>
              </li>
              <li>
                <a 
                  href="https://code.luthfiserver.site" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="hover:text-violet-500 dark:hover:text-violet-400 transition-colors flex items-center gap-1"
                >
                  <span>Lutech Code (Software House)</span>
                  <ArrowUpRight className="w-3 h-3 text-violet-500" />
                </a>
              </li>
              <li>
                <button onClick={() => onNavigate('tracker')} className="hover:text-amber-600 dark:hover:text-[#FFC107] transition-colors flex items-center gap-1">
                  <span>Cek Progres Tiket Servis</span>
                  <ArrowUpRight className="w-3 h-3 text-amber-600 dark:text-[#FFC107]" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-300 transition-colors flex items-center gap-1">
                  <span>Portal Staf & Teknisi (Login)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Location & Operating Hours */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-neutral-950 dark:text-white text-base">Lokasi & Kontak</h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0 mt-0.5" />
                <span className="text-neutral-800 dark:text-neutral-200">{safeCompany.address}, {safeCompany.city}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0" />
                <span className="text-neutral-800 dark:text-neutral-200 font-semibold">{safeCompany.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-neutral-500 dark:text-[#FFC107] shrink-0" />
                <span className="text-neutral-700 dark:text-neutral-300">{safeCompany.operatingHours}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0" />
                <span className="text-amber-700 dark:text-[#FFC107] font-bold">Garansi Servis Resmi & Sparepart</span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={safeCompany.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-[#1A1A1A] dark:hover:bg-[#2B2B2B] border border-neutral-300 dark:border-[#2B2B2B] text-amber-800 dark:text-[#FFC107] text-xs font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Buka di Google Maps</span>
              </a>
            </div>
          </div>

        </div>

        <div className="mt-12 pt-6 border-t border-neutral-200 dark:border-[#2B2B2B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-600 dark:text-neutral-400">
          <p>© {new Date().getFullYear()} LUTECH Service & Solution. Solusi Terpercaya PC & Laptop Anda di Kota Padang.</p>
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-end">
            <ThemeToggle size="sm" />
            <span className="text-neutral-600 dark:text-neutral-400">Instagram: <a href={safeCompany.instagram} target="_blank" rel="noopener noreferrer" className="text-amber-700 dark:text-[#FFC107] hover:underline font-semibold">{safeCompany.instagramHandle}</a></span>
            <span>•</span>
            <span className="text-neutral-600 dark:text-neutral-400">WhatsApp: <a href={`https://wa.me/${safeCompany.whatsapp}`} className="text-amber-700 dark:text-[#FFC107] hover:underline font-semibold">{safeCompany.phone}</a></span>
          </div>
        </div>
      </div>
    </footer>
  );
};

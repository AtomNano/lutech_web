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
}

export const Footer: React.FC<FooterProps> = ({ 
  companyInfo = initialCompanyInfo, 
  onNavigate = (_tab: string) => {}, 
  onOpenBooking = () => {} 
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  return (
    <footer className="bg-[#0D0D0D] border-t border-[#2B2B2B] text-neutral-400 text-sm">
      <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 pt-14 sm:pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          
          {/* Col 1: About LUTECH */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <LutechLogo size="md" />
            </div>
            <p className="text-xs text-neutral-300 leading-relaxed font-medium">
              {safeCompany.description}
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href={safeCompany.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B] flex items-center justify-center text-neutral-300 hover:text-[#FFC107] hover:border-[#FFC107]/50 transition-all shadow-sm"
                title="Instagram @lutech_padang"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href={`https://wa.me/${safeCompany.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B] flex items-center justify-center text-neutral-300 hover:text-[#FFC107] hover:border-[#FFC107]/50 transition-all shadow-sm"
                title="WhatsApp Hotline"
              >
                <Phone className="w-5 h-5 text-[#FFC107]" />
              </a>
            </div>
          </div>

          {/* Col 2: Services List based on brand identity */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-white text-base">4 Layanan Utama</h4>
            <ul className="space-y-2.5 text-xs font-medium">
              <li className="flex items-center gap-2 hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span>INSTALL & UPGRADE (OS & Software)</span>
              </li>
              <li className="flex items-center gap-2 hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span>DIAGNOSA & PERBAIKAN (Mobo/IC Power)</span>
              </li>
              <li className="flex items-center gap-2 hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span>CLEANING & PERAWATAN (Deep Clean Fan)</span>
              </li>
              <li className="flex items-center gap-2 hover:text-[#FFC107] cursor-pointer transition-colors" onClick={() => onNavigate('services')}>
                <CheckCircle2 className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span>UPGRADE PERFORMA (SSD/RAM/Custom PC)</span>
              </li>
            </ul>
          </div>

          {/* Col 3: Quick Navigation */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-white text-base">Akses Cepat</h4>
            <ul className="space-y-2 text-xs font-medium">
              <li>
                <button onClick={onOpenBooking} className="hover:text-[#FFC107] transition-colors flex items-center gap-1">
                  <span>Form Pendaftaran Servis</span>
                  <ArrowUpRight className="w-3 h-3 text-[#FFC107]" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('tracker')} className="hover:text-[#FFC107] transition-colors flex items-center gap-1">
                  <span>Cek Progres Tiket Servis</span>
                  <ArrowUpRight className="w-3 h-3 text-[#FFC107]" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('portfolio')} className="hover:text-[#FFC107] transition-colors flex items-center gap-1">
                  <span>Galeri Video Reels ({safeCompany.instagramHandle})</span>
                  <ArrowUpRight className="w-3 h-3 text-[#FFC107]" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-[#FFC107] transition-colors flex items-center gap-1">
                  <span>Daftar Layanan & Garansi</span>
                  <ArrowUpRight className="w-3 h-3 text-[#FFC107]" />
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('admin')} className="text-neutral-500 hover:text-neutral-300 transition-colors flex items-center gap-1">
                  <span>Portal Staf & Teknisi (Login)</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Location & Operating Hours */}
          <div className="space-y-3">
            <h4 className="font-heading font-bold text-white text-base">Lokasi & Kontak</h4>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#FFC107] shrink-0 mt-0.5" />
                <span className="text-neutral-200">{safeCompany.address}, {safeCompany.city}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span className="text-neutral-200 font-semibold">{safeCompany.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span>{safeCompany.operatingHours}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#FFC107] shrink-0" />
                <span className="text-[#FFC107] font-bold">Garansi Servis Resmi & Sparepart</span>
              </div>
            </div>

            <div className="pt-2">
              <a
                href={safeCompany.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1A1A1A] border border-[#2B2B2B] text-[#FFC107] hover:bg-[#2B2B2B] text-xs font-semibold transition-colors"
              >
                <MapPin className="w-3.5 h-3.5" />
                <span>Buka di Google Maps</span>
              </a>
            </div>
          </div>

        </div>

        <div className="mt-12 pt-6 border-t border-[#2B2B2B] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-400">
          <p>© {new Date().getFullYear()} LUTECH Service & Solution. Solusi Terpercaya PC & Laptop Anda di Kota Padang.</p>
          <div className="flex items-center gap-4 flex-wrap justify-center sm:justify-end">
            <ThemeToggle size="sm" />
            <span className="text-neutral-400">Instagram: <a href={safeCompany.instagram} target="_blank" rel="noopener noreferrer" className="text-[#FFC107] hover:underline font-semibold">{safeCompany.instagramHandle}</a></span>
            <span>•</span>
            <span className="text-neutral-400">WhatsApp: <a href={`https://wa.me/${safeCompany.whatsapp}`} className="text-[#FFC107] hover:underline font-semibold">{safeCompany.phone}</a></span>
          </div>
        </div>
      </div>
    </footer>
  );
};

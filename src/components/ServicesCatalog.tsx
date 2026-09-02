import React, { useState } from 'react';
import { 
  Cpu, 
  Wrench, 
  Fan, 
  Monitor, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  ArrowRight, 
  ChevronDown, 
  ChevronUp, 
  HelpCircle, 
  PhoneCall,
  Zap,
  Activity,
  Layers
} from 'lucide-react';
import { CompanyInfo, ServiceCategory, ServicePackage } from '../types';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';
import { ServicesSkeleton } from './Skeletons';

interface ServicesCatalogProps {
  companyInfo?: CompanyInfo;
  onSelectService?: (_category: ServiceCategory) => void;
  onOpenBooking?: () => void;
  isLoading?: boolean;
}

const FAQS = [
  {
    q: 'Berapa lama estimasi pengerjaan servis di LUTECH Padang?',
    a: 'Untuk kerusakan ringan seperti cleaning & repaste thermal paste, perbaikan engsel, atau ganti LCD/keyboard bisa ditunggu (1 - 4 jam). Untuk kasus motherboard mati total atau short circuit membutuhkan 1 - 3 hari kerja untuk diagnosa osiloskop dan running test stabil.'
  },
  {
    q: 'Apakah ada garansi untuk setiap servis dan penggantian sparepart?',
    a: 'Tentu saja! LUTECH memberikan garansi resmi mulai dari 30 hari hingga 90 hari untuk servis motherboard & hardware, serta garansi part original 3 bulan hingga 2 tahun (tergantung part yang diganti).'
  },
  {
    q: 'Apakah LUTECH melayani jemput antar laptop/PC di wilayah Kota Padang?',
    a: 'Ya, kami melayani antar-jemput unit di seluruh area Kota Padang (Padang Utara, Barat, Timur, Kuranji, Pauh, Lubuk Begalung, Nanggalo, dll). Anda cukup memilih opsi jemput saat mengisi form booking.'
  },
  {
    q: 'Bagaimana jika setelah dicek, laptop saya tidak bisa diperbaiki atau biaya melebihi budget?',
    a: 'Di LUTECH, transparansi adalah prioritas. Jika setelah diagnosa Anda memutuskan untuk tidak melanjutkan servis karena kendala budget, unit akan dikembalikan secara utuh tanpa biaya servis tersembunyi.'
  }
];

export const ServicesCatalog: React.FC<ServicesCatalogProps> = ({
  companyInfo = initialCompanyInfo,
  onSelectService = (_category: ServiceCategory) => {},
  onOpenBooking = () => {},
  isLoading = false,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const [services] = useState<ServicePackage[]>(() => StorageService.getServices());
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  if (isLoading) {
    return <ServicesSkeleton />;
  }

  const getIcon = (name: string) => {
    switch (name) {
      case 'Cpu': return Cpu;
      case 'Wrench': return Wrench;
      case 'Fan': return Fan;
      case 'Monitor': return Monitor;
      case 'Activity': return Activity;
      case 'Zap': return Zap;
      default: return Wrench;
    }
  };

  const getCategoryCode = (id: string): ServiceCategory => {
    switch (id) {
      case 'srv-1': return 'mati_total';
      case 'srv-2': return 'engsel_body';
      case 'srv-3': return 'thermal_maintenance';
      case 'srv-4': return 'rakit_pc';
      case 'srv-5': return 'ganti_lcd';
      case 'srv-6': return 'konsultasi';
      default: return 'mati_total';
    }
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      
      {/* Header Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#1A1A1A] border border-[#FFC107]/40 text-[#FFC107] text-xs font-bold">
          <Wrench className="w-3.5 h-3.5" />
          <span>LUTECH SERVICE & SOLUTION</span>
        </div>
        <h1 className="font-heading font-black text-3xl sm:text-4xl lg:text-5xl text-white">
          Katalog Layanan & <span className="text-[#FFC107]">Solusi IT Padang</span>
        </h1>
        <p className="text-neutral-300 text-sm sm:text-base leading-relaxed">
          {safeCompany.description}
        </p>
      </div>

      {/* 4 Brand Service Pillars Visual Badges */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#141414] border border-[#2B2B2B] hover:border-[#FFC107]/50 transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center mb-3">
            <Layers className="w-5 h-5 text-[#FFC107]" />
          </div>
          <h3 className="font-heading font-black text-sm text-white uppercase tracking-wider">INSTALL & UPGRADE</h3>
          <p className="text-xs text-neutral-400 mt-1">Windows/macOS, software kerja, optimasi boot & setup driver.</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#141414] border border-[#2B2B2B] hover:border-[#FFC107]/50 transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center mb-3">
            <Activity className="w-5 h-5 text-[#FFC107]" />
          </div>
          <h3 className="font-heading font-black text-sm text-white uppercase tracking-wider">DIAGNOSA & PERBAIKAN</h3>
          <p className="text-xs text-neutral-400 mt-1">Mati total, short IC power, motherboard, chipset, layar LCD & engsel.</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#141414] border border-[#2B2B2B] hover:border-[#FFC107]/50 transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center mb-3">
            <Fan className="w-5 h-5 text-[#FFC107]" />
          </div>
          <h3 className="font-heading font-black text-sm text-white uppercase tracking-wider">CLEANING & PERAWATAN</h3>
          <p className="text-xs text-neutral-400 mt-1">Deep clean debu fan pendingin, repasting pasta thermal premium.</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#141414] border border-[#2B2B2B] hover:border-[#FFC107]/50 transition-all">
          <div className="w-10 h-10 rounded-xl bg-[#FFC107]/10 border border-[#FFC107]/30 flex items-center justify-center mb-3">
            <Zap className="w-5 h-5 text-[#FFC107]" />
          </div>
          <h3 className="font-heading font-black text-sm text-white uppercase tracking-wider">UPGRADE PERFORMA</h3>
          <p className="text-xs text-neutral-400 mt-1">SSD NVMe kencang, upgrade RAM dual channel, rakit PC custom.</p>
        </div>
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {services.map((service) => {
          const Icon = getIcon(service.iconName);
          return (
            <div
              key={service.id}
              className={`relative rounded-2xl bg-[#141414] border p-6 flex flex-col justify-between shadow-xl transition-all duration-300 hover:-tranneutral-y-1.5 ${
                service.popular 
                  ? 'border-[#FFC107] ring-1 ring-[#FFC107]/30' 
                  : 'border-[#2B2B2B] hover:border-neutral-700'
              }`}
            >
              {service.popular && (
                <div className="absolute -top-3 right-6 px-3 py-0.5 rounded-full bg-[#FFC107] text-black text-[10px] font-black tracking-wider uppercase shadow-md">
                  Paling Diminati
                </div>
              )}

              <div className="space-y-4">
                
                {/* Icon & Category */}
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-[#1A1A1A] border border-[#FFC107]/30 flex items-center justify-center">
                    <Icon className="w-6 h-6 text-[#FFC107]" />
                  </div>
                  <span className="text-xs font-semibold text-neutral-300 bg-[#0D0D0D] px-2.5 py-1 rounded-md border border-[#2B2B2B]">
                    {service.category}
                  </span>
                </div>

                {/* Title & Short Description */}
                <div>
                  <h3 className="font-heading font-bold text-lg text-white group-hover:text-[#FFC107]">
                    {service.title}
                  </h3>
                  <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                    {service.shortDesc}
                  </p>
                </div>

                {/* Pricing & Time Badges */}
                <div className="p-3.5 rounded-xl bg-[#0D0D0D] border border-[#2B2B2B] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-neutral-400 font-medium">Mulai dari:</span>
                    <span className="font-mono font-black text-base text-[#FFC107]">
                      {formatRupiah(service.startingPrice)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-neutral-300 pt-1 border-t border-[#2B2B2B]">
                    <span className="flex items-center gap-1 font-medium">
                      <Clock className="w-3.5 h-3.5 text-[#FFC107]" />
                      {service.estimatedTime}
                    </span>
                    <span className="flex items-center gap-1 text-[#FFC107] font-semibold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {service.warranty}
                    </span>
                  </div>
                </div>

                {/* Included Features */}
                <div className="space-y-2 pt-2">
                  <p className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Keunggulan & Cakupan:
                  </p>
                  <ul className="space-y-1.5 text-xs text-neutral-300">
                    {service.includedFeatures.map((feat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFC107] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

              </div>

              {/* Action CTA */}
              <div className="pt-6 mt-6 border-t border-[#2B2B2B]">
                <button
                  id={`book-service-${service.id}`}
                  onClick={() => {
                    onSelectService(getCategoryCode(service.id));
                    onOpenBooking();
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-black text-xs flex items-center justify-center gap-2 shadow-md shadow-[#FFC107]/20 active:scale-95 transition-all"
                >
                  <span>Pesan Servis Ini</span>
                  <ArrowRight className="w-3.5 h-3.5 text-black" />
                </button>
              </div>

            </div>
          );
        })}
      </div>

      {/* FAQ Section */}
      <div className="max-w-3xl mx-auto space-y-6 pt-10 border-t border-[#2B2B2B]">
        <div className="text-center space-y-2">
          <h2 className="font-heading font-black text-2xl text-white flex items-center justify-center gap-2">
            <HelpCircle className="w-5 h-5 text-[#FFC107]" />
            <span>Pertanyaan yang Sering Diajukan (FAQ)</span>
          </h2>
          <p className="text-xs text-neutral-400">
            Seputar prosedur servis, garansi pengerjaan, dan ketentuan di LUTECH Padang
          </p>
        </div>

        <div className="space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openFaqIndex === index;
            return (
              <div
                key={index}
                className="rounded-2xl bg-[#141414] border border-[#2B2B2B] overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : index)}
                  className="w-full px-5 py-4 text-left flex items-center justify-between text-sm font-bold text-white hover:text-[#FFC107] transition-colors"
                >
                  <span>{faq.q}</span>
                  {isOpen ? <ChevronUp className="w-4 h-4 text-[#FFC107] shrink-0" /> : <ChevronDown className="w-4 h-4 text-neutral-400 shrink-0" />}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-xs text-neutral-300 leading-relaxed border-t border-[#2B2B2B] pt-3 font-medium">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Still Have Questions? */}
        <div className="p-6 rounded-2xl bg-[#141414] border border-[#FFC107]/40 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left shadow-lg">
          <div>
            <h4 className="font-heading font-black text-white text-base">Punya Kerusakan Laptop / PC Lain?</h4>
            <p className="text-xs text-neutral-300 mt-0.5">Konsultasikan langsung dengan teknisi LUTECH Padang via WhatsApp (Gratis!)</p>
          </div>
          <a
            href={`https://wa.me/${safeCompany.whatsapp}?text=Halo%20LUTECH%20Padang,%20saya%20mau%20tanya%20estimasi%20biaya%20servis`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-extrabold text-xs flex items-center gap-2 shrink-0 shadow-lg shadow-[#FFC107]/20 transition-all"
          >
            <PhoneCall className="w-4 h-4 text-black" />
            <span>Chat WhatsApp Teknisi ({safeCompany.phone})</span>
          </a>
        </div>
      </div>

    </div>
  );
};

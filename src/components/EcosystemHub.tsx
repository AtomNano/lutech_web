import React, { useState } from 'react';
import { 
  Wrench, 
  Cpu, 
  Code2, 
  ArrowRight, 
  ExternalLink, 
  Search, 
  Calendar, 
  Wifi, 
  CheckCircle2, 
  Sparkles, 
  PhoneCall, 
  Layers, 
  Activity, 
  Home, 
  Gauge, 
  Terminal,
  ShieldCheck,
  ChevronRight,
  X
} from 'lucide-react';
import { CompanyInfo } from '../types';

interface EcosystemHubProps {
  companyInfo?: CompanyInfo;
  onNavigateToBooking: () => void;
  onNavigateToTracking: () => void;
  onNavigateToServices: () => void;
}

export const EcosystemHub: React.FC<EcosystemHubProps> = ({
  companyInfo,
  onNavigateToBooking,
  onNavigateToTracking,
  onNavigateToServices,
}) => {
  const [selectedIotModal, setSelectedIotModal] = useState(false);
  const whatsappNum = companyInfo?.whatsapp || '6282284992910';

  const iotSolutions = [
    {
      title: 'Smart Home & Building Automation',
      desc: 'Kontrol pencahayaan, suhu, pendingin ruangan, dan relay otomatis via smartphone atau jadwal cerdas.',
      icon: Home,
      features: ['Remote AC & Lighting Switch', 'Automated Energy Scheduling', 'App & Voice Integration']
    },
    {
      title: 'Industrial & Agri-Tech Telemetry',
      desc: 'Monitoring sensor jarak jauh seperti kelembaban, suhu, pH, dan level air dengan data logging real-time.',
      icon: Gauge,
      features: ['Real-time Cloud Dashboard', 'Automatic Threshold Alerts', 'Historical Data & Reporting']
    },
    {
      title: 'Custom Microcontroller & Hardware',
      desc: 'Pengembangan prototipe sistem cerdas menggunakan ESP32, STM32, Arduino, Raspberry Pi, dan custom PCB.',
      icon: Cpu,
      features: ['Firmware Development (C++/Python)', 'Sensor Interfacing & Bus Protocol', 'Custom 3D Printing & Enclosure']
    },
    {
      title: 'IoT Cloud Connectivity & MQTT',
      desc: 'Integrasi sistem perangkat fisik dengan server cloud broker MQTT, WebSockets, dan REST API yang aman.',
      icon: Wifi,
      features: ['Ultra-low Latency Protocols', 'Encrypted Device-to-Cloud Comms', 'Offline Fallback Logic']
    }
  ];

  return (
    <section id="ecosystem-hub" className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 py-12 lg:py-16">
      
      {/* Header Badge & Title */}
      <div className="text-center max-w-3xl mx-auto space-y-4 mb-12 lg:mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-600 dark:text-[#FFC107] text-xs font-semibold shadow-xs">
          <Layers className="w-3.5 h-3.5" />
          <span>LUTECH Multi-Business Ecosystem</span>
        </div>
        
        <h2 className="font-heading font-black text-2xl sm:text-3xl lg:text-4xl text-neutral-900 dark:text-white tracking-tight">
          Satu Ekosistem untuk Seluruh Kebutuhan <br className="hidden sm:inline" />
          <span className="text-amber-600 dark:text-[#FFC107]">Teknologi, Otomasi & Software</span>
        </h2>
        
        <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed">
          LUTECH menghadirkan tiga pilar terintegrasi: bengkel servis & tracking komputer profesional, 
          inovasi otomasi perangkat pintar IoT, serta rekayasa piranti lunak berskala modern.
        </p>
      </div>

      {/* 3 Distinct Business Divisions Cards */}
      <div 
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8 items-stretch"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))' }}
      >
        
        {/* DIVISION 1: LUTECH SERVICE (Core Repair & Tracking) */}
        <div className="relative group flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border-2 border-amber-500/30 dark:border-[#FFC107]/40 shadow-lg shadow-amber-500/5 hover:border-amber-500 dark:hover:border-[#FFC107] transition-all duration-300">
          <div className="space-y-6">
            
            {/* Top Indicator */}
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 dark:bg-[#FFC107]/10 border border-amber-500/20 text-amber-600 dark:text-[#FFC107] flex items-center justify-center">
                <Wrench className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700">
                Layanan Utama
              </span>
            </div>

            {/* Division Title & Tagline */}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-black text-2xl text-neutral-950 dark:text-white">Lutech Service</h3>
                <span className="text-xs px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-700 dark:text-[#FFC107] font-semibold">Aktif</span>
              </div>
              <p className="text-xs font-semibold text-amber-600 dark:text-[#FFC107] mt-1">
                Pusat Servis Komputer, Laptop & Tracking Real-Time
              </p>
            </div>

            {/* Division Description */}
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Solusi perbaikan hardware & software komputer, laptop, dan peripheral bergaransi. Dilengkapi tracking tiket digital transparan dan layanan jemput-antar Kota Padang.
            </p>

            {/* Key Division Features */}
            <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Pelacakan progress servis online real-time</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Garansi resmi workshop & bukti video/foto</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Layanan booking antar-jemput area Padang</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Estimasi biaya jelas & invoice QRIS instan</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-6 mt-6 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onNavigateToTracking}
                className="w-full py-2.5 px-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Search className="w-3.5 h-3.5 text-amber-500" />
                <span>Lacak Tiket</span>
              </button>
              <button
                onClick={onNavigateToBooking}
                className="w-full py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Booking Servis</span>
              </button>
            </div>
            
            <button
              onClick={onNavigateToServices}
              className="w-full py-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <span>Lihat Katalog Biaya & Layanan</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* DIVISION 2: LUTECH IOT (Smart Devices & Microcontrollers) */}
        <div className="relative group flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-cyan-500/60 dark:hover:border-cyan-500/50 shadow-sm hover:shadow-cyan-500/5 transition-all duration-300">
          <div className="space-y-6">
            
            {/* Top Indicator */}
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                <Cpu className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-cyan-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/40">
                Smart Devices
              </span>
            </div>

            {/* Division Title & Tagline */}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-black text-2xl text-neutral-950 dark:text-white">Lutech IoT</h3>
                <span className="text-xs px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-700 dark:text-cyan-300 font-semibold">Solusi Otomasi</span>
              </div>
              <p className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 mt-1">
                Perangkat Pintar, Sensor & Otomasi Kontrol Jarak Jauh
              </p>
            </div>

            {/* Division Description */}
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Pengembangan ekosistem Internet of Things: Smart Home & Office, telemetri pemantauan sensor lingkungan berbasis cloud, perancangan microcontroller (ESP32/STM32), serta purwarupa hardware.
            </p>

            {/* Key Division Features */}
            <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>Smart Home, Office & building automation</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>Monitoring sensor telemetri via cloud & dashboard</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>Pemrograman ESP32, STM32, Arduino & Pi</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>Desain prototipe PCB & housing 3D kustom</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-6 mt-6 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setSelectedIotModal(true)}
                className="w-full py-2.5 px-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Activity className="w-3.5 h-3.5 text-cyan-500" />
                <span>Eksplor Solusi</span>
              </button>
              <a
                href={`https://wa.me/${whatsappNum}?text=Halo%20LUTECH%20IoT,%20saya%20tertarik%20konsultasi%20proyek%20otomasi%20/%20perangkat%20cerdas%20IoT`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Konsultasi IoT</span>
              </a>
            </div>

            <button
              onClick={() => setSelectedIotModal(true)}
              className="w-full py-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <span>Pelajari Detail Arsitektur & Spesifikasi</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* DIVISION 3: LUTECH CODE (Software House & Programming Services) */}
        <div className="relative group flex flex-col justify-between p-6 sm:p-8 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-violet-500/60 dark:hover:border-violet-500/50 shadow-sm hover:shadow-violet-500/5 transition-all duration-300">
          <div className="space-y-6">
            
            {/* Top Indicator */}
            <div className="flex items-center justify-between">
              <div className="w-12 h-12 rounded-2xl bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 flex items-center justify-center">
                <Code2 className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-violet-50 dark:bg-violet-950/40 text-violet-700 dark:text-violet-300 border border-violet-200 dark:border-violet-800/40">
                Software House
              </span>
            </div>

            {/* Division Title & Tagline */}
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-heading font-black text-2xl text-neutral-950 dark:text-white">Lutech Code</h3>
                <span className="text-xs px-2 py-0.5 rounded-md bg-violet-500/20 text-violet-700 dark:text-violet-300 font-semibold">Live Site</span>
              </div>
              <p className="text-xs font-semibold text-violet-600 dark:text-violet-400 mt-1">
                Jasa Pembuatan Website, Web App & Sistem Kustom
              </p>
            </div>

            {/* Division Description */}
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
              Software engineering modern untuk digitalisasi bisnis: website representatif, SaaS, sistem POS/ERP kustom, integrasi API, dan infrastruktur cloud berskala tinggi.
            </p>

            {/* Key Division Features */}
            <div className="space-y-2.5 pt-2 border-t border-neutral-100 dark:border-neutral-800/80">
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                <span>Web Apps Modern (React, Next.js, Node, Laravel)</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                <span>Sistem Informasi Manajemen, POS & Dashboard</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                <span>Integrasi Payment Gateway, WhatsApp & Cloud</span>
              </div>
              <div className="flex items-start gap-2.5 text-xs text-neutral-700 dark:text-neutral-300">
                <CheckCircle2 className="w-4 h-4 text-violet-500 shrink-0 mt-0.5" />
                <span>Optimasi performa tinggi, UI/UX elegan & SEO</span>
              </div>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="pt-6 mt-6 border-t border-neutral-100 dark:border-neutral-800 space-y-2.5">
            <div className="grid grid-cols-2 gap-2">
              <a
                href="https://code.luthfiserver.site"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <span>Buka Website</span>
                <ExternalLink className="w-3.5 h-3.5 text-violet-500" />
              </a>
              <a
                href={`https://wa.me/${whatsappNum}?text=Halo%20LUTECH%20Code,%20saya%20ingin%20konsultasi%20pembuatan%20website%20/%20aplikasi`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-3 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                <span>Konsultasi Dev</span>
              </a>
            </div>

            <a
              href="https://code.luthfiserver.site"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2 rounded-xl text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors"
            >
              <span>Jelajahi Portofolio & Tech Stack</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

      </div>

      {/* LUTECH IOT SHOWCASE MODAL */}
      {selectedIotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl">
            
            <div className="flex items-center justify-between pb-4 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                  <Cpu className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-black text-xl text-neutral-900 dark:text-white">
                    Lutech IoT Showcase & Capabilities
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    Solusi Terintegrasi Hardware, Firmware & Cloud Telemetri
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIotModal(false)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Solution Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {iotSolutions.map((item, idx) => {
                const IconComponent = item.icon;
                return (
                  <div key={idx} className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700/60 space-y-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0">
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <h4 className="font-heading font-bold text-sm text-neutral-900 dark:text-white">{item.title}</h4>
                    </div>
                    <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                      {item.desc}
                    </p>
                    <div className="space-y-1.5 pt-1">
                      {item.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-[11px] text-neutral-600 dark:text-neutral-400">
                          <CheckCircle2 className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Hardware & Microcontroller Support */}
            <div className="p-4 rounded-2xl bg-neutral-100 dark:bg-black/60 border border-neutral-200 dark:border-neutral-800 space-y-2">
              <p className="text-xs font-bold text-neutral-900 dark:text-neutral-200">
                Platform Microcontroller & Protokol yang Didukung:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {['ESP32 Wi-Fi & BLE', 'STM32 ARM', 'Raspberry Pi / Linux SBC', 'Arduino Uno / Nano', 'MQTT & Mosquitto', 'HTTP REST / WebSocket', 'LoRa & Long-range RF', 'RS485 / Modbus Industrial'].map((chip, cIdx) => (
                  <span key={cIdx} className="text-[11px] px-2.5 py-1 rounded-lg bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 font-medium">
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            {/* Bottom Modal CTA */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-neutral-200 dark:border-neutral-800">
              <p className="text-xs text-neutral-500 dark:text-neutral-400 text-center sm:text-left">
                Punya rancangan sistem IoT atau butuh otomasi khusus? Konsultasikan langsung dengan teknisi kami.
              </p>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  onClick={() => setSelectedIotModal(false)}
                  className="w-1/2 sm:w-auto px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-bold hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  Tutup
                </button>
                <a
                  href={`https://wa.me/${whatsappNum}?text=Halo%20LUTECH%20IoT,%20saya%20ingin%20konsultasi%20rancangan%20proyek%20IoT`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-1/2 sm:w-auto px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>Diskusi via WhatsApp</span>
                </a>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};

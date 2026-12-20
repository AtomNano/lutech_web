import React, { useState } from 'react';
import {
  Cpu,
  Wrench,
  Code2,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  Send,
  Loader2,
  Menu,
  X,
  Radio,
} from 'lucide-react';
import { CompanyInfo, ProjectInquiry } from '../../types';
import { InquiryService } from '../../services/inquiryService';
import { ThemeToggle } from '../ThemeToggle';
import { SiteKey, navigateToSite } from '../../utils/siteRouter';

interface LutechIotSiteProps {
  companyInfo: CompanyInfo;
  onSwitchSite: (site: SiteKey) => void;
}

export const LutechIotSite: React.FC<LutechIotSiteProps> = ({
  companyInfo,
  onSwitchSite,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Order Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [category, setCategory] = useState('Tugas Akhir / Skripsi IoT');
  const [platformOrStack, setPlatformOrStack] = useState('ESP32-S3 (Wi-Fi & BLE)');
  const [budgetRange, setBudgetRange] = useState('Rp 500rb - Rp 1,5 Juta');
  const [deadline, setDeadline] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<ProjectInquiry | null>(null);

  const whatsappNum = companyInfo.whatsapp || '6282284992910';

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!customerName.trim() || !customerPhone.trim() || !projectTitle.trim() || !description.trim()) {
      setErrorMsg('Mohon lengkapi Nama, Nomor WhatsApp, Judul Proyek, dan Deskripsi Kebutuhan.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await InquiryService.submitInquiry({
        division: 'iot',
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        organization: organization.trim(),
        projectTitle: projectTitle.trim(),
        category,
        platformOrStack,
        budgetRange,
        deadline,
        description: description.trim(),
      });
      setSubmittedOrder(saved);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Gagal mengirim pesanan proyek. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppLink = (order: ProjectInquiry) => {
    const text = [
      `Halo *LUTECH IoT Lab*! Saya baru saja mengirim brief proyek:`,
      ``,
      `📌 *Kode Order:* ${order.id}`,
      `👤 *Nama:* ${order.customerName}`,
      order.organization ? `🎓 *Kampus/Instansi:* ${order.organization}` : null,
      `⚡ *Judul Proyek:* ${order.projectTitle}`,
      `📂 *Kategori:* ${order.category}`,
      `🔧 *Platform MCU:* ${order.platformOrStack}`,
      `💰 *Estimasi Budget:* ${order.budgetRange}`,
      order.deadline ? `📅 *Target Deadline:* ${order.deadline}` : null,
      `📝 *Deskripsi:* ${order.description}`,
      ``,
      `Mohon bantu estimasi dan jadwal diskusinya ya. Terima kasih!`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${whatsappNum}?text=${encodeURIComponent(text)}`;
  };

  const specs = [
    {
      code: '[SPEC // 01]',
      badge: '● SIDANG READY',
      title: 'Tugas Akhir, Skripsi & PKM Mikrokontroler',
      desc: 'Bimbingan hardware end-to-end mulai dari penentuan judul, perancangan skematik, coding firmware, troubleshooting wiring, hingga simulasi tanya jawab penguji sidang.',
      tags: ['ESP32-S3', 'STM32F4 RTOS', 'Arduino Mega', 'Raspberry Pi 4/5'],
      highlightTag: 'Garansi Sampai Lulus',
    },
    {
      code: '[SPEC // 02]',
      badge: 'PRECISION CALIBRATED',
      title: 'Custom Sensor & Industrial Actuator',
      desc: 'Integrasi transduser presisi tinggi, load cell industri, sensor pH & TDS ber-isolasi, MQ-series, flow meter air, serta aktuator motor stepper/servo dengan proteksi optocoupler.',
      tags: ['I2C / SPI / UART', 'PZEM-004T', 'pH & TDS', 'Optocoupler Relay'],
      highlightTag: 'Anti-Noise Wiring',
    },
    {
      code: '[SPEC // 03]',
      badge: 'REALTIME TELEMETRY',
      title: 'IoT Cloud, MQTT & Web Dashboard',
      desc: 'Hubungkan alat ke internet untuk pemantauan grafik real-time, histori data logging, kendali jarak jauh, hingga notifikasi otomatis ke Telegram & WhatsApp.',
      tags: ['MQTT v5.0', 'Firebase', 'Web Dashboard', 'Bot Telegram/WA'],
      highlightTag: 'Sync Lutech Code',
    },
    {
      code: '[SPEC // 04]',
      badge: 'FIELD DEPLOYABLE',
      title: 'Riset Lab, Agri-Tech & Custom PCB',
      desc: 'Prototipe sistem cerdas untuk riset dosen, smart greenhouse, monitoring kualitas air kolam, energi listrik, lengkap dengan desain PCB KiCad/EasyEDA dan enclosure 3D.',
      tags: ['LoRa 915MHz', 'RS485 Modbus', 'KiCad PCB', '3D Enclosure'],
      highlightTag: 'Skematik Lengkap',
    },
  ];

  const packages = [
    {
      code: 'PKG // 01',
      name: 'Firmware & Konsultasi',
      tag: 'SUDAH PUNYA ALAT',
      price: 'Rp 350rb+',
      desc: 'Untuk Anda yang sudah merakit rangkaian hardware namun butuh coding firmware, kalibrasi sensor, atau debugging error.',
      features: [
        'Coding ESP32 / Arduino / STM32 / Pi',
        'Debugging logic & kalibrasi sensor',
        'Integrasi Blynk / Firebase / MQTT',
        'Penjelasan alur program via WA/Meet',
      ],
      highlight: false,
    },
    {
      code: 'PKG // 02',
      name: 'Prototipe Tugas Akhir',
      tag: 'PALING POPULER',
      price: 'Rp 1,2 Juta+',
      desc: 'Solusi terima beres untuk Tugas Akhir / Skripsi / PKM: rangkaian hardware rapi, firmware stabil, enclosure, dan demo uji coba.',
      features: [
        'Perancangan skematik & wiring diagram',
        'Perakitan MCU, sensor & aktuator rapi',
        'Firmware C++/Python + IoT Cloud',
        'Video pengujian + sesi bimbingan sidang',
        'Garansi perbaikan teknis sebelum sidang',
      ],
      highlight: true,
    },
    {
      code: 'PKG // 03',
      name: 'Full-Stack IoT + Web App',
      tag: 'HARDWARE + SOFTWARE',
      price: 'Rp 2,5 Juta+',
      desc: 'Kolaborasi Lutech IoT & Lutech Code: perangkat mikrokontroler terhubung ke Web Dashboard kustom dengan database & export laporan.',
      features: [
        'Full hardware prototype & custom casing',
        'Web Dashboard khusus (React/Laravel + DB)',
        'Grafik real-time, alert WA/Telegram & Excel',
        'Deploy online di VPS + subdomain',
      ],
      highlight: false,
    },
  ];

  const platforms = [
    'ESP32-S3 Wi-Fi/BLE',
    'ESP8266 NodeMCU',
    'Arduino Uno/Mega',
    'STM32 ARM Cortex',
    'Raspberry Pi 4/5',
    'MQTT v5.0 / Mosquitto',
    'LoRaWAN 915MHz',
    'RS485 / Modbus RTU',
    'Firebase Realtime',
    'PlatformIO C++',
    'MicroPython',
    'KiCad / EasyEDA PCB',
  ];

  const workflowSteps = [
    { step: '01', title: 'Konsultasi & Skematik', desc: 'Bedah judul, pemilihan sensor/MCU paling efisien, dan rincian RAB komponen.' },
    { step: '02', title: 'Perakitan & Firmware', desc: 'Wiring presisi, soldering rapi, dan pemrograman C++/Python bebas bug.' },
    { step: '03', title: 'Uji Lab & Kalibrasi', desc: 'Pengujian akurasi sensor, kestabilan koneksi cloud, dan pengiriman video demo.' },
    { step: '04', title: 'Serah Terima & Bimbingan', desc: 'Penyerahan alat + source code + sesi bedah kode agar siap menghadapi sidang.' },
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-neutral-50 dark:bg-[#0A0A0C] text-neutral-900 dark:text-neutral-100 antialiased selection:bg-[#FFC107] selection:text-black transition-colors"
      style={{ fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Top Telemetry Ecosystem Switcher Bar */}
      <div className="bg-neutral-950 dark:bg-black text-neutral-400 border-b border-neutral-800 text-[11px] font-mono py-1.5 px-4">
        <div className="w-full max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => navigateToSite('hub', onSwitchSite)}
            className="inline-flex items-center gap-1.5 text-[#FFC107] hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Kembali ke LUTECH Main Hub</span>
          </button>

          <div className="hidden xl:flex items-center gap-2 text-neutral-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107] animate-pulse" />
            <span>NODE: IOT-LAB-PADANG // LAT -0.9416° // LONG 100.3702°</span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => navigateToSite('service', onSwitchSite)}
              className="px-2 py-0.5 bg-neutral-900 hover:text-[#FFC107] transition-colors cursor-pointer"
            >
              [ Lutech Service ]
            </button>
            <span className="px-2 py-0.5 bg-[#FFC107]/15 border border-[#FFC107]/40 text-[#FFC107] font-semibold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107]" />
              [ LUTECH IoT (Active) ]
            </span>
            <button
              onClick={() => navigateToSite('code', onSwitchSite)}
              className="px-2 py-0.5 bg-neutral-900 hover:text-[#FFC107] transition-colors cursor-pointer"
            >
              [ Lutech Code ]
            </button>
          </div>
        </div>
      </div>

      {/* Dedicated Lutech IoT Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0A0A0C]/95 backdrop-blur-md border-b border-neutral-200 dark:border-[#242429]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
          <div className="flex items-center gap-5">
            <div
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="flex items-center gap-3 cursor-pointer"
            >
              <div className="h-10 px-2.5 bg-amber-500/15 dark:bg-[#1C1A12] border border-amber-500/40 flex items-center justify-center font-mono text-xs font-bold text-amber-700 dark:text-[#FFC107] tracking-widest">
                [LT//IoT]
              </div>
              <div>
                <div className="font-bold text-base uppercase tracking-wider text-neutral-950 dark:text-white leading-none">
                  LUTECH <span className="text-amber-600 dark:text-[#FFC107]">IOT</span>
                </div>
                <div className="font-mono text-[10px] tracking-widest text-neutral-500 dark:text-neutral-400 uppercase mt-1">
                  HARDWARE &amp; EMBEDDED LAB
                </div>
              </div>
            </div>

            <div className="h-6 w-px bg-neutral-200 dark:bg-neutral-800 hidden lg:block" />

            <nav className="hidden lg:flex items-center gap-6 text-xs font-medium">
              {[
                { label: 'Layanan', id: 'iot-services' },
                { label: 'Platform MCU', id: 'iot-platforms' },
                { label: 'Paket Riset', id: 'iot-packages' },
                { label: 'Order Proyek', id: 'iot-order' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className="text-neutral-600 dark:text-neutral-300 hover:text-amber-600 dark:hover:text-[#FFC107] transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="hidden lg:flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 dark:bg-[#181610] border border-amber-500/30 font-mono text-[10px] text-amber-700 dark:text-[#FFC107] tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107] animate-ping" />
              <span>OPEN ORDER SLOT TA</span>
            </div>
            <ThemeToggle size="sm" />
            <button
              onClick={() => scrollToSection('iot-order')}
              className="px-4 py-2 bg-[#FFC107] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider transition-colors cursor-pointer"
            >
              Order Proyek IoT
            </button>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle size="sm" />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border border-neutral-300 dark:border-neutral-800 bg-white dark:bg-[#141416]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#FFC107]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-[#0A0A0C] border-t border-neutral-200 dark:border-neutral-800 px-4 py-4 space-y-2 font-mono text-xs">
            <button onClick={() => scrollToSection('iot-services')} className="w-full text-left px-3 py-2.5 bg-neutral-100 dark:bg-[#141416]">01 // LAYANAN LAB</button>
            <button onClick={() => scrollToSection('iot-platforms')} className="w-full text-left px-3 py-2.5 bg-neutral-100 dark:bg-[#141416]">02 // PLATFORM MCU</button>
            <button onClick={() => scrollToSection('iot-packages')} className="w-full text-left px-3 py-2.5 bg-neutral-100 dark:bg-[#141416]">03 // PAKET RISET</button>
            <button onClick={() => scrollToSection('iot-order')} className="w-full py-3 bg-[#FFC107] text-black font-bold text-center">ORDER PROYEK IOT</button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ==================== SECTION 1: ASYMMETRIC TECHNICAL WORKBENCH HERO ==================== */}
        <section className="relative overflow-hidden border-b border-neutral-200 dark:border-[#242429]">
          {/* Subtle PCB Dot-Matrix Grid in LUTECH Yellow */}
          <div
            className="absolute inset-0 opacity-15 dark:opacity-10 pointer-events-none"
            style={{ backgroundImage: 'radial-gradient(#FFC107 1px, transparent 1px)', backgroundSize: '24px 24px' }}
          />
          <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left 7 Cols: Thesis Authority + Specs + Bus Visualizer */}
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-amber-500/10 dark:bg-[#1A1810] border border-amber-500/35 font-mono text-[10px] text-amber-800 dark:text-[#FFC107] tracking-wider">
                <Radio className="w-3.5 h-3.5 animate-pulse" />
                <span>[SYS.NODE // IOT-PDG-02] ● LAB BENCH OPERATIONAL</span>
              </div>

              <div className="space-y-3">
                <h1 className="font-bold text-3xl sm:text-5xl leading-[1.08] tracking-[-0.03em] text-neutral-950 dark:text-white uppercase">
                  Jasa Custom Proyek, Riset &amp;{' '}
                  <span className="text-amber-600 dark:text-[#FFC107]">Tugas Akhir Microcontroller.</span>
                </h1>
                <p className="text-sm sm:text-base text-neutral-600 dark:text-neutral-300 leading-relaxed max-w-2xl">
                  Laboratorium rekayasa embedded hardware &amp; sensorika di Padang. Spesialisasi mikrokontroler (ESP32, STM32, Arduino, Raspberry Pi), LoRaWAN, kalibrasi sensor, dan integrasi cloud telemetry untuk mahasiswa teknik dan periset.
                </p>
              </div>

              {/* 3 Precision Authority Strips */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="p-3.5 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B] space-y-1">
                  <div className="font-mono text-[10px] text-amber-600 dark:text-[#FFC107] tracking-widest uppercase font-semibold">STABILITAS 100%</div>
                  <div className="text-xs font-medium text-neutral-900 dark:text-white">Siap Uji Sidang &amp; Garansi Logika</div>
                </div>
                <div className="p-3.5 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B] space-y-1">
                  <div className="font-mono text-[10px] text-amber-600 dark:text-[#FFC107] tracking-widest uppercase font-semibold">POWER &amp; NOISE SAFE</div>
                  <div className="text-xs font-medium text-neutral-900 dark:text-white">Regulator &amp; Isolasi Sinyal Presisi</div>
                </div>
                <div className="p-3.5 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B] space-y-1">
                  <div className="font-mono text-[10px] text-amber-600 dark:text-[#FFC107] tracking-widest uppercase font-semibold">SCHEMATICS FREE</div>
                  <div className="text-xs font-medium text-neutral-900 dark:text-white">Diagram Wiring &amp; Bedah Kode</div>
                </div>
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => scrollToSection('iot-order')}
                  className="px-6 py-3.5 bg-[#FFC107] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Kirim Brief Proyek IoT</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`https://wa.me/${whatsappNum}?text=Halo%20Lab%20LUTECH%20IoT,%20saya%20ingin%20konsultasi%20skripsi/proyek%20mikrokontroler`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 bg-white dark:bg-[#18181B] border border-neutral-300 dark:border-[#2E2E35] hover:border-[#FFC107] text-neutral-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-[#FFC107]" />
                  <span>Konsultasi Teknis Gratis</span>
                </a>
              </div>

              {/* Micro Pinout Signal Visualizer */}
              <div className="p-3 bg-neutral-900 dark:bg-[#111113] border border-neutral-800 dark:border-[#26262B] flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] text-neutral-400">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[#FFC107] font-bold">BUS:</span>
                  <span>I2C_SDA [GPIO21]</span>
                  <span className="opacity-40">/</span>
                  <span>I2C_SCL [GPIO22]</span>
                  <span className="opacity-40">/</span>
                  <span>SPI_MOSI [GPIO23]</span>
                  <span className="opacity-40">/</span>
                  <span>UART2 [GPIO16]</span>
                </div>
                <div className="flex items-center gap-1.5 text-[#FFC107]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107]" />
                  <span>LOGIC ANALYZER CH-01 OK</span>
                </div>
              </div>
            </div>

            {/* Right 5 Cols: Datasheet Status Readout + Oscilloscope SVG (No fake camera box) */}
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="bg-white dark:bg-[#141416] border border-neutral-300 dark:border-[#2A2A30] p-6 space-y-3 font-mono text-xs shadow-lg">
                <div className="flex items-center justify-between text-[10px] text-neutral-500 dark:text-neutral-400 uppercase tracking-widest pb-2 border-b border-neutral-200 dark:border-[#26262B]">
                  <span>// DATASHEET STATUS READOUT</span>
                  <span className="text-amber-600 dark:text-[#FFC107] font-bold">LAB PADANG</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-200 dark:border-[#222227]">
                  <span className="text-neutral-500">TARGET MCU:</span>
                  <span className="text-neutral-900 dark:text-white font-semibold">ESP32-S3 / STM32 / Pi</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-200 dark:border-[#222227]">
                  <span className="text-neutral-500">PROTOCOL:</span>
                  <span className="text-amber-700 dark:text-[#FFC107] font-semibold">MQTT v5.0 / LoRa / Modbus</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-200 dark:border-[#222227]">
                  <span className="text-neutral-500">SENSOR BUS:</span>
                  <span className="text-neutral-900 dark:text-white">I2C / SPI / UART / ADC</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-200 dark:border-[#222227]">
                  <span className="text-neutral-500">CLOUD SYNC:</span>
                  <span className="text-neutral-900 dark:text-white">Web Dashboard / Firebase / Bot</span>
                </div>
                <div className="flex justify-between py-2 px-3 bg-amber-500/15 border border-amber-500/35 text-amber-800 dark:text-[#FFC107] font-bold">
                  <span>STATUS LAB:</span>
                  <span>OPEN ORDER // SLOT TA AKTIF</span>
                </div>
                <div className="pt-3 flex items-center justify-between text-[10px] text-neutral-500 border-t border-neutral-200 dark:border-[#26262B]">
                  <span>OSC CH1 (CLK):</span>
                  <svg className="w-36 h-4 text-amber-600 dark:text-[#FFC107]" fill="none" viewBox="0 0 144 20">
                    <path
                      d="M0 16 H12 V4 H24 V16 H36 V4 H48 V16 H60 V4 H72 V16 H84 V4 H96 V16 H108 V4 H120 V16 H132 V4 H144"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                  <span className="text-amber-600 dark:text-[#FFC107] font-bold">10.00 MHz</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== SECTION 2: 2x2 TECHNICAL SPEC-SHEET MATRIX ==================== */}
        <section id="iot-services" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-[#242429]">
            <div>
              <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] tracking-widest uppercase">
                [SPEC MATRIX // CORE CAPABILITIES]
              </span>
              <h2 className="font-bold text-2xl sm:text-3xl uppercase tracking-tight text-neutral-950 dark:text-white mt-1">
                Layanan Rekayasa Hardware &amp; Embedded Lab
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-400 max-w-md">
              Standar perakitan rapi dengan dokumentasi skematik lengkap, isolasi interferensi, dan bimbingan teknis siap sidang.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {specs.map((spec) => (
              <div
                key={spec.code}
                className="p-6 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B] hover:border-[#FFC107] flex flex-col justify-between gap-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="px-2 py-0.5 bg-amber-500/15 text-amber-700 dark:text-[#FFC107] tracking-widest font-semibold">
                      {spec.code}
                    </span>
                    <span className="text-amber-600 dark:text-[#FFC107] font-semibold">{spec.badge}</span>
                  </div>
                  <h3 className="font-bold text-lg uppercase text-neutral-950 dark:text-white">{spec.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">{spec.desc}</p>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-3 border-t border-neutral-100 dark:border-[#242429] font-mono text-[10px]">
                  {spec.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-200 dark:border-[#26262B]">
                      {t}
                    </span>
                  ))}
                  <span className="px-2 py-0.5 bg-amber-500/15 text-amber-700 dark:text-[#FFC107] font-semibold">
                    {spec.highlightTag}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== SECTION 3: PLATFORM DATASHEET STRIP ==================== */}
        <section id="iot-platforms" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-14">
          <div className="p-6 sm:p-8 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="font-mono text-xs text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
                // SUPPORTED HARDWARE &amp; PROTOCOLS
              </span>
              <span className="font-mono text-[11px] text-neutral-500">12 PLATFORMS READY</span>
            </div>
            <div className="flex flex-wrap gap-2 font-mono text-xs">
              {platforms.map((chip) => (
                <span
                  key={chip}
                  className="px-3 py-1.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-200 dark:border-[#26262B] text-neutral-800 dark:text-neutral-200"
                >
                  {chip}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* ==================== SECTION 4: ENGINEERING PACKAGES ==================== */}
        <section id="iot-packages" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-[#242429]">
            <div>
              <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
                [ENGAGEMENT TIERS // TRANSPARENT]
              </span>
              <h2 className="font-bold text-2xl sm:text-3xl uppercase text-neutral-950 dark:text-white mt-1">
                Paket Pengerjaan Proyek IoT
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {packages.map((pkg) => (
              <div
                key={pkg.code}
                className={`p-6 flex flex-col justify-between gap-6 ${
                  pkg.highlight
                    ? 'bg-white dark:bg-[#191710] border-2 border-[#FFC107] shadow-xl'
                    : 'bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-neutral-500">{pkg.code}</span>
                    <span className={`px-2 py-0.5 font-bold ${pkg.highlight ? 'bg-[#FFC107] text-black' : 'bg-amber-500/15 text-amber-700 dark:text-[#FFC107]'}`}>
                      {pkg.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl uppercase text-neutral-950 dark:text-white">{pkg.name}</h3>
                    <p className="font-mono font-bold text-2xl text-amber-600 dark:text-[#FFC107] mt-1">{pkg.price}</p>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">{pkg.desc}</p>
                  <ul className="space-y-2 pt-3 border-t border-neutral-100 dark:border-[#242429]">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-neutral-700 dark:text-neutral-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFC107] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setCategory(pkg.name);
                    scrollToSection('iot-order');
                  }}
                  className={`w-full py-3 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    pkg.highlight
                      ? 'bg-[#FFC107] hover:bg-[#FFCA3A] text-black'
                      : 'bg-neutral-900 dark:bg-[#222227] hover:bg-[#FFC107] hover:text-black text-white'
                  }`}
                >
                  <span>Pilih Paket Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== SECTION 5: 2-COLUMN ORDER CONSOLE (WORKFLOW + DB FORM) ==================== */}
        <section id="iot-order" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 Cols: 4-Step Lab Workflow */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
                  // WORKFLOW PENGERJAAN
                </span>
                <h2 className="font-bold text-2xl sm:text-3xl uppercase text-neutral-950 dark:text-white mt-1">
                  Mulai Proyek IoT Anda Sekarang
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-neutral-300 mt-2 leading-relaxed">
                  Brief yang Anda kirim langsung masuk ke Admin Dashboard LUTECH dengan nomor order resmi dan siap dilanjutkan ke WhatsApp teknisi kami.
                </p>
              </div>

              <div className="space-y-2.5">
                {workflowSteps.map((w) => (
                  <div key={w.step} className="p-4 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#26262B] flex items-start gap-3.5">
                    <span className="font-mono text-xs font-bold px-2 py-1 bg-amber-500/15 text-amber-700 dark:text-[#FFC107] shrink-0">
                      {w.step}
                    </span>
                    <div>
                      <h4 className="font-bold text-sm uppercase text-neutral-950 dark:text-white">{w.title}</h4>
                      <p className="text-xs text-neutral-600 dark:text-neutral-400 mt-0.5">{w.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right 7 Cols: Structured Order Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#141416] border border-neutral-300 dark:border-[#2A2A30] p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-[#26262B]">
                <div>
                  <h3 className="font-bold text-lg uppercase text-neutral-950 dark:text-white">Form Order &amp; Brief Proyek IoT</h3>
                  <p className="font-mono text-[11px] text-neutral-500">DIRECT TO DATABASE + WHATSAPP HANDOFF</p>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-amber-500/15 text-amber-700 dark:text-[#FFC107]">ONLINE</span>
              </div>

              {submittedOrder ? (
                <div className="p-6 bg-amber-500/10 border border-amber-500/40 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#FFC107] mx-auto" />
                  <div className="space-y-1">
                    <p className="font-mono text-[11px] text-amber-700 dark:text-[#FFC107] uppercase">ORDER TERCATAT DI SISTEM</p>
                    <h4 className="font-mono font-bold text-2xl text-neutral-950 dark:text-white">{submittedOrder.id}</h4>
                    <p className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-200">
                      Terima kasih, <strong>{submittedOrder.customerName}</strong>! Order <em>"{submittedOrder.projectTitle}"</em> sudah masuk ke Admin Dashboard LUTECH.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppLink(submittedOrder)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-[#FFC107] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Kirim Ringkasan ke WhatsApp</span>
                    </a>
                    <button
                      onClick={() => { setSubmittedOrder(null); setProjectTitle(''); setDescription(''); }}
                      className="px-5 py-3 bg-neutral-200 dark:bg-[#222227] font-mono text-xs font-bold cursor-pointer"
                    >
                      Buat Order Baru
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitOrder} className="space-y-4">
                  {errorMsg && (
                    <div className="p-3 bg-red-500/10 border border-red-500/40 text-red-500 text-xs font-mono">{errorMsg}</div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Nama Lengkap *</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ahmad Fauzi"
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Nomor WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Kampus / Instansi</label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="Teknik Elektro PNP / UNAND / Umum"
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Target Deadline</label>
                      <input
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Judul / Nama Proyek IoT *</label>
                    <input
                      type="text"
                      required
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="Monitoring Kualitas Air Kolam Koi Berbasis ESP32 & MQTT"
                      className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-sm focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Kategori</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-xs focus:outline-none focus:border-[#FFC107]"
                      >
                        <option>Tugas Akhir / Skripsi IoT</option>
                        <option>Firmware &amp; Konsultasi</option>
                        <option>Prototipe Tugas Akhir</option>
                        <option>Full-Stack IoT + Web App</option>
                        <option>Riset Lab / PKM / Lomba</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Platform MCU</label>
                      <select
                        value={platformOrStack}
                        onChange={(e) => setPlatformOrStack(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-xs focus:outline-none focus:border-[#FFC107]"
                      >
                        <option>ESP32-S3 (Wi-Fi &amp; BLE)</option>
                        <option>ESP8266 / NodeMCU</option>
                        <option>Arduino Uno / Mega</option>
                        <option>STM32 ARM</option>
                        <option>Raspberry Pi</option>
                        <option>Minta Rekomendasi</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Estimasi Budget</label>
                      <select
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-xs focus:outline-none focus:border-[#FFC107]"
                      >
                        <option>Di bawah Rp 500rb</option>
                        <option>Rp 500rb - Rp 1,5 Juta</option>
                        <option>Rp 1,5 Juta - Rp 3 Juta</option>
                        <option>Di atas Rp 3 Juta</option>
                        <option>Diskusi / Fleksibel</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-1">Detail Sensor, Aktuator &amp; Alur Kerja *</label>
                    <textarea
                      required
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Sebutkan sensor yang dipakai, output (LCD, relay, buzzer, web dashboard, bot Telegram), dan apakah komponen sekalian disediakan..."
                      className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0D0D10] border border-neutral-300 dark:border-[#2A2A30] text-sm focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-[#FFC107] hover:bg-[#FFCA3A] disabled:opacity-60 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{submitting ? 'Menyimpan Brief...' : 'Kirim Order Proyek Lutech IoT'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Hardware Lab Footer */}
      <footer className="bg-white dark:bg-black border-t border-neutral-200 dark:border-[#242429] py-6">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-neutral-500">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#FFC107]" />
            <span>© {new Date().getFullYear()} LUTECH IOT LAB // PADANG-ID</span>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => navigateToSite('hub', onSwitchSite)} className="hover:text-[#FFC107] cursor-pointer">MAIN_HUB</button>
            <button onClick={() => navigateToSite('service', onSwitchSite)} className="hover:text-[#FFC107] cursor-pointer">01_SERVICE</button>
            <button onClick={() => navigateToSite('code', onSwitchSite)} className="hover:text-[#FFC107] cursor-pointer">03_CODE</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

import React, { useState } from 'react';
import {
  Code2,
  Globe,
  Server,
  Wrench,
  Cpu,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  PhoneCall,
  Terminal,
  Layers,
  Send,
  Loader2,
  Menu,
  X,
  CreditCard,
  ShieldCheck,
  Zap,
  Lock,
  Clock,
} from 'lucide-react';
import { CompanyInfo, ProjectInquiry } from '../../types';
import { InquiryService } from '../../services/inquiryService';
import { ThemeToggle } from '../ThemeToggle';
import { SiteKey, navigateToSite } from '../../utils/siteRouter';

interface LutechCodeSiteProps {
  companyInfo: CompanyInfo;
  onSwitchSite: (site: SiteKey) => void;
}

export const LutechCodeSite: React.FC<LutechCodeSiteProps> = ({
  companyInfo,
  onSwitchSite,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Order Form State
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [organization, setOrganization] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [category, setCategory] = useState('Web App / Sistem Informasi');
  const [platformOrStack, setPlatformOrStack] = useState('React + Node.js / Express');
  const [budgetRange, setBudgetRange] = useState('Rp 1,5 Juta - Rp 5 Juta');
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
      setErrorMsg('Mohon lengkapi Nama, Nomor WhatsApp, Nama Proyek, dan Deskripsi Fitur.');
      return;
    }

    setSubmitting(true);
    try {
      const saved = await InquiryService.submitInquiry({
        division: 'code',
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
      setErrorMsg(err?.message || 'Gagal menyimpan brief proyek. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  const buildWhatsAppLink = (order: ProjectInquiry) => {
    const text = [
      `Halo *LUTECH Code*! Saya baru saja mengirim brief pembuatan software:`,
      ``,
      `📌 *Kode Order:* ${order.id}`,
      `👤 *Nama:* ${order.customerName}`,
      order.organization ? `🏢 *Bisnis/Instansi:* ${order.organization}` : null,
      `💻 *Nama Proyek:* ${order.projectTitle}`,
      `📂 *Kategori:* ${order.category}`,
      `⚙️ *Preferensi Stack:* ${order.platformOrStack}`,
      `💰 *Estimasi Budget:* ${order.budgetRange}`,
      order.deadline ? `📅 *Target Selesai:* ${order.deadline}` : null,
      `📝 *Ringkasan Fitur:* ${order.description}`,
      ``,
      `Mohon bantu estimasi biaya & timeline pengerjaannya ya. Terima kasih!`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${whatsappNum}?text=${encodeURIComponent(text)}`;
  };

  const caseStudies = [
    {
      index: 'CASE // 01',
      title: 'LUTECH Service & Live Tracking Platform',
      stack: 'React • TypeScript • Node.js • MySQL',
      desc: 'Platform manajemen bengkel komputer end-to-end dengan tracking tiket real-time, diagnosa AI, nota QRIS, pembukuan kas, dan komisi teknisi.',
      metrics: '4x lebih cepat pencatatan • 100% nota digital',
    },
    {
      index: 'CASE // 02',
      title: 'Sistem Manajemen Kos & Properti',
      stack: 'Laravel • React • Tailwind • MySQL',
      desc: 'Aplikasi pengelolaan kamar, tagihan sewa bulanan otomatis, riwayat pembayaran penghuni, dan laporan arus kas pemilik properti.',
      metrics: 'Otomasi tagihan & pembukuan bulanan',
    },
    {
      index: 'CASE // 03',
      title: 'IoT Telemetry & Cloud Dashboard',
      stack: 'React • MQTT • Express • ESP32',
      desc: 'Dashboard pemantauan sensor lingkungan & energi secara real-time dengan grafik historis dan kontrol relay jarak jauh.',
      metrics: 'Sub-second latency • Sync Lutech IoT',
    },
  ];

  const packages = [
    {
      code: 'TIER // 01',
      name: 'Landing Page / Company Profile',
      tag: 'UMKM & PERSONAL',
      price: 'Rp 850rb+',
      desc: 'Website profesional untuk meningkatkan kepercayaan klien, menampilkan profil usaha, layanan, galeri, dan tombol order WhatsApp.',
      features: [
        'Desain bespoke responsif (HP & Desktop)',
        'Integrasi WhatsApp, Maps & Sosial Media',
        'Optimasi PageSpeed & SEO dasar',
        'Setup domain, VPS & SSL HTTPS',
      ],
      highlight: false,
    },
    {
      code: 'TIER // 02',
      name: 'Web App & Sistem Informasi',
      tag: 'PALING POPULER',
      price: 'Rp 2,5 Juta+',
      desc: 'Aplikasi web full-stack lengkap dengan login multi-role, dashboard admin, manajemen data (CRUD), laporan keuangan, dan notifikasi.',
      features: [
        'Frontend React / Next.js / Laravel modern',
        'Backend API + Database MySQL/PostgreSQL',
        'Dashboard Admin, Hak Akses & Export PDF',
        'Integrasi WhatsApp / QRIS / Google Login',
        'Garansi maintenance & bug-fix 60 hari',
      ],
      highlight: true,
    },
    {
      code: 'TIER // 03',
      name: 'Custom Enterprise / SaaS',
      tag: 'SKALA BESAR',
      price: 'Custom Quote',
      desc: 'Arsitektur sistem berskala tinggi untuk startup, multi-cabang, atau platform dashboard real-time yang terintegrasi dengan perangkat Lutech IoT.',
      features: [
        'Multi-tenant / Multi-cabang architecture',
        'Payment Gateway otomatis (Xendit/Midtrans)',
        'Real-time WebSocket / MQTT Dashboard',
        'Setup VPS HA, Backup otomatis & SLA support',
      ],
      highlight: false,
    },
  ];

  const techStack = [
    'React 19',
    'Next.js',
    'TypeScript',
    'Node.js / Express',
    'Laravel 11',
    'Tailwind CSS',
    'MySQL & PostgreSQL',
    'Xendit / QRIS Webhook',
    'Google OAuth2',
    'Docker & Nginx',
    'Cloudflare Tunnel',
    'Gemini AI API',
  ];

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F6F5F9] dark:bg-[#0A0A0C] text-neutral-900 dark:text-[#E4E1E7] antialiased selection:bg-[#FFC107] selection:text-black transition-colors"
      style={{ fontFamily: "'Space Grotesk', 'Plus Jakarta Sans', sans-serif" }}
    >
      {/* Top Ecosystem Switcher Bar */}
      <div className="bg-neutral-950 dark:bg-[#09090C] text-neutral-400 border-b border-neutral-800 dark:border-[#1E1E26] text-[11px] font-mono py-1.5 px-4">
        <div className="w-full max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-2">
          <button
            onClick={() => navigateToSite('hub', onSwitchSite)}
            className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-[#FFC107] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Kembali ke LUTECH Main Hub</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5">
            <button
              onClick={() => navigateToSite('service', onSwitchSite)}
              className="px-2 py-0.5 bg-[#141416] hover:text-amber-400 transition-colors cursor-pointer"
            >
              [ Lutech Service ]
            </button>
            <button
              onClick={() => navigateToSite('iot', onSwitchSite)}
              className="px-2 py-0.5 bg-[#141416] hover:text-amber-400 transition-colors cursor-pointer"
            >
              [ Lutech IoT ]
            </button>
            <span className="px-2 py-0.5 bg-[#2A292E] text-[#FFC107] font-semibold flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107] animate-pulse" />
              [ Lutech Code (Active) ]
            </span>
          </div>
        </div>
      </div>

      {/* Dedicated Lutech Code Header */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0A0A0C]/90 backdrop-blur-xl border-b border-neutral-200 dark:border-[#24232B]">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-9 h-9 bg-amber-500/15 dark:bg-[#2A292E] border border-amber-500/40 flex items-center justify-center font-mono text-xs font-bold text-amber-700 dark:text-[#FFC107] group-hover:bg-[#FFC107] group-hover:text-black transition-colors">
              LC
            </div>
            <div>
              <div className="font-bold text-base tracking-tight text-neutral-950 dark:text-white leading-none">LUTECH CODE</div>
              <div className="font-mono text-[10px] tracking-wider text-neutral-500 dark:text-[#958EA0] mt-1">
                BOUTIQUE SOFTWARE HOUSE &amp; WEB ENGINEERING
              </div>
            </div>
          </div>

          <nav className="hidden lg:flex items-center gap-6 text-xs font-medium">
            {[
              { label: 'Layanan', id: 'code-services' },
              { label: 'Studi Kasus', id: 'code-portfolio' },
              { label: 'Paket Biaya', id: 'code-packages' },
              { label: 'Order Proyek', id: 'code-order' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => scrollToSection(item.id)}
                className="text-neutral-600 dark:text-[#CBC3D7] hover:text-amber-600 dark:hover:text-[#FFC107] transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <ThemeToggle size="sm" />
            <button
              onClick={() => scrollToSection('code-order')}
              className="px-4 py-2 bg-[#FFC107] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Mulai Proyek</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex lg:hidden items-center gap-2">
            <ThemeToggle size="sm" />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 border border-neutral-300 dark:border-[#2E2D36] bg-white dark:bg-[#141416]"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 text-[#FFC107]" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white dark:bg-[#0A0A0C] border-t border-neutral-200 dark:border-[#24232B] px-4 py-4 space-y-2 font-mono text-xs">
            <button onClick={() => scrollToSection('code-services')} className="w-full text-left px-3 py-2.5 bg-neutral-100 dark:bg-[#141416]">01 // LAYANAN</button>
            <button onClick={() => scrollToSection('code-portfolio')} className="w-full text-left px-3 py-2.5 bg-neutral-100 dark:bg-[#141416]">02 // STUDI KASUS</button>
            <button onClick={() => scrollToSection('code-packages')} className="w-full text-left px-3 py-2.5 bg-neutral-100 dark:bg-[#141416]">03 // PAKET BIAYA</button>
            <button onClick={() => scrollToSection('code-order')} className="w-full py-3 bg-[#FFC107] text-black font-bold text-center">MULAI PROYEK</button>
          </div>
        )}
      </header>

      <main className="flex-1">
        {/* ==================== HERO: ASYMMETRIC STUDIO SPLIT + IDE INSPECTOR ==================== */}
        <section className="w-full border-b border-neutral-200 dark:border-[#24232B]">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left 7 Cols: Editorial Display Typography & Guarantees */}
            <div className="lg:col-span-7 flex flex-col gap-5">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1 bg-amber-500/10 dark:bg-[#18181B] border border-amber-500/30 font-mono text-[11px] text-amber-700 dark:text-[#CBC3D7]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107] animate-ping" />
                <span>[DEPLOYMENT PIPELINE: ACTIVE] // REGION: PADANG-ID // STACK V3.4</span>
              </div>

              <h1 className="font-bold text-3xl sm:text-5xl lg:text-[3.3rem] leading-[1.08] tracking-[-0.035em] text-neutral-950 dark:text-white">
                Bangun Website, Web App &amp;{' '}
                <span className="text-amber-600 dark:text-[#FFC107] underline decoration-[#FFC107]/40 underline-offset-8">
                  Sistem Bisnis
                </span>{' '}
                Skala Modern.
              </h1>

              <p className="text-sm sm:text-base text-neutral-600 dark:text-[#CBC3D7] max-w-2xl leading-relaxed">
                Boutique software engineering &amp; web development studio di Padang. Kami merancang website konversi tinggi, web app kustom, sistem POS/ERP, integrasi WhatsApp &amp; payment gateway QRIS/Xendit, hingga proyek skripsi IT dengan arsitektur bersih tanpa kompromi.
              </p>

              {/* Assurance Chips */}
              <div className="flex flex-wrap items-center gap-2 pt-1 font-mono text-[11px]">
                <span className="px-2.5 py-1 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2C2B33] flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-[#FFC107]" />
                  <span>100% Hak Milik Source Code</span>
                </span>
                <span className="px-2.5 py-1 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2C2B33] flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-[#FFC107]" />
                  <span>PageSpeed 95+ Target</span>
                </span>
                <span className="px-2.5 py-1 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2C2B33] flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5 text-[#FFC107]" />
                  <span>Automated CI/CD &amp; Nginx</span>
                </span>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  onClick={() => scrollToSection('code-order')}
                  className="px-6 py-3.5 bg-[#FFC107] hover:bg-[#FFCA3A] text-black font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Kirim Brief Proyek</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={`https://wa.me/${whatsappNum}?text=Halo%20LUTECH%20Code,%20saya%20ingin%20konsultasi%20proyek%20software%20engineering.`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3.5 bg-white dark:bg-[#2A292E] border border-neutral-300 dark:border-[#39393D] hover:border-[#FFC107] text-neutral-900 dark:text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
                >
                  <PhoneCall className="w-4 h-4 text-[#FFC107]" />
                  <span>Diskusi via WhatsApp</span>
                </a>
              </div>

              {/* Micro SLO Footer */}
              <div className="pt-2 flex flex-wrap items-center gap-5 font-mono text-[11px] text-neutral-500 dark:text-[#958EA0]">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107]" />
                  <span>Padang Engineering Studio</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Git Repo &amp; SSH Deploy Ready</span>
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Discovery &lt; 24 Jam</span>
                </span>
              </div>
            </div>

            {/* Right 5 Cols: High-Fidelity IDE & Infrastructure Inspector Console */}
            <div className="lg:col-span-5 w-full">
              <div className="w-full bg-[#141416] border border-neutral-300 dark:border-[#2F2E37] shadow-2xl overflow-hidden text-[#E4E1E7]">
                {/* Terminal Titlebar */}
                <div className="px-4 py-2.5 bg-[#2A292E] flex items-center justify-between border-b border-[#353439]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFB4AB]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFD54F]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FFC107]" />
                  </div>
                  <div className="font-mono text-[11px] text-[#CBC3D7] flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-[#FFC107]" />
                    <span>lutech-code-engine.ts</span>
                  </div>
                  <span className="font-mono text-[10px] text-[#958EA0]">UTF-8</span>
                </div>

                {/* Numbered TypeScript Code Viewport */}
                <div className="p-4 bg-[#0A0A0C] font-mono text-[11px] leading-relaxed overflow-x-auto">
                  <div className="grid grid-cols-12 gap-2">
                    <div className="col-span-1 text-right text-[#6E6878] select-none space-y-0.5">
                      {['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'].map((n) => (
                        <div key={n}>{n}</div>
                      ))}
                    </div>
                    <div className="col-span-11 space-y-0.5 whitespace-pre">
                      <div><span className="text-[#FFD54F]">import</span> {'{'} NextRequest, NextResponse {'}'} <span className="text-[#FFD54F]">from</span> <span className="text-[#FFC107]">'next/server'</span>;</div>
                      <div><span className="text-[#FFD54F]">import</span> {'{'} xenditWebhook, waNotify {'}'} <span className="text-[#FFD54F]">from</span> <span className="text-[#FFC107]">'@lutech/kernel'</span>;</div>
                      <div className="text-[#7E788A] italic">// Auto-reconcile QRIS invoice &amp; DB sync</div>
                      <div><span className="text-[#FFD54F]">export async function</span> <span className="text-[#FFC107]">POST</span>(req: <span className="text-[#FFE082]">NextRequest</span>) {'{'}</div>
                      <div>  const payload = <span className="text-[#FFD54F]">await</span> req.json();</div>
                      <div>  const receipt = <span className="text-[#FFD54F]">await</span> xenditWebhook.verify(payload);</div>
                      <div>  <span className="text-[#FFD54F]">if</span> (receipt.status === <span className="text-[#FFC107]">'PAID'</span>) {'{'}</div>
                      <div>    <span className="text-[#FFD54F]">await</span> waNotify.sendDispatch(receipt.orderId);</div>
                      <div>    <span className="text-[#FFD54F]">return</span> NextResponse.json({'{'} ok: <span className="text-[#FFC107]">true</span>, ack: <span className="text-[#FFC107]">200</span> {'}'});</div>
                      <div>  {'}'}</div>
                      <div>{'}'}</div>
                    </div>
                  </div>
                </div>

                {/* Live Infrastructure Spec Panel */}
                <div className="p-4 bg-[#18181B] space-y-3 border-t border-[#2E2D35]">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-[#958EA0] uppercase tracking-wider">ENGINE TELEMETRY &amp; SPECS</span>
                    <span className="text-[#FFC107] flex items-center gap-1.5 font-semibold">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FFC107]" />
                      ONLINE 24/7
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-[11px]">
                    <div className="p-2 bg-[#111113] border border-[#2B2A32]">
                      <div className="text-[9px] text-[#958EA0]">RUNTIME STACK</div>
                      <div className="text-white truncate">React / Next.js / Laravel</div>
                    </div>
                    <div className="p-2 bg-[#111113] border border-[#2B2A32]">
                      <div className="text-[9px] text-[#958EA0]">DATABASE CORE</div>
                      <div className="text-white truncate">MySQL &amp; PostgreSQL</div>
                    </div>
                    <div className="p-2 bg-[#111113] border border-[#2B2A32]">
                      <div className="text-[9px] text-[#958EA0]">PAYMENT GATEWAY</div>
                      <div className="text-white truncate">QRIS / Xendit Webhook</div>
                    </div>
                    <div className="p-2 bg-[#111113] border border-[#2B2A32]">
                      <div className="text-[9px] text-[#958EA0]">INFRASTRUCTURE</div>
                      <div className="text-white truncate">Docker / Nginx / CF</div>
                    </div>
                  </div>
                  <div className="p-2 bg-[#111113] border border-[#2B2A32] flex items-center justify-between font-mono text-[11px]">
                    <span className="text-[#958EA0]">Padang Edge DNS Latency: <strong className="text-white">~14ms</strong></span>
                    <div className="w-20 h-1.5 bg-[#353439] overflow-hidden">
                      <div className="w-4/5 h-full bg-[#FFC107]" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== ASYMMETRIC BENTO GRID: 4 CORE CAPABILITIES ==================== */}
        <section id="code-services" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-8">
          <div className="max-w-3xl space-y-2">
            <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
              [CORE CAPABILITIES // 01-04]
            </span>
            <h2 className="font-bold text-2xl sm:text-3xl tracking-tight text-neutral-950 dark:text-white">
              Layanan Rekayasa Perangkat Lunak Presisi
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#CBC3D7]">
              Dari landing page berkinerja tinggi hingga arsitektur web app &amp; SaaS yang kompleks—setiap baris kode dieksekusi dengan standar performa modern.
            </p>
          </div>

          {/* 12-Col Asymmetric Bento (7+5, then 5+7) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 p-6 sm:p-7 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932] hover:border-[#FFC107] transition-colors space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-amber-600 dark:text-[#FFC107]">01 // WEB APP &amp; SISTEM INFORMASI</span>
                <Layers className="w-4 h-4 text-[#FFC107]" />
              </div>
              <h3 className="font-bold text-xl text-neutral-950 dark:text-white">Aplikasi Bisnis, POS, ERP &amp; Dashboard Operasional</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#CBC3D7] leading-relaxed">
                Sistem operasional kustom untuk bengkel, UMKM, klinik, kos/properti, hingga instansi: manajemen stok, kasir POS, tracking tiket real-time, hak akses multi-role (Owner/Admin/Staf), dan cetak laporan PDF/Excel.
              </p>
              <div className="flex flex-wrap gap-2 font-mono text-[10px] pt-2">
                <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-200 dark:border-[#2E2D36]">Multi-Role RBAC</span>
                <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-200 dark:border-[#2E2D36]">Export PDF &amp; Excel</span>
                <span className="px-2.5 py-1 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-200 dark:border-[#2E2D36]">Real-Time Database</span>
              </div>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-7 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932] hover:border-[#FFC107] transition-colors space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-amber-600 dark:text-[#FFC107]">02 // BESPOKE WEB</span>
                <Globe className="w-4 h-4 text-[#FFC107]" />
              </div>
              <h3 className="font-bold text-xl text-neutral-950 dark:text-white">Website Bisnis &amp; Landing Page</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#CBC3D7] leading-relaxed">
                Company profile, katalog layanan, dan landing page berkecepatan tinggi dengan desain editorial kustom, dark/light mode, dan optimasi SEO lokal.
              </p>
            </div>

            <div className="lg:col-span-5 p-6 sm:p-7 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932] hover:border-[#FFC107] transition-colors space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-amber-600 dark:text-[#FFC107]">03 // AUTOMATION &amp; PAYMENT</span>
                <CreditCard className="w-4 h-4 text-[#FFC107]" />
              </div>
              <h3 className="font-bold text-xl text-neutral-950 dark:text-white">Payment Gateway, WA Bot &amp; AI</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#CBC3D7] leading-relaxed">
                Integrasi pembayaran otomatis (QRIS, Xendit, Midtrans), notifikasi WhatsApp otomatis, Google OAuth2, dan integrasi Gemini AI.
              </p>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-7 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932] hover:border-[#FFC107] transition-colors space-y-4">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-amber-600 dark:text-[#FFC107]">04 // INFRASTRUCTURE &amp; ACADEMIC</span>
                <Server className="w-4 h-4 text-[#FFC107]" />
              </div>
              <h3 className="font-bold text-xl text-neutral-950 dark:text-white">Deployment VPS, Cloud &amp; Pendampingan Skripsi IT</h3>
              <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#CBC3D7] leading-relaxed">
                Setup server Linux, Nginx reverse proxy, Docker, SSL Cloudflare Tunnel, hingga pembuatan aplikasi Tugas Akhir / Skripsi Informatika dengan struktur kode bersih dan mudah dijelaskan saat sidang.
              </p>
            </div>
          </div>
        </section>

        {/* ==================== EDITORIAL CASE STUDIES & TECH STACK ==================== */}
        <section id="code-portfolio" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-14 space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 pb-4 border-b border-neutral-200 dark:border-[#24232B]">
            <div>
              <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
                [PRODUCTION CASE STUDIES]
              </span>
              <h2 className="font-bold text-2xl sm:text-3xl text-neutral-950 dark:text-white mt-1">
                Sistem yang Telah Kami Bangun
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {caseStudies.map((cs) => (
              <div key={cs.index} className="p-6 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932] flex flex-col justify-between gap-4">
                <div className="space-y-3">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-amber-600 dark:text-[#FFC107] font-bold">{cs.index}</span>
                    <span className="text-neutral-500">{cs.stack}</span>
                  </div>
                  <h3 className="font-bold text-lg text-neutral-950 dark:text-white">{cs.title}</h3>
                  <p className="text-xs text-neutral-600 dark:text-[#CBC3D7] leading-relaxed">{cs.desc}</p>
                </div>
                <div className="pt-3 border-t border-neutral-100 dark:border-[#282730] font-mono text-[11px] text-amber-700 dark:text-[#FFC107]">
                  → {cs.metrics}
                </div>
              </div>
            ))}
          </div>

          <div className="p-6 bg-white dark:bg-[#111113] border border-neutral-200 dark:border-[#26252E] flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-amber-600 dark:text-[#FFC107] font-bold mr-2">STACK:</span>
            {techStack.map((tech) => (
              <span key={tech} className="px-2.5 py-1 bg-neutral-100 dark:bg-[#222128] border border-neutral-200 dark:border-[#31303A]">
                {tech}
              </span>
            ))}
          </div>
        </section>

        {/* ==================== ENGAGEMENT PACKAGES ==================== */}
        <section id="code-packages" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
          <div className="pb-4 border-b border-neutral-200 dark:border-[#24232B]">
            <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
              [ENGAGEMENT MODELS]
            </span>
            <h2 className="font-bold text-2xl sm:text-3xl text-neutral-950 dark:text-white mt-1">
              Paket Pengembangan Software
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {packages.map((pkg) => (
              <div
                key={pkg.code}
                className={`p-6 flex flex-col justify-between gap-6 ${
                  pkg.highlight
                    ? 'bg-white dark:bg-[#191710] border-2 border-[#FFC107] shadow-xl'
                    : 'bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932]'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className="text-neutral-500">{pkg.code}</span>
                    <span className={`px-2 py-0.5 font-bold ${pkg.highlight ? 'bg-[#FFC107] text-black' : 'bg-amber-500/10 text-amber-700 dark:text-[#FFC107]'}`}>
                      {pkg.tag}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-bold text-xl text-neutral-950 dark:text-white">{pkg.name}</h3>
                    <p className="font-mono font-bold text-2xl text-amber-600 dark:text-[#FFC107] mt-1">{pkg.price}</p>
                  </div>
                  <p className="text-xs text-neutral-600 dark:text-[#CBC3D7] leading-relaxed">{pkg.desc}</p>
                  <ul className="space-y-2 pt-3 border-t border-neutral-100 dark:border-[#282730]">
                    {pkg.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-neutral-700 dark:text-[#E4E1E7]">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#FFC107] shrink-0 mt-0.5" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => {
                    setCategory(pkg.name);
                    scrollToSection('code-order');
                  }}
                  className={`w-full py-3 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    pkg.highlight
                      ? 'bg-[#FFC107] hover:bg-[#FFCA3A] text-black'
                      : 'bg-neutral-900 dark:bg-[#2A292E] hover:bg-[#FFC107] hover:text-black text-white'
                  }`}
                >
                  <span>Pilih Paket Ini</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* ==================== 2-COLUMN PROJECT KICKOFF BRIEF CONSOLE ==================== */}
        <section id="code-order" className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 5 Cols: Engineering Standards & Guarantees */}
            <div className="lg:col-span-5 space-y-5">
              <div>
                <span className="font-mono text-[11px] text-amber-600 dark:text-[#FFC107] uppercase tracking-widest">
                  // PROJECT KICKOFF
                </span>
                <h2 className="font-bold text-2xl sm:text-3xl text-neutral-950 dark:text-white mt-1">
                  Diskusikan Arsitektur &amp; Estimasi Proyek Anda
                </h2>
                <p className="text-xs sm:text-sm text-neutral-600 dark:text-[#CBC3D7] mt-2 leading-relaxed">
                  Kirimkan brief fitur aplikasi Anda. Data tersimpan otomatis di sistem manajemen LUTECH dan siap dibahas langsung via WhatsApp bersama lead developer.
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  { icon: ShieldCheck, title: '100% Kepemilikan Source Code', desc: 'Repository Git & akses server diserahkan penuh setelah serah terima.' },
                  { icon: Zap, title: 'Arsitektur Cepat & Scalable', desc: 'Dibangun tanpa bloatware dengan standar performa produksi.' },
                  { icon: CheckCircle2, title: 'Garansi Maintenance & Bug-Fix', desc: 'Dukungan teknis pasca-launch agar sistem bisnis berjalan mulus.' },
                ].map((g, i) => {
                  const Icon = g.icon;
                  return (
                    <div key={i} className="p-4 bg-white dark:bg-[#141416] border border-neutral-200 dark:border-[#2A2932] flex items-start gap-3">
                      <Icon className="w-5 h-5 text-[#FFC107] shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-sm text-neutral-950 dark:text-white">{g.title}</h4>
                        <p className="text-xs text-neutral-600 dark:text-[#CBC3D7] mt-0.5">{g.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right 7 Cols: Structured Order Form */}
            <div className="lg:col-span-7 bg-white dark:bg-[#141416] border border-neutral-300 dark:border-[#2D2C36] p-6 sm:p-8 shadow-xl space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-[#26252F]">
                <div>
                  <h3 className="font-bold text-lg text-neutral-950 dark:text-white">Form Order &amp; Brief Proyek Software</h3>
                  <p className="font-mono text-[11px] text-neutral-500">DIRECT TO DATABASE + WHATSAPP HANDOFF</p>
                </div>
                <span className="font-mono text-[10px] px-2 py-0.5 bg-amber-500/15 text-amber-700 dark:text-[#FFC107]">READY</span>
              </div>

              {submittedOrder ? (
                <div className="p-6 bg-amber-500/10 border border-amber-500/40 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-[#FFC107] mx-auto" />
                  <div className="space-y-1">
                    <p className="font-mono text-[11px] text-amber-700 dark:text-[#FFC107] uppercase">BRIEF TERCATAT DI SISTEM</p>
                    <h4 className="font-mono font-bold text-2xl text-neutral-950 dark:text-white">{submittedOrder.id}</h4>
                    <p className="text-xs sm:text-sm text-neutral-700 dark:text-[#E4E1E7]">
                      Terima kasih, <strong>{submittedOrder.customerName}</strong>! Order <em>"{submittedOrder.projectTitle}"</em> sudah masuk ke Admin Dashboard LUTECH.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                    <a
                      href={buildWhatsAppLink(submittedOrder)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-6 py-3 bg-[#00A572] hover:bg-[#4EDEA3] text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      <PhoneCall className="w-4 h-4" />
                      <span>Kirim Ringkasan ke WhatsApp</span>
                    </a>
                    <button
                      onClick={() => { setSubmittedOrder(null); setProjectTitle(''); setDescription(''); }}
                      className="px-5 py-3 bg-neutral-200 dark:bg-[#2A292E] font-mono text-xs font-bold cursor-pointer"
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
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Nama Lengkap *</label>
                      <input
                        type="text"
                        required
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Budi Santoso"
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Nomor WhatsApp *</label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Bisnis / Instansi / Kampus</label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="CV Maju Jaya / Mahasiswa TI"
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Target Selesai</label>
                      <input
                        type="date"
                        value={deadline}
                        onChange={(e) => setDeadline(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-sm focus:outline-none focus:border-[#FFC107]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Nama Website / Aplikasi *</label>
                    <input
                      type="text"
                      required
                      value={projectTitle}
                      onChange={(e) => setProjectTitle(e.target.value)}
                      placeholder="Sistem Kasir POS & Inventory Multi-Cabang"
                      className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-sm focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Jenis Layanan</label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-xs focus:outline-none focus:border-[#FFC107]"
                      >
                        <option>Web App / Sistem Informasi</option>
                        <option>Landing Page / Company Profile</option>
                        <option>Custom Enterprise / SaaS</option>
                        <option>Aplikasi Tugas Akhir / Skripsi IT</option>
                        <option>Integrasi API / Payment / Bot WA</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Tech Stack</label>
                      <select
                        value={platformOrStack}
                        onChange={(e) => setPlatformOrStack(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-xs focus:outline-none focus:border-[#FFC107]"
                      >
                        <option>React + Node.js / Express</option>
                        <option>Next.js Full-Stack</option>
                        <option>Laravel (PHP + MySQL)</option>
                        <option>Rekomendasi Terbaik Lutech</option>
                      </select>
                    </div>
                    <div>
                      <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Estimasi Budget</label>
                      <select
                        value={budgetRange}
                        onChange={(e) => setBudgetRange(e.target.value)}
                        className="w-full px-3 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-xs focus:outline-none focus:border-[#FFC107]"
                      >
                        <option>Di bawah Rp 1,5 Juta</option>
                        <option>Rp 1,5 Juta - Rp 5 Juta</option>
                        <option>Rp 5 Juta - Rp 15 Juta</option>
                        <option>Di atas Rp 15 Juta</option>
                        <option>Diskusi / Fleksibel</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-mono text-[11px] uppercase text-neutral-600 dark:text-[#958EA0] mb-1">Deskripsi Fitur &amp; Alur Aplikasi *</label>
                    <textarea
                      required
                      rows={4}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Jelaskan fitur utama yang dibutuhkan (katalog, login multi-role, cetak struk, pembayaran QRIS, laporan bulanan, atau referensi)..."
                      className="w-full px-3.5 py-2.5 bg-neutral-100 dark:bg-[#0A0A0C] border border-neutral-300 dark:border-[#2E2D37] text-sm focus:outline-none focus:border-[#FFC107]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-[#FFC107] hover:bg-[#FFCA3A] disabled:opacity-60 text-black font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{submitting ? 'Menyimpan Brief...' : 'Kirim Order Proyek Lutech Code'}</span>
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* Minimal Engineering Studio Footer */}
      <footer className="bg-white dark:bg-[#09090C] border-t border-neutral-200 dark:border-[#24232B] py-6">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[11px] text-neutral-500">
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-[#FFC107]" />
            <span>© {new Date().getFullYear()} LUTECH CODE STUDIO // PADANG-ID</span>
          </div>
          <div className="flex items-center gap-5">
            <button onClick={() => navigateToSite('hub', onSwitchSite)} className="hover:text-[#FFC107] cursor-pointer">MAIN_HUB</button>
            <button onClick={() => navigateToSite('service', onSwitchSite)} className="hover:text-[#FFB800] cursor-pointer">01_SERVICE</button>
            <button onClick={() => navigateToSite('iot', onSwitchSite)} className="hover:text-[#4CD7F6] cursor-pointer">02_IOT</button>
          </div>
        </div>
      </footer>
    </div>
  );
};

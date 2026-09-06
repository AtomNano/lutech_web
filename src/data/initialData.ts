import { CompanyInfo, FaqItem, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician } from '../types';

export const initialCompanyInfo: CompanyInfo = {
  name: 'LUTECH',
  tagline: 'SERVICE & SOLUTION — Solusi Terpercaya PC & Laptop Anda',
  description: 'LUTECH hadir sebagai solusi terpercaya untuk perbaikan, perawatan, dan upgrade PC & Laptop Anda. Cepat, profesional, dan bergaransi.',
  address: 'Jl. Jayapura No. F19, Ulak Karang Sel., Kec. Padang Utara',
  city: 'Kota Padang, Sumatera Barat',
  phone: '0858 0578 6626',
  whatsapp: '6285805786626',
  instagram: 'https://instagram.com/lutech_padang',
  instagramHandle: '@lutech_padang',
  tiktok: 'https://tiktok.com/@lutech_padang',
  operatingHours: 'Senin - Sabtu: 09.00 - 21.00 WIB (Minggu: By Appointment)',
  mapsUrl: 'https://maps.google.com/?q=LUTECH+Padang+Service+Laptop',
  qrisImageUrl: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=800&auto=format&fit=crop',
  bankAccount: {
    bankName: 'Bank Nagari / BCA',
    accountNumber: '7100 0201 99281',
    accountHolder: 'LUTECH Padang / Admin'
  },
  handledUnitsText: '1.500+',
  maxWarrantyText: '90 Hari',
  transparencyText: '100% Video Transparan',
  technicianEmail: 'luthfi2264a@gmail.com',
  enableEmailNotification: true,
  enableWhatsAppRedirect: true,
  whatsappWebhookUrl: '',
  whatsappWebhookToken: ''
};

export const initialTechnicians: Technician[] = [
  {
    id: 'tech-1',
    name: 'Ilham (Lead Tech)',
    role: 'Senior Hardware & Motherboard Specialist',
    phone: '0822-8490-7711',
    specialty: ['Motherboard Repair', 'Reballing & IC Power', 'VGA GPU Repair', 'Water Damage Recovery'],
    activeTicketsCount: 3,
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop'
  },
  {
    id: 'tech-2',
    name: 'Fikri IT',
    role: 'PC Assembly & Software Specialist',
    phone: '0813-7455-8822',
    specialty: ['Custom PC Builder', 'BIOS Flashing', 'OS Optimization', 'Jaringan & Server'],
    activeTicketsCount: 2,
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop'
  },
  {
    id: 'tech-3',
    name: 'Rian Service',
    role: 'Mechanical & Screen Technician',
    phone: '0852-6321-9900',
    specialty: ['Engsel & Body Repair', 'Ganti LCD / LED', 'Keyboard & Trackpad', 'Pembersihan & Repaste'],
    activeTicketsCount: 1,
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
  }
];

export const initialServicePackages: ServicePackage[] = [
  {
    id: 'srv-1',
    title: 'Servis Motherboard & Mati Total',
    category: 'Hardware Perbaikan',
    shortDesc: 'Diagnosa jalur short IC, ganti IC Power/Charging, reballing, dan perbaikan board laptop.',
    fullDesc: 'Perbaikan laptop dengan kondisi mati total, kena tumpahan air (water damage), mati mendadak saat dipakai, tidak mau charging, atau short pada power rail menggunakan alat osiloskop dan thermal camera.',
    startingPrice: 150000,
    estimatedTime: '1 - 3 Hari',
    warranty: 'Garansi 30 - 60 Hari',
    iconName: 'Cpu',
    popular: true,
    includedFeatures: [
      'Diagnosa menyeluruh jalur tegangan 19V, 3.3V, 5V',
      'Pembersihan korosi ultrasonik jika kena air',
      'Penggantian kapasitor/mosfet/IC original',
      'Free Repaste thermal pasta premium',
      'Dokumentasi video pengerjaan dikirim ke WA'
    ]
  },
  {
    id: 'srv-2',
    title: 'Servis Engsel, Body Patah & Casing',
    category: 'Mekanikal & Body',
    shortDesc: 'Rekonstruksi dudukan baut engsel pecah, perbaikan casing retak dengan lem resin reinforced.',
    fullDesc: 'Solusi laptop susah dibuka, engsel macet, baut jebol, casing terangkat saat layar ditekuk. Dikerjakan dengan penguatan resin serat agar lebih kokoh dari aslinya.',
    startingPrice: 85000,
    estimatedTime: '3 - 6 Jam (Bisa Ditunggu)',
    warranty: 'Garansi Engsel 90 Hari',
    iconName: 'Wrench',
    popular: true,
    includedFeatures: [
      'Rekonstruksi kuningan baut patah',
      'Pelumasan & adjustment kelenturan engsel',
      'Penyatuan casing presisi tanpa bekas belepotan',
      'Pembersihan debu bagian dalam gratis'
    ]
  },
  {
    id: 'srv-3',
    title: 'Deep Cleaning & Repaste Suhu Dingin',
    category: 'Perawatan & Maintenance',
    shortDesc: 'Pembersihan heatsink, kipas, ganti thermal paste Honeywell PTM7950 / Arctic MX-6.',
    fullDesc: 'Laptop atau PC sering panas (overheat), kipas meraung kencang, throttling ngelag saat gaming atau rendering. Suhu dijamin turun 10°C - 20°C.',
    startingPrice: 65000,
    estimatedTime: '1 - 2 Jam (Bisa Ditunggu)',
    warranty: 'Garansi Suhu & Pengerjaan',
    iconName: 'Fan',
    popular: false,
    includedFeatures: [
      'Pembersihan debu fan & sirip heatsink exhaust',
      'Pembersihan sisa pasta kering dengan alkohol 99%',
      'Aplikasi Thermal Paste Premium (Arctic / PTM7950)',
      'Thermal pad baru untuk VRAM / VRM',
      'Benchmarking uji suhu sebelum & sesudah'
    ]
  },
  {
    id: 'srv-4',
    title: 'Rakit PC Custom (Gaming, Render, Office)',
    category: 'Perakitan & Modding',
    shortDesc: 'Konsultasi spek sesuai budget, manajemen kabel rapi, tuning BIOS, dan stress test 24 jam.',
    fullDesc: 'Jasa rakit PC impian di Padang mulai dari budget 3 jutaan hingga puluhan juta. Pilihan komponen transparan garansi resmi, cable management artistik dan airflow optimal.',
    startingPrice: 150000,
    estimatedTime: '1 Hari Kerja',
    warranty: 'Garansi Pengerjaan 6 Bulan + Garansi Part Resmi',
    iconName: 'Server',
    popular: true,
    includedFeatures: [
      'Konsultasi pemilihan komponen & bottleneck balance',
      'Manajemen kabel (Cable Routing) super rapi',
      'Instalasi Windows 11 Pro + Driver & Software Esensial',
      'Update BIOS terbaru & Aktifkan XMP/EXPO RAM',
      'Stress test Cinebench & Furmark 100% stabil'
    ]
  },
  {
    id: 'srv-5',
    title: 'Ganti Layar LCD & Keyboard Laptop',
    category: 'Penggantian Part',
    shortDesc: 'Penggantian panel LCD bergaris/pecah, keyboard tuts macet/rusak, baterai drop, upgrade SSD.',
    fullDesc: 'Sedia sparepart original untuk semua brand: ASUS, Acer, Lenovo, HP, Dell, MSI, Macbook. Layar IPS/OLED 60Hz - 165Hz tersedia.',
    startingPrice: 120000,
    estimatedTime: '2 - 4 Jam',
    warranty: 'Garansi Part 3 - 12 Bulan',
    iconName: 'Monitor',
    popular: false,
    includedFeatures: [
      'Layar LCD Original Grade A+ No Dead Pixel',
      'Keyboard empuk & presisi sesuai part number',
      'Baterai laptop original tahan lama',
      'Pemasangan rapi dan segel aman'
    ]
  },
  {
    id: 'srv-6',
    title: 'Konsultasi IT, Jaringan & Maintenance Kantor',
    category: 'IT Solusi Perusahaan',
    shortDesc: 'Setup Mikrotik WiFi kantor, file server lokal, CCTV, instalasi printer sharing, dan kontrak bulanan.',
    fullDesc: 'Layanan IT untuk instansi, kantor, kafe, sekolah di wilayah Padang dan sekitarnya. Termasuk troubleshooting jaringan ngelag dan backup database.',
    startingPrice: 250000,
    estimatedTime: 'Sesuai Scope Project',
    warranty: 'Garansi Dukungan Teknis 24/7',
    iconName: 'Network',
    popular: false,
    includedFeatures: [
      'Survei lokasi dan pemetaan titik jaringan',
      'Manajemen bandwidth WiFi anti rebutan',
      'Setup shared printer & NAS cloud kantor',
      'Pemberian laporan berkala & maintenance berkala'
    ]
  }
];

export const initialPortfolioItems: PortfolioItem[] = [
  {
    id: 'port-showcase-1',
    title: 'Asus ROG Strix G15 - Mati Total Korosi Jalur 19V',
    category: 'Service Motherboard',
    deviceModel: 'Asus ROG Strix G15 (G513)',
    customerInitials: 'Kak Rendy (Ulak Karang)',
    problem: 'Laptop mati total setelah tersiram air teh manis. Lampu indikator charger tidak menyala sama sekali dan tercium bau hangus.',
    solution: 'Pembersihan korosi ultrasonic cleaner, penggantian 2x MOSFET high-side 19V yang short, re-soldering IC PWM Controller, dan stress test Furmark 2 jam.',
    replacedComponents: ['Dual N-Channel MOSFET Nikos', 'IC PWM Controller 19V', 'Thermal Paste Arctic MX-4'],
    instagramUrl: 'https://www.instagram.com/lutech_padang/',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=800&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=800&auto=format&fit=crop',
    duration: '01:24',
    viewsCount: 1420,
    likesCount: 184,
    date: '2026-08-28',
    featured: true,
    tags: ['motherboard', 'matitotal', 'asusrog', 'waterdamage'],
    technicianName: 'Fikri IT'
  },
  {
    id: 'port-showcase-2',
    title: 'Acer Nitro 5 - Layar Pecah & Upgrade Panel 144Hz IPS',
    category: 'Ganti Layar LCD / OLED',
    deviceModel: 'Acer Nitro 5 AN515',
    customerInitials: 'Kak Dinda (Kuranji)',
    problem: 'Layar LCD retak parah akibat tertindih di dalam ransel, timbul garis-garis pelangi vertikal.',
    solution: 'Penggantian modul panel LCD 15.6 inch 144Hz IPS sRGB 100% Original, kalibrasi warna, dan pembersihan engsel agar buka-tutup halus.',
    replacedComponents: ['Panel LCD IPS 144Hz 40-Pin Slim FHD Original'],
    instagramUrl: 'https://www.instagram.com/lutech_padang/',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop',
    viewsCount: 980,
    likesCount: 112,
    date: '2026-08-25',
    featured: true,
    tags: ['lcd', 'acernitro', 'gantilayar', '144hz'],
    technicianName: 'Rian Service'
  },
  {
    id: 'port-showcase-3',
    title: 'Custom PC Rig Gaming RTX 4070 Ti Super White Aesthetics',
    category: 'Rakit PC Gaming & Rig',
    deviceModel: 'Custom Rig PC Gaming Intel i7-14700KF',
    customerInitials: 'Bang Fajar (Jati)',
    problem: 'Klien membutuhkan rakitan PC gaming dan render 3D bertema full white, cable management rapi tanpa kabel berserakan, dan suhu adem.',
    solution: 'Perakitan komponen bertema salju putih, pemasangan Liquid Cooler 360mm ARGB, cable management presisi custom sleeve, dan benchmarking Cinebench + 3DMark.',
    replacedComponents: ['Lian Li O11 Dynamic White', 'AIO Liquid 360 ARGB', 'Custom Cable Extension White'],
    instagramUrl: 'https://www.instagram.com/lutech_padang/',
    mediaType: 'video',
    mediaUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=800&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=800&auto=format&fit=crop',
    duration: '00:58',
    viewsCount: 2310,
    likesCount: 340,
    date: '2026-08-20',
    featured: true,
    tags: ['rakitpc', 'rtx4070', 'whitebuild', 'gamingpadang'],
    technicianName: 'Ilham Pratama'
  }
];

export const initialServiceTickets: ServiceTicket[] = [];


export const initialTrafficStats = {
  totalVisitors: 8420,
  todayVisitors: 142,
  thisMonthServices: 48,
  completedServices: 44,
  activeServices: 4,
  totalRevenue: 24850000, // Total omset bulan ini
  partsExpense: 13200000,  // Modal sparepart
  netProfit: 11650000      // Laba bersih
};

export const initialStaffUsers: StaffUser[] = [
  {
    id: 'staff-owner-admin',
    name: 'Admin LUTECH',
    username: 'admin',
    email: 'admin@lutechpadang.com',
    role: 'owner',
    roleLabel: 'Owner & Administrator',
    phone: '0858-0578-6626',
    password: 'admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    lastLogin: 'Hari ini'
  }
];

export const initialFaqs: FaqItem[] = [
  {
    id: 'faq-duration',
    category: 'waktu',
    categoryLabel: 'Estimasi Waktu',
    question: 'Berapa lama estimasi waktu pengerjaan servis di LUTECH Padang?',
    answer: 'Estimasi waktu pengerjaan transparan dan realistis sesuai tingkat kendala unit:',
    highlights: [
      'Perawatan Ringan (1 - 3 Jam, Bisa Ditunggu): Deep cleaning pasta thermal, instalasi sistem operasi, dan penggantian sparepart plug-and-play (baterai, keyboard, RAM, SSD).',
      'Servis Jalur Daya & Motherboard (1 - 3 Hari Kerja): Diagnosa jalur kelistrikan multimeter/osiloskop, penggantian komponen IC/mosfet short, dan running stress test stabilitas.'
    ],
    order: 1
  },
  {
    id: 'faq-warranty',
    category: 'garansi',
    categoryLabel: 'Garansi Servis',
    question: 'Bagaimana ketentuan dan masa garansi perbaikan di LUTECH?',
    answer: 'Setiap perbaikan dilindungi oleh garansi resmi tertulis dengan nota digital LUTECH Padang:',
    highlights: [
      'Servis Motherboard & Jalur Kelistrikan: Garansi pengerjaan 30 hingga 90 hari.',
      'Sparepart Baru (SSD, RAM, LCD, Baterai, Adaptor): Garansi distributor resmi 3 bulan hingga 1 tahun.',
      'Klaim Garansi Mudah: Cukup tunjukkan nomor tiket digital atau nomor WhatsApp terdaftar.'
    ],
    order: 2
  },
  {
    id: 'faq-motherboard',
    category: 'layanan',
    categoryLabel: 'Servis Motherboard',
    question: 'Kendala apa saja yang ditangani pada servis motherboard laptop?',
    answer: 'Penanganan fokus pada kerusakan realistis dan umum pada kelistrikan board:',
    highlights: [
      'Diagnosa jalur daya utama (19V, 5V, 3.3V) dan pengangkatan komponen short circuit (kapasitor keramik / mosfet).',
      'Penggantian IC Power, IC Charging, dan komponen pendukung kelistrikan original.',
      'Pembersihan korosi jalur akibat tumpahan cairan (water damage recovery).'
    ],
    order: 3
  },
  {
    id: 'faq-transparency',
    category: 'keamanan',
    categoryLabel: 'Transparansi & SOP',
    question: 'Bagaimana prosedur konfirmasi biaya dan keamanan data pelanggan?',
    answer: 'Kami menerapkan SOP workshop yang mengutamakan kenyamanan pelanggan:',
    highlights: [
      'Tanda Terima Digital Resmi: Setiap unit masuk tercatat dengan nomor tiket unik & foto fisik awal.',
      'Konfirmasi Estimasi Biaya di Awal: Pengerjaan hanya dilakukan setelah disetujui pelanggan, tanpa biaya siluman.',
      'Privasi Data Aman: File dan dokumen kerja pelanggan tetap aman tanpa dibuka sembarangan.'
    ],
    order: 4
  },
  {
    id: 'faq-payment',
    category: 'pembayaran',
    categoryLabel: 'Metode Pembayaran',
    question: 'Apa saja metode pembayaran yang diterima di LUTECH Padang?',
    answer: 'Mendukung kemudahan transaksi tunai maupun digital:',
    highlights: [
      'QRIS Dinamis / Statis Resmi (BCA, Bank Nagari, GoPay, OVO, DANA, ShopeePay, Livin).',
      'Transfer Rekening Bank Nagari & BCA Resmi Workshop.',
      'Pembayaran Tunai (Cash) langsung di frontdesk workshop.'
    ],
    order: 5
  }
];

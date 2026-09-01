import { CompanyInfo, PortfolioItem, ServicePackage, ServiceTicket, StaffUser, Technician } from '../types';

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
    accountHolder: 'LUTECH Padang / Ilham Pratama'
  }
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
    id: 'port-1',
    title: 'Restorasi Asus TUF Gaming FX505DT Mati Total Kena Air Es',
    category: 'Laptop',
    deviceModel: 'Asus TUF Gaming FX505DT',
    customerInitials: 'M. Iqbal (Ulak Karang)',
    problem: 'Laptop tersiram air es saat main game, mati seketika dan keluar bau terbakar. Di tempat servis lain divonis ganti motherboard 3.5 juta.',
    solution: 'Pembersihan korosi pada area 19V rail, penggantian Mosfet input AON7403 yang short, serta bypass jalur ground yang hangus. Selesai dan kembali hidup normal dengan biaya hemat!',
    replacedComponents: ['Mosfet AON7403', 'Kapasitor SMD 10uF'],
    instagramUrl: 'https://instagram.com/p/lutekpadang_tuf_matot',
    mediaType: 'video',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop',
    duration: '0:58',
    viewsCount: 4230,
    likesCount: 512,
    date: '2026-08-25',
    featured: true,
    tags: ['MatiTotal', 'MotherboardRepair', 'AsusTUF', 'WaterDamage', 'ServisPadang']
  },
  {
    id: 'port-2',
    title: 'Rakit PC Gaming & Render Putih Aesthetic Intel i5 14400F + RTX 4060',
    category: 'Rakit PC',
    deviceModel: 'Custom All-White RGB Rig',
    customerInitials: 'Rifki A. (Kuranji)',
    problem: 'Customer butuh PC untuk rendering Blender 3D dan live streaming Valorant budget 14 jutaan dengan tema serba putih dan airflow senyap.',
    solution: 'Rakit spesifikasi Intel i5-14400F, Mobo B760M White, RAM DDR5 32GB 6000MHz RGB, GPU RTX 4060 8GB White, Case Aquarium Panoramic, Liquid Cooler 240mm ARGB. Kabel di-braided rapi!',
    replacedComponents: ['Intel Core i5-14400F', 'VGA RTX 4060 8GB White', 'RAM 32GB DDR5 6000MHz'],
    instagramUrl: 'https://instagram.com/p/lutekpadang_pc_white_rtx4060',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=800&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=800&auto=format&fit=crop',
    viewsCount: 3180,
    likesCount: 420,
    date: '2026-08-20',
    featured: true,
    tags: ['RakitPC', 'PCGamingPadang', 'RTX4060', 'CustomPC', 'LutekPadang']
  },
  {
    id: 'port-3',
    title: 'Perbaikan Engsel Hancur & Casing Pecah Lenovo Ideapad Gaming 3',
    category: 'Laptop',
    deviceModel: 'Lenovo IdeaPad Gaming 3 15ARH05',
    customerInitials: 'Dina P. (Padang Barat)',
    problem: 'Engsel sebelah kanan macet keras sehingga dudukan baut di casing bawah pecah berantakan dan layar terangkat hampir patah.',
    solution: 'Rekonstruksi dudukan mur kuningan menggunakan teknik resin reinforced, penyesuaian tension baut engsel agar buka tutup layar kembali smooth dan kokoh.',
    replacedComponents: ['Baut & Mur Kuningan', 'Resin Fiber Double Layer'],
    instagramUrl: 'https://instagram.com/p/lutekpadang_engsel_lenovo',
    mediaType: 'video',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1593642702821-c8da6771f0c6?q=80&w=800&auto=format&fit=crop',
    duration: '0:45',
    viewsCount: 2890,
    likesCount: 335,
    date: '2026-08-15',
    featured: true,
    tags: ['EngselLaptop', 'LenovoGaming', 'BodyRepair', 'LutekDokumentasi']
  },
  {
    id: 'port-4',
    title: 'Drop Suhu 23°C! Deep Cleaning & Repaste PTM7950 Acer Predator Helios',
    category: 'Laptop',
    deviceModel: 'Acer Predator Helios 300',
    customerInitials: 'Budi S. (Lubuk Begalung)',
    problem: 'Suhu CPU tembus 98°C dan sering freeze patah-patah saat main Cyberpunk 2077. Fan kotor berdebu tebal.',
    solution: 'Pembersihan menyeluruh 2 kipas turbofan, ganti pasta dengan Phase Change Thermal Honeywell PTM7950 + thermal putty K5 Pro pada VRAM. Suhu maksimal stabil di 75°C!',
    replacedComponents: ['Honeywell PTM7950 Thermal Pad', 'Thermal Putty K5 Pro'],
    instagramUrl: 'https://instagram.com/p/lutekpadang_repaste_helios',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?q=80&w=800&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544652478-6653e09f18a2?q=80&w=800&auto=format&fit=crop',
    viewsCount: 1950,
    likesCount: 210,
    date: '2026-08-10',
    featured: false,
    tags: ['Overheating', 'PTM7950', 'DeepClean', 'PredatorHelios']
  },
  {
    id: 'port-5',
    title: 'Ganti Layar 144Hz IPS & Upgrade NVMe SSD 1TB HP Victus 16',
    category: 'Laptop',
    deviceModel: 'HP Victus 16-e0088AX',
    customerInitials: 'Fauzan (Indarung)',
    problem: 'Layar LCD tertindih dalam tas hingga timbul garis vertikal warna-warni dan kapasitas SSD bawaan 256GB penuh.',
    solution: 'Penggantian panel LCD Original 16.1 inch 144Hz Full HD IPS + Cloning data Windows ke SSD NVMe Gen4 1TB Kingston KC3000.',
    replacedComponents: ['Panel LCD 16.1" 144Hz FHD IPS', 'SSD NVMe Gen4 1TB Kingston KC3000'],
    instagramUrl: 'https://instagram.com/p/lutekpadang_lcd_victus',
    mediaType: 'video',
    mediaUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?q=80&w=800&auto=format&fit=crop',
    duration: '0:35',
    viewsCount: 1820,
    likesCount: 189,
    date: '2026-08-05',
    featured: false,
    tags: ['GantiLCD', 'UpgradeSSD', 'HPVictus', 'ServisLaptopPadang']
  },
  {
    id: 'port-6',
    title: 'Setup Jaringan Mikrotik & File Server Kantor Notaris Padang',
    category: 'Konsultasi IT',
    deviceModel: 'Mikrotik RB750Gr3 + Synology NAS',
    customerInitials: 'Kantor Notaris Fadli, SH (Padang)',
    problem: 'WiFi kantor sering putus, file kerja tercecer di masing-masing komputer tanpa backup aman.',
    solution: 'Pemasangan Router Mikrotik dengan pembagian bandwidth 4 divisi, setup NAS Synology 4TB RAID 1 auto-backup, dan printer network sharing ke 12 PC.',
    replacedComponents: ['Mikrotik RB750Gr3', 'Synology NAS 4TB', 'Kabel LAN Cat6'],
    instagramUrl: 'https://instagram.com/p/lutekpadang_it_kantor',
    mediaType: 'image',
    mediaUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=800&auto=format&fit=crop',
    thumbnailUrl: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?q=80&w=800&auto=format&fit=crop',
    viewsCount: 1420,
    likesCount: 165,
    date: '2026-07-28',
    featured: false,
    tags: ['ITSolution', 'MikrotikPadang', 'FileServer', 'JaringanKantor']
  }
];

export const initialServiceTickets: ServiceTicket[] = [
  {
    id: 'LTK-202608-8821',
    customerName: 'Muhammad Aditya',
    customerPhone: '081267891234',
    customerAddress: 'Jl. Raden Saleh No. 14, Flamboyan Baru',
    city: 'Padang Barat, Kota Padang',
    deviceType: 'laptop',
    deviceBrand: 'Asus ROG Strix G513IH',
    deviceSerial: 'M9NRCX01423859A',
    serviceCategory: 'mati_total',
    problemDescription: 'Laptop mati total setelah dipakai main game sambil dicas pas mati lampu. Sekarang ditekan tombol power tidak ada respon, lampu indikator charger tidak nyala sama sekali.',
    symptoms: ['Tidak bisa nyala', 'Lampu charger mati', 'Tercium bau sedikit gosong'],
    deliveryType: 'dropoff',
    status: 'in_progress',
    statusNotes: 'Sedang proses penggantian IC Power 3.3V/5V dan kapasitor filter yang terbakar di motherboard.',
    technicianName: 'Ilham (Lead Tech)',
    diagnosedProblem: 'Ditemukan short circuit pada kapasitor jalur VIN 19V dan IC regulator RT6575BGQW mati akibat lonjakan arus PLN.',
    solutionProvided: 'Ganti kapasitor SMD 10uF 25V (2 pcs) dan IC Power Step-Down RT6575 original, re-paste Honeywell PTM7950.',
    repairItems: [
      {
        id: 'rep-1',
        name: 'Jasa Servis Motherboard & Re-soldering IC',
        category: 'labor',
        cost: 250000,
        partBaseCost: 0,
        warranty: 'Garansi 45 Hari'
      },
      {
        id: 'rep-2',
        name: 'IC Regulator Power RT6575 Original + SMD Cap',
        category: 'sparepart',
        cost: 180000,
        partBaseCost: 65000,
        warranty: 'Garansi Part 45 Hari'
      },
      {
        id: 'rep-3',
        name: 'Deep Cleaning Heatsink + Honeywell PTM7950 Repaste',
        category: 'sparepart',
        cost: 85000,
        partBaseCost: 25000,
        warranty: 'Garansi Suhu Dingin'
      }
    ],
    laborFee: 250000,
    partsFee: 265000,
    discount: 15000,
    totalFee: 500000,
    paidAmount: 200000,
    paymentStatus: 'down_payment',
    paymentMethod: 'qris',
    media: [
      {
        id: 'med-1',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop',
        caption: 'Kondisi awal motherboard sebelum pembongkaran',
        stage: 'before',
        createdAt: '2026-08-30 11:20'
      },
      {
        id: 'med-2',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1591799264318-7e6ef8ddb7ea?q=80&w=800&auto=format&fit=crop',
        caption: 'Pengecekan tegangan dengan multimeter & thermal camera',
        stage: 'in_progress',
        createdAt: '2026-08-31 09:15'
      }
    ],
    estimatedCompletion: '2026-09-01 16:00 WIB',
    createdAt: '2026-08-30 10:15',
    updatedAt: '2026-08-31 09:30',
    technicianNotes: 'Komponen sudah ready, sisa pengerjaan solder dan running test 3 jam.'
  },
  {
    id: 'LTK-202608-8794',
    customerName: 'Siti Rahmawati',
    customerPhone: '085376549988',
    customerAddress: 'Perumahan Unand Blok C No. 5, Limau Manis',
    city: 'Pauh, Kota Padang',
    deviceType: 'laptop',
    deviceBrand: 'Lenovo IdeaPad Slim 3 14ALC6',
    deviceSerial: 'PF2K8901',
    serviceCategory: 'ganti_lcd',
    problemDescription: 'Layar pecah retak di bagian sudut kiri bawah karena ketumpuk buku tebal di tas kampus. Sebagian layar muncul garis hitam.',
    symptoms: ['Layar pecah / retak', 'Garis hitam dan kedip-kedip'],
    deliveryType: 'pickup',
    status: 'ready_for_pickup',
    statusNotes: 'Layar baru sudah dipasang dan ditest QC. Kualitas tampilan normal dan siap diambil / diantar.',
    technicianName: 'Rian Service',
    diagnosedProblem: 'Panel LCD IPS 14.0 inch Full HD 30 pin pecah fisik pada lapisan polariser.',
    solutionProvided: 'Penggantian 1 unit panel LCD LED Slim 14.0 FHD IPS 30 Pin Non-Bracket Baru Grade A+ (No Dead Pixel).',
    repairItems: [
      {
        id: 'rep-4',
        name: 'Panel LCD 14.0" FHD IPS 30-Pin New Grade A+',
        category: 'sparepart',
        cost: 650000,
        partBaseCost: 480000,
        warranty: 'Garansi 3 Bulan'
      },
      {
        id: 'rep-5',
        name: 'Jasa Pasang LCD Presisi & Pengecekan Bezel',
        category: 'labor',
        cost: 75000,
        partBaseCost: 0,
        warranty: 'Garansi Pemasangan'
      }
    ],
    laborFee: 75000,
    partsFee: 650000,
    discount: 0,
    totalFee: 725000,
    paidAmount: 725000,
    paymentStatus: 'paid',
    paymentMethod: 'qris',
    paymentProof: 'https://images.unsplash.com/photo-1556742049-0a67e557201b?q=80&w=400&auto=format&fit=crop',
    paymentDate: '2026-08-31 10:45',
    media: [
      {
        id: 'med-3',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?q=80&w=800&auto=format&fit=crop',
        caption: 'Hasil setelah diganti layar baru, bening dan jernih',
        stage: 'result',
        createdAt: '2026-08-31 10:10'
      }
    ],
    estimatedCompletion: '2026-08-31 12:00 WIB',
    createdAt: '2026-08-29 14:00',
    updatedAt: '2026-08-31 10:45',
    technicianNotes: 'Sudah lunas via QRIS Lutek Padang. Menunggu konfirmasi antar kurir atau diambil langsung.'
  },
  {
    id: 'LTK-202608-8750',
    customerName: 'Hendri Kurniawan',
    customerPhone: '081399881122',
    customerAddress: 'Komp. Filano Jaya Blok B No. 9',
    city: 'Kubu Dalam Parak Karakah, Padang Timur',
    deviceType: 'custom_pc',
    deviceBrand: 'PC Rakitan Intel Core i7 Gaming Rig',
    deviceSerial: 'CUST-2024-HK',
    serviceCategory: 'thermal_maintenance',
    problemDescription: 'PC sering mati mendadak kalau lagi rendering Premiere Pro. Suhu CPU terdeteksi 95C dan kipas Liquid Cooler berbunyi ngorok.',
    symptoms: ['Suhu CPU panas overheat', 'Mati mendadak / shutdown sendiri', 'Kipas berisik'],
    deliveryType: 'dropoff',
    status: 'completed',
    statusNotes: 'PC selesai diservis dan sudah diserahkan ke pelanggan.',
    technicianName: 'Fikri IT',
    diagnosedProblem: 'Pompa AIO Cooler tersumbat gelembung udara dan pasta prosesor kering mengeras.',
    solutionProvided: 'Ganti Liquid Cooler 240mm ARGB baru, aplikasi pasta Noctua NT-H2, dan tata ulang jalur airflow casing.',
    repairItems: [
      {
        id: 'rep-6',
        name: 'AIO Liquid Cooler 240mm ARGB Black',
        category: 'sparepart',
        cost: 680000,
        partBaseCost: 520000,
        warranty: 'Garansi Resmi 2 Tahun'
      },
      {
        id: 'rep-7',
        name: 'Deep Cleaning, Cable Management & Repaste Noctua NT-H2',
        category: 'labor',
        cost: 120000,
        partBaseCost: 30000,
        warranty: 'Garansi Suhu Stabil'
      }
    ],
    laborFee: 120000,
    partsFee: 680000,
    discount: 0,
    totalFee: 800000,
    paidAmount: 800000,
    paymentStatus: 'paid',
    paymentMethod: 'bank_transfer',
    paymentDate: '2026-08-28 17:30',
    media: [
      {
        id: 'med-4',
        type: 'image',
        url: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?q=80&w=800&auto=format&fit=crop',
        caption: 'PC rakitan rapi, suhu rendering stabil 68°C',
        stage: 'result',
        createdAt: '2026-08-28 16:30'
      }
    ],
    estimatedCompletion: '2026-08-28 16:00 WIB',
    createdAt: '2026-08-27 11:00',
    updatedAt: '2026-08-28 17:30',
    completedAt: '2026-08-28 17:30',
    technicianNotes: 'Customer sangat puas, hasil stress test 100% lulus.',
    customerFeedbackRating: 5,
    customerFeedbackComment: 'Pelayanan Lutek Padang mantap bana! PC gaming ambo dingin baliak dan pengerjaan cewek-cewek rapi bana.'
  },
  {
    id: 'LTK-202608-8902',
    customerName: 'Anisa Putri',
    customerPhone: '082170112233',
    customerAddress: 'Jati Baru No. 12 (Belakang RS M. Djamil)',
    city: 'Padang Timur, Kota Padang',
    deviceType: 'laptop',
    deviceBrand: 'Acer Aspire 5 A514',
    deviceSerial: 'NXA28SN0019',
    serviceCategory: 'engsel_body',
    problemDescription: 'Engsel sebelah kiri patah dan baut copot saat laptop dibuka, casing terangkat dan kabel fleksibel LCD terjepit.',
    symptoms: ['Engsel patah / macet', 'Casing terangkat'],
    deliveryType: 'dropoff',
    status: 'diagnosing',
    statusNotes: 'Sedang dibongkar untuk cek kondisi dudukan baut casing atas dan fleksibel LCD.',
    technicianName: 'Rian Service',
    diagnosedProblem: 'Dudukan 4 baut kuningan di cover A patah, engsel kaku butuh pelumasan.',
    solutionProvided: 'Rekonstruksi dudukan mur dengan lem resin serat, stel kekenduran engsel.',
    repairItems: [
      {
        id: 'rep-8',
        name: 'Rekonstruksi Engsel & Casing Resin Fiber Double Layer',
        category: 'labor',
        cost: 110000,
        partBaseCost: 15000,
        warranty: 'Garansi 90 Hari'
      }
    ],
    laborFee: 110000,
    partsFee: 0,
    discount: 0,
    totalFee: 110000,
    paidAmount: 0,
    paymentStatus: 'unpaid',
    media: [],
    estimatedCompletion: '2026-09-01 14:00 WIB',
    createdAt: '2026-08-31 08:30',
    updatedAt: '2026-08-31 08:45',
    technicianNotes: 'Estimasi pengerjaan 4 jam setelah persetujuan customer.'
  }
];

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
    id: 'staff-owner',
    name: 'Ilham Pratama',
    username: 'owner',
    email: 'owner@lutechpadang.com',
    role: 'owner',
    roleLabel: 'Owner & Super Admin',
    phone: '0822-8490-7711',
    password: 'lutechmaster',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
    lastLogin: 'Hari ini, 08:30 WIB'
  },
  {
    id: 'staff-lead-tech',
    name: 'Fikri IT',
    username: 'fikri',
    email: 'fikri@lutechpadang.com',
    role: 'lead_tech',
    roleLabel: 'Lead Hardware Specialist',
    phone: '0813-7455-8822',
    password: 'teknisi123',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop',
    lastLogin: 'Kemarin, 19:40 WIB'
  },
  {
    id: 'staff-tech-rian',
    name: 'Rian Service',
    username: 'rian',
    email: 'rian@lutechpadang.com',
    role: 'technician',
    roleLabel: 'Mechanical & LCD Tech',
    phone: '0852-6321-9900',
    password: 'teknisi123',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop',
    lastLogin: '2 hari lalu'
  },
  {
    id: 'staff-frontdesk',
    name: 'Sari Customer Care',
    username: 'kasir',
    email: 'cs@lutechpadang.com',
    role: 'frontdesk',
    roleLabel: 'Frontdesk & Kasir',
    phone: '0858-0578-6626',
    password: 'kasir123',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=200&auto=format&fit=crop',
    lastLogin: 'Hari ini, 09:15 WIB'
  }
];

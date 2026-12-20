export type DeviceType = 'laptop' | 'pc' | 'custom_pc' | 'printer' | 'other';

export type ServiceCategory = 
  | 'mati_total' 
  | 'upgrade' 
  | 'ganti_lcd' 
  | 'engsel_body' 
  | 'install_os' 
  | 'thermal_maintenance' 
  | 'rakit_pc' 
  | 'motherboard_repair'
  | 'konsultasi' 
  | 'lainnya'
  | 'laptop'
  | 'pc_desktop'
  | 'pc_assembly'
  | 'consultation';

export type TicketStatus = 
  | 'pending'          // Menunggu Diterima / Antrean
  | 'diagnosing'       // Tahap Pengecekan & Diagnosa
  | 'waiting_approval' // Menunggu Persetujuan Biaya dari Pelanggan
  | 'in_progress'      // Sedang Dikerjakan / Penggantian Part
  | 'repairing'        // Alias for in_progress
  | 'qc_testing'       // Quality Control & Stress Test
  | 'testing'          // Alias for qc_testing
  | 'ready_for_pickup' // Selesai, Siap Diambil / Diantar
  | 'completed'        // Sudah Selesai & Diambil
  | 'cancelled';       // Dibatalkan

export type PaymentStatus = 'unpaid' | 'down_payment' | 'paid' | 'refunded' | 'pending_verification';
export type PaymentMethod = 'qris' | 'bank_transfer' | 'cash' | 'online';
export type DeliveryType = 'dropoff' | 'pickup' | 'onsite';

export interface RepairItem {
  id: string;
  name: string;
  category: 'sparepart' | 'labor' | 'software' | 'consumable';
  cost: number;        // Harga ke customer (satuan)
  partBaseCost?: number; // Modal harga beli part (satuan)
  warranty?: string;    // e.g., "30 Hari", "3 Bulan", "1 Tahun"
  quantity?: number;    // Jumlah unit / pcs (default: 1)
  isPaid?: boolean;     // true = Barang sudah dibayarkan / dibeli sendiri oleh customer / lunas
}

export interface DirectTransaction {
  id: string; // e.g. "TRX-202610-0012"
  type: 'income' | 'expense'; // kas masuk / kas keluar
  category: 'consumable' | 'quick_service' | 'accessory' | 'parts_direct' | 'other';
  title: string; // e.g. "Termaplastik yang kepakai"
  amount: number; // e.g. 20000
  paymentMethod: 'cash' | 'qris' | 'bank_transfer';
  customerName?: string; // e.g. "Pelanggan Meja Kasir"
  customerPhone?: string;
  relatedTicketId?: string; // nomor tiket jika terkait tiket servis
  receivedByName: string; // Staf penerima kas
  receivedById?: string;
  notes?: string;
  createdAt: string; // ISO string
}

export interface CommissionAllocation {
  id: string;
  technicianName: string;
  role?: string;
  percentage?: number;
  amount: number;
}

export interface TicketMedia {
  id: string;
  type: 'image' | 'video';
  url: string;
  caption: string;
  stage: 'before' | 'in_progress' | 'after' | 'result';
  createdAt: string;
}

export interface ProgressLogEntry {
  id: string;
  timestamp: string;
  status: TicketStatus;
  title: string;
  description: string;
  technicianName?: string;
  technician?: string;
  photoUrl?: string;
}

export interface ServiceTicket {
  id: string; // e.g. "LTK-202608-8821"
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  city?: string; // Default: "Padang"
  deviceType?: DeviceType;
  deviceBrand: string; // e.g. "Asus ROG", "Lenovo ThinkPad", "Custom Gaming PC"
  deviceModel?: string;
  deviceSerial?: string;
  devicePassword?: string; // PIN / Sandi Windows / Mac / Layar Kunci untuk QC Testing
  accessories?: string[]; // Kelengkapan unit: Charger, Adaptor, Tas, Dus, Kabel, Mouse, dll.
  deviceSpecs?: string; // Ringkasan spesifikasi (misal: "Core i5-1135G7, RAM 16GB, SSD 512GB")
  processor?: string;
  ram?: string;
  storage?: string;
  graphicsCard?: string;
  serviceCategory?: ServiceCategory;
  category?: string;
  problemDescription?: string;
  issueDescription?: string;
  symptoms?: string[];
  deliveryType?: DeliveryType;
  
  status: TicketStatus;
  statusNotes?: string;
  technicianName?: string;
  assignedTechnician?: string;
  
  diagnosedProblem?: string;
  diagnosis?: string;
  solutionProvided?: string;
  repairItems?: RepairItem[];
  
  laborFee?: number;
  partsFee?: number;
  sparepartCost?: number;
  serviceFee?: number;
  technicianCommission?: number;
  commissionAllocations?: CommissionAllocation[];
  discount?: number;
  estimatedCost?: number;
  totalFee: number;
  paidAmount?: number;
  dpAmount?: number; // Nominal DP / Uang Muka jasa
  warranty?: string;
  
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentProof?: string;
  paymentDate?: string;
  
  media?: TicketMedia[];
  progressLog?: ProgressLogEntry[];
  
  beforeImageUrl?: string;
  progressImageUrl?: string;
  afterImageUrl?: string;
  replacedComponents?: string[];
  
  estimatedCompletion?: string;
  createdAt: string;
  updatedAt?: string;
  completedAt?: string;
  completedDate?: string;
  
  technicianNotes?: string;
  customerFeedbackRating?: number;
  customerFeedbackComment?: string;
  createdById?: string;
  createdByName?: string;
  isDeleted?: boolean;
  deletedAt?: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: 'Laptop' | 'PC Desktop' | 'Rakit PC' | 'Konsultasi IT' | 'Restorasi' | string;
  deviceModel: string;
  customerInitials?: string;
  problem: string;
  solution: string;
  replacedComponents?: string[];
  instagramUrl: string;
  mediaType: 'video' | 'image';
  mediaUrl: string;
  thumbnailUrl: string;
  duration?: string;
  viewsCount: number;
  likesCount: number;
  date: string;
  featured?: boolean;
  tags: string[];
  ticketId?: string;
  technicianName?: string;
  beforeImageUrl?: string;
  progressImageUrl?: string;
  afterImageUrl?: string;
}

export interface ServicePackage {
  id: string;
  title: string;
  category: string;
  shortDesc: string;
  fullDesc: string;
  startingPrice: number;
  estimatedTime: string;
  warranty: string;
  iconName: string;
  popular?: boolean;
  includedFeatures: string[];
}

export interface Technician {
  id: string;
  name: string;
  role: string;
  phone: string;
  specialty?: string[];
  specialization?: string[];
  activeTicketsCount?: number;
  activeTasksCount?: number;
  completedTasksCount?: number;
  rating?: number;
  avatarUrl: string;
}

export interface CompanyInfo {
  name: string;
  tagline: string;
  description: string;
  address: string;
  city: string;
  phone: string;
  whatsapp: string;
  whatsappNumber?: string;
  instagram: string;
  instagramHandle: string;
  tiktok: string;
  operatingHours: string;
  mapsUrl: string;
  qrisImageUrl: string;
  qrisNmid?: string;
  bankAccount: {
    bankName: string;
    accountNumber: string;
    accountHolder: string;
  };
  // Workshop Stats & Custom Text
  handledUnitsText?: string;      // e.g. "1.500+"
  maxWarrantyText?: string;       // e.g. "90 Hari"
  transparencyText?: string;      // e.g. "100% Video Transparan"
  // Notification Config for Technicians
  technicianEmail?: string; // Default: luthfi2264a@gmail.com
  enableEmailNotification?: boolean; // Default: true
  enableWhatsAppRedirect?: boolean; // Default: true
  whatsappWebhookUrl?: string; // Optional WhatsApp Gateway API (Fonnte, Wablas, etc)
  whatsappWebhookToken?: string;
  // Workshop Velocity / Queue Estimation
  dailyCapacity?: number; // Kapasitas unit laptop/PC selesai per hari (default: 2)
  // QRIS Payment Switch
  enableQris?: boolean; // false = dibekukan sementara (default), true = aktif
}

export interface FaqItem {
  id: string;
  category: 'waktu' | 'garansi' | 'pembayaran' | 'layanan' | 'keamanan' | string;
  categoryLabel?: string;
  question: string;
  answer: string;
  highlights?: string[];
  order?: number;
}

export interface NotificationLog {
  id: string;
  timestamp: string;
  ticketId: string;
  channel: 'email' | 'whatsapp' | 'webhook';
  recipient: string;
  status: 'sent' | 'pending' | 'logged' | 'failed';
  details: string;
}

export interface AiConsultationRequest {
  deviceType: string;
  brandModel: string;
  issueCategory: string;
  issueDescription: string;
  symptoms: string[];
}

export interface AiConsultationResult {
  preliminaryDiagnosis: string;
  urgencyLevel: 'low' | 'medium' | 'high' | 'critical';
  estimatedCostRange: string;
  suggestedAction: string;
  repairTimeEstimate: string;
  precautions: string[];
  recommendedParts?: string[];
}

export type StaffRole = 'owner' | 'lead_tech' | 'technician' | 'frontdesk';

export interface StaffUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: StaffRole;
  roleLabel: string;
  avatarUrl: string;
  phone: string;
  password?: string;
  lastLogin?: string;
}

export type ProjectDivision = 'iot' | 'code';
export type ProjectInquiryStatus = 'new' | 'discussing' | 'quoted' | 'in_progress' | 'completed' | 'cancelled';

export interface ProjectInquiry {
  id: string;
  division: ProjectDivision;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  organization?: string; // Kampus / Instansi / Perusahaan
  projectTitle: string;
  category: string; // e.g., 'Tugas Akhir / Skripsi', 'Riset Lab', 'Web App / SaaS', etc.
  platformOrStack: string; // e.g., 'ESP32 + MQTT' or 'React + Node.js'
  budgetRange: string;
  deadline?: string;
  description: string;
  status: ProjectInquiryStatus;
  adminNotes?: string;
  quotedPrice?: number;
  createdAt: string;
  updatedAt?: string;
}

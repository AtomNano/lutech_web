import { FirebaseService } from './firebaseService';
import { isVideoUrl } from '../utils/media';
import { 
  CompanyInfo, 
  DirectTransaction,
  FaqItem,
  PortfolioItem, 
  RepairItem, 
  ServicePackage, 
  ServiceTicket, 
  StaffUser,
  Technician, 
  TicketMedia, 
  TicketStatus 
} from '../types';
import { 
  initialCompanyInfo, 
  initialFaqs,
  initialPortfolioItems, 
  initialServicePackages, 
  initialServiceTickets, 
  initialStaffUsers,
  initialTechnicians,
  initialTrafficStats 
} from '../data/initialData';

const STORAGE_KEYS = {
  TICKETS: 'lutek_tickets_v3',
  PORTFOLIO: 'lutek_portfolio_v3',
  SERVICES: 'lutek_services_v2',
  FAQS: 'lutek_faqs_v2',
  COMPANY: 'lutek_company_v2',
  TECHNICIANS: 'lutek_technicians_v2',
  VISITS: 'lutek_visits_v2',
  STAFF_USERS: 'lutek_staff_users_v2',
  DIRECT_TRANSACTIONS: 'lutek_direct_transactions_v1',
  AUTH_SESSION: 'lutek_auth_session_v1',
  AUTH_TOKEN: 'lutek_auth_jwt_v1',
  LOGIN_ATTEMPTS: 'lutek_login_attempts_v1',
};

// Helper for LocalStorage
function getFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item);
  } catch (e) {
    console.error(`Error reading ${key} from localStorage`, e);
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    console.error(`Error saving ${key} to localStorage`, e);
  }
}

export const StorageService = {
  // Company Info
  getCompanyInfo(): CompanyInfo {
    const info = getFromStorage(STORAGE_KEYS.COMPANY, initialCompanyInfo);
    return {
      ...initialCompanyInfo,
      ...(info || {}),
      whatsapp: info?.whatsapp || initialCompanyInfo.whatsapp || '6285805786626',
      whatsappNumber: info?.whatsappNumber || info?.whatsapp || initialCompanyInfo.whatsapp || '0858 0578 6626',
      phone: info?.phone || initialCompanyInfo.phone || '0858 0578 6626',
      instagramHandle: info?.instagramHandle || initialCompanyInfo.instagramHandle || '@lutech_padang',
      instagram: info?.instagram || initialCompanyInfo.instagram || 'https://instagram.com/lutech_padang',
      address: info?.address || initialCompanyInfo.address,
      city: info?.city || initialCompanyInfo.city,
      bankAccount: info?.bankAccount || initialCompanyInfo.bankAccount,
      handledUnitsText: info?.handledUnitsText || initialCompanyInfo.handledUnitsText || '1.500+',
      maxWarrantyText: info?.maxWarrantyText || initialCompanyInfo.maxWarrantyText || '90 Hari',
      transparencyText: info?.transparencyText || initialCompanyInfo.transparencyText || '100% Video Transparan',
      technicianEmail: info?.technicianEmail || initialCompanyInfo.technicianEmail || 'luthfi2264a@gmail.com',
      enableEmailNotification: info?.enableEmailNotification !== undefined ? info.enableEmailNotification : true,
      enableWhatsAppRedirect: info?.enableWhatsAppRedirect !== undefined ? info.enableWhatsAppRedirect : true,
      whatsappWebhookUrl: info?.whatsappWebhookUrl || '',
      whatsappWebhookToken: info?.whatsappWebhookToken || '',
    };
  },
  
  saveCompanyInfo(info: CompanyInfo): void {
    saveToStorage(STORAGE_KEYS.COMPANY, info);
    FirebaseService.saveCompanyInfo(info).catch(e => console.error(e));
  },

  // Service Tickets
  getTickets(includeDeleted: boolean = false): ServiceTicket[] {
    let tickets = getFromStorage<ServiceTicket[]>(STORAGE_KEYS.TICKETS, initialServiceTickets);
    if (!includeDeleted) {
      tickets = tickets.filter(t => !t.isDeleted);
    }
    // Normalize properties for backwards compatibility
    return tickets.map(t => {
      // Legacy extraction fallback if PIN or accessories were stored in problemDescription text
      let legacyPass = '';
      let legacyAcc: string[] = [];
      const combinedDesc = `${t.problemDescription || ''} ${t.issueDescription || ''}`;
      const passMatch = combinedDesc.match(/\[PIN\/Password Unit:\s*([^\]]+)\]/i);
      if (passMatch) legacyPass = passMatch[1].trim();
      const accMatch = combinedDesc.match(/\[Kelengkapan:\s*([^\]]+)\]/i);
      if (accMatch) legacyAcc = accMatch[1].split(',').map(s => s.trim()).filter(Boolean);

      const parsedAccessories = Array.isArray(t.accessories) && t.accessories.length > 0
        ? t.accessories
        : (typeof (t as any).accessories === 'string' && (t as any).accessories.trim()
            ? (t as any).accessories.split(',').map((s: string) => s.trim()).filter(Boolean)
            : (legacyAcc.length > 0 ? legacyAcc : []));

      return {
        ...t,
        deviceModel: t.deviceModel || t.deviceBrand,
        deviceSerial: t.deviceSerial || '-',
        devicePassword: t.devicePassword || legacyPass || '',
        accessories: parsedAccessories,
        deviceSpecs: t.deviceSpecs || [t.processor, t.ram, t.storage, t.graphicsCard].filter(Boolean).join(' • ') || '',
        assignedTechnician: t.assignedTechnician || t.technicianName || 'Tim Teknisi LUTECH',
        technicianName: t.technicianName || t.assignedTechnician || 'Tim Teknisi LUTECH',
        issueDescription: t.issueDescription || t.problemDescription || '',
        problemDescription: t.problemDescription || t.issueDescription || '',
        diagnosis: t.diagnosis || t.diagnosedProblem || '',
        diagnosedProblem: t.diagnosedProblem || t.diagnosis || '',
        sparepartCost: t.sparepartCost !== undefined ? t.sparepartCost : (t.partsFee || 0),
        serviceFee: t.serviceFee !== undefined ? t.serviceFee : (t.laborFee || 0),
        category: t.category || (t.deviceType === 'pc' ? 'pc_desktop' : t.deviceType === 'custom_pc' ? 'pc_assembly' : 'laptop'),
        progressLog: t.progressLog || [
          {
            id: 'log-1',
            timestamp: t.createdAt,
            status: 'pending',
            title: 'Unit Diterima Workshop',
            description: 'Perangkat masuk antrean inspeksi fisik & kelengkapan.',
            technicianName: 'Admin LUTECH'
          }
        ]
      };
    });
  },

  saveTickets(tickets: ServiceTicket[]): void {
    if (!Array.isArray(tickets)) return;
    saveToStorage(STORAGE_KEYS.TICKETS, tickets);
  },

  getTicketById(id: string): ServiceTicket | undefined {
    const tickets = this.getTickets();
    const cleanId = id.trim().toUpperCase();
    return tickets.find(t => t.id && t.id.trim().toUpperCase() === cleanId);
  },

  searchTickets(query: string): ServiceTicket[] {
    const tickets = this.getTickets();
    const clean = query.trim().toLowerCase();
    if (!clean) return [];
    const digits = clean.replace(/\D/g, '');
    
    return tickets.filter(t => {
      const matchId = t.id && t.id.toLowerCase().includes(clean);
      const matchName = t.customerName && t.customerName.toLowerCase().includes(clean);
      const matchBrand = t.deviceBrand && t.deviceBrand.toLowerCase().includes(clean);
      const matchModel = t.deviceModel && t.deviceModel.toLowerCase().includes(clean);
      
      let matchPhone = false;
      if (t.customerPhone) {
        const phoneDigits = t.customerPhone.replace(/\D/g, '');
        if (digits.length >= 4) {
          matchPhone = phoneDigits.includes(digits) || 
                       phoneDigits.replace(/^62/, '0').includes(digits.replace(/^62/, '0'));
        } else {
          matchPhone = t.customerPhone.toLowerCase().includes(clean);
        }
      }

      return matchId || matchName || matchBrand || matchModel || matchPhone;
    });
  },

  createTicket(data: Partial<ServiceTicket>): ServiceTicket {
    const tickets = this.getTickets();
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 7).replace('-', '');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const newId = `LTK-${dateStr}-${randomSuffix}`;
    
    const newTicket: ServiceTicket = {
      ...data,
      id: newId,
      customerName: data.customerName || 'Pelanggan LUTECH',
      customerPhone: data.customerPhone || '',
      customerAddress: data.customerAddress || 'Kota Padang',
      city: data.city || 'Padang',
      deviceType: data.deviceType || 'laptop',
      deviceBrand: data.deviceBrand || 'Laptop',
      deviceModel: data.deviceModel || data.deviceBrand || 'Laptop',
      deviceSerial: data.deviceSerial || '-',
      devicePassword: data.devicePassword || '',
      accessories: Array.isArray(data.accessories) ? data.accessories : [],
      deviceSpecs: data.deviceSpecs || [data.processor, data.ram, data.storage, data.graphicsCard].filter(Boolean).join(' • ') || '',
      processor: data.processor || '',
      ram: data.ram || '',
      storage: data.storage || '',
      graphicsCard: data.graphicsCard || '',
      serviceCategory: data.serviceCategory || 'mati_total',
      category: data.category || (data.deviceType === 'pc' ? 'pc_desktop' : data.deviceType === 'custom_pc' ? 'pc_assembly' : 'laptop'),
      problemDescription: data.problemDescription || data.issueDescription || '',
      issueDescription: data.issueDescription || data.problemDescription || '',
      symptoms: data.symptoms || [],
      deliveryType: data.deliveryType || 'dropoff',
      status: data.status || 'pending',
      technicianName: data.technicianName || data.assignedTechnician || 'Tim Teknisi LUTECH',
      assignedTechnician: data.assignedTechnician || data.technicianName || 'Tim Teknisi LUTECH',
      diagnosedProblem: data.diagnosedProblem || '',
      diagnosis: data.diagnosis || '',
      solutionProvided: data.solutionProvided || '',
      repairItems: data.repairItems || [],
      laborFee: data.laborFee || 0,
      partsFee: data.partsFee || 0,
      sparepartCost: data.sparepartCost || 0,
      serviceFee: data.serviceFee || 0,
      technicianCommission: typeof data.technicianCommission === 'number' 
        ? data.technicianCommission 
        : Math.round((data.serviceFee || data.laborFee || 0) * 0.5),
      discount: data.discount || 0,
      totalFee: data.totalFee || 0,
      paidAmount: data.paidAmount || 0,
      dpAmount: data.dpAmount || 0,
      warranty: data.warranty || '30 Hari Garansi LUTECH',
      paymentStatus: data.paymentStatus || 'unpaid',
      media: data.media || [],
      estimatedCompletion: data.estimatedCompletion || '1-2 Hari Kerja',
      technicianNotes: data.technicianNotes || '',
      createdById: data.createdById || 'staff-owner-admin',
      createdByName: data.createdByName || 'Admin LUTECH',
      progressLog: data.progressLog || [
        {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
          status: 'pending',
          title: 'Pendaftaran Tiket Servis',
          description: 'Tiket berhasil dibuat melalui form online LUTECH Padang. Menunggu kedatangan unit / penjemputan teknisi.',
          technicianName: 'Sistem LUTECH'
        }
      ],
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    const updatedList = [newTicket, ...tickets];
    saveToStorage(STORAGE_KEYS.TICKETS, updatedList);
    
    // Fire and forget sync to Firebase
    import('./firebaseService').then(mod => {
      mod.FirebaseService.createTicket(newTicket);
    }).catch(console.error);
    
    return newTicket;
  },

  updateTicket(id: string, updates: Partial<ServiceTicket>): ServiceTicket | null {
    const tickets = this.getTickets();
    const index = tickets.findIndex(t => t.id.toUpperCase() === id.toUpperCase());
    if (index === -1) return null;

    const existing = tickets[index];
    const updated: ServiceTicket = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 16),
    };

    if (updates.assignedTechnician) {
      updated.technicianName = updates.assignedTechnician;
    }
    if (updates.diagnosis) {
      updated.diagnosedProblem = updates.diagnosis;
    }
    if (updates.sparepartCost !== undefined || updates.serviceFee !== undefined) {
      const parts = updates.sparepartCost !== undefined ? updates.sparepartCost : (existing.sparepartCost || 0);
      const fee = updates.serviceFee !== undefined ? updates.serviceFee : (existing.serviceFee || 0);
      updated.partsFee = parts;
      updated.laborFee = fee;
      updated.totalFee = parts + fee;
    }

    // Auto mark as completed timestamp
    if (updates.status === 'completed' && !existing.completedAt) {
      updated.completedAt = new Date().toISOString().replace('T', ' ').slice(0, 16);
      updated.completedDate = new Date().toISOString().replace('T', ' ').slice(0, 10);
    }

    // Synchronize media array with before/progress/after images
    const mediaList: TicketMedia[] = [...(updated.media || [])];
    const nowIso = new Date().toISOString();
    
    if (updated.beforeImageUrl && !mediaList.some(m => m.url === updated.beforeImageUrl)) {
      mediaList.push({
        id: `med-bef-${Date.now()}`,
        type: isVideoUrl(updated.beforeImageUrl) ? 'video' : 'image',
        url: updated.beforeImageUrl,
        caption: `Kondisi Awal Unit (${updated.deviceBrand})`,
        stage: 'before',
        createdAt: nowIso
      });
    }
    if (updated.progressImageUrl && !mediaList.some(m => m.url === updated.progressImageUrl)) {
      mediaList.push({
        id: `med-prog-${Date.now()}`,
        type: isVideoUrl(updated.progressImageUrl) ? 'video' : 'image',
        url: updated.progressImageUrl,
        caption: `Proses Servis & Komponen Pengganti`,
        stage: 'in_progress',
        createdAt: nowIso
      });
    }
    if (updated.afterImageUrl && !mediaList.some(m => m.url === updated.afterImageUrl)) {
      mediaList.push({
        id: `med-aft-${Date.now()}`,
        type: isVideoUrl(updated.afterImageUrl) ? 'video' : 'image',
        url: updated.afterImageUrl,
        caption: `Unit Selesai & Berfungsi Normal`,
        stage: 'result',
        createdAt: nowIso
      });
    }
    updated.media = mediaList;

    tickets[index] = updated;
    saveToStorage(STORAGE_KEYS.TICKETS, tickets);
    
    // Fire and forget sync to Firebase
    import('./firebaseService').then(mod => {
      mod.FirebaseService.updateTicket(id.toUpperCase(), updated);
    }).catch(console.error);

    return updated;
  },

  deleteTicket(id: string): boolean {
    const tickets = this.getTickets();
    const filtered = tickets.filter(t => t.id.toUpperCase() !== id.toUpperCase());
    if (filtered.length === tickets.length) return false;
    saveToStorage(STORAGE_KEYS.TICKETS, filtered);
    
    // Fire and forget sync to Firebase
    import('./firebaseService').then(mod => {
      mod.FirebaseService.deleteTicket(id.toUpperCase());
    }).catch(console.error);

    return true;
  },

  // Traffic & Visitors
  recordVisitor(): { totalVisitors: number; todayVisitors: number } {
    const visits = getFromStorage(STORAGE_KEYS.VISITS, initialTrafficStats);
    visits.totalVisitors = (visits.totalVisitors || 8420) + 1;
    visits.todayVisitors = (visits.todayVisitors || 142) + 1;

    saveToStorage(STORAGE_KEYS.VISITS, visits);
    return {
      totalVisitors: visits.totalVisitors,
      todayVisitors: visits.todayVisitors
    };
  },

  getFinancialReport() {
    const tickets = this.getTickets();
    const visits = getFromStorage(STORAGE_KEYS.VISITS, initialTrafficStats);
    
    const totalTickets = tickets.length;
    const activeTickets = tickets.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
    const completedTickets = tickets.filter(t => t.status === 'completed').length;

    // Total revenue from paid tickets and partial DP
    const totalRevenue = tickets.reduce((sum, t) => sum + (t.paidAmount || (t.paymentStatus === 'paid' ? t.totalFee : 0)), 0);

    // Total base expense for spareparts purchased
    const partsBaseExpense = tickets.reduce((sum, t) => {
      const itemsCost = t.repairItems?.filter(i => i.category === 'sparepart').reduce((itemSum, item) => itemSum + (item.partBaseCost || (item.cost * 0.65)), 0) || 0;
      return sum + itemsCost;
    }, 0);

    // Net profit = totalRevenue - partsBaseExpense
    const netProfit = Math.max(0, totalRevenue - partsBaseExpense);

    return {
      totalVisitors: visits.totalVisitors,
      todayVisitors: visits.todayVisitors,
      totalTickets,
      activeTickets,
      completedTickets,
      totalRevenue,
      partsBaseExpense,
      netProfit
    };
  },

  // Portfolio
  getPortfolios(): PortfolioItem[] {
    return getFromStorage(STORAGE_KEYS.PORTFOLIO, initialPortfolioItems);
  },

  savePortfolios(items: PortfolioItem[]): void {
    saveToStorage(STORAGE_KEYS.PORTFOLIO, items);
  },

  addPortfolio(item: Omit<PortfolioItem, 'id' | 'viewsCount' | 'likesCount' | 'date'>): PortfolioItem {
    const list = this.getPortfolios();
    const newItem: PortfolioItem = {
      ...item,
      id: `port-${Date.now()}`,
      viewsCount: 1,
      likesCount: 0,
      date: new Date().toISOString().slice(0, 10),
    };
    const updated = [newItem, ...list];
    saveToStorage(STORAGE_KEYS.PORTFOLIO, updated);

    // Fire and forget sync to Firebase
    import('./firebaseService').then(mod => {
      mod.FirebaseService.createPortfolio(newItem);
    }).catch(console.error);

    return newItem;
  },

  updatePortfolio(id: string, updates: Partial<PortfolioItem>): PortfolioItem | null {
    const list = this.getPortfolios();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...updates };
    list[idx] = updated;
    saveToStorage(STORAGE_KEYS.PORTFOLIO, list);

    // Fire and forget sync to Firebase
    import('./firebaseService').then(mod => {
      mod.FirebaseService.updatePortfolio(id, updates);
    }).catch(console.error);

    return updated;
  },

  deletePortfolio(id: string): boolean {
    const list = this.getPortfolios();
    const filtered = list.filter(p => p.id !== id);
    if (filtered.length === list.length) return false;
    saveToStorage(STORAGE_KEYS.PORTFOLIO, filtered);

    // Fire and forget sync to Firebase
    import('./firebaseService').then(mod => {
      mod.FirebaseService.deletePortfolio(id);
    }).catch(console.error);

    return true;
  },

  likePortfolio(id: string): number {
    const list = this.getPortfolios();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return 0;
    list[idx].likesCount = (list[idx].likesCount || 0) + 1;
    saveToStorage(STORAGE_KEYS.PORTFOLIO, list);
    return list[idx].likesCount;
  },

  // Technicians (Synced with registered Staff Users)
  getTechnicians(): Technician[] {
    const staff = this.getStaffUsers();
    if (staff && staff.length > 0) {
      return staff.map(s => ({
        id: s.id,
        name: s.name,
        role: s.roleLabel || (s.role === 'owner' ? 'Owner & Administrator' : s.role === 'lead_tech' ? 'Lead Technician' : 'Teknisi Servis'),
        phone: s.phone || '0858-0578-6626',
        specialty: ['Hardware & Motherboard', 'Troubleshooting PC & Laptop'],
        activeTicketsCount: 0,
        avatarUrl: s.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop',
        completedTasksCount: 0
      }));
    }
    const techs = getFromStorage<Technician[]>(STORAGE_KEYS.TECHNICIANS, initialTechnicians);
    return techs.map(t => ({
      ...t,
      specialization: t.specialization || t.specialty || ['Hardware & Troubleshooting'],
      activeTasksCount: t.activeTasksCount !== undefined ? t.activeTasksCount : (t.activeTicketsCount || 0),
      completedTasksCount: t.completedTasksCount || 15
    }));
  },

  saveTechnicians(techs: Technician[]): void {
    saveToStorage(STORAGE_KEYS.TECHNICIANS, techs);
  },
  addTechnician(tech: Omit<Technician, 'id'>): Technician {
    const techs = this.getTechnicians();
    const newTech: Technician = {
      ...tech,
      id: `tech-${Date.now()}`
    };
    const updated = [...techs, newTech];
    saveToStorage(STORAGE_KEYS.TECHNICIANS, updated);
    return newTech;
  },

  deleteTechnician(id: string): boolean {
    const techs = this.getTechnicians();
    const filtered = techs.filter(t => t.id !== id);
    if (filtered.length === techs.length) return false;
    saveToStorage(STORAGE_KEYS.TECHNICIANS, filtered);
    return true;
  },

  // Services
  getServices(): ServicePackage[] {
    return getFromStorage(STORAGE_KEYS.SERVICES, initialServicePackages);
  },
  saveServices(services: ServicePackage[]): void {
    saveToStorage(STORAGE_KEYS.SERVICES, services);
  },

  addService(pkg: Omit<ServicePackage, 'id'>): ServicePackage {
    const list = this.getServices();
    const newPkg: ServicePackage = {
      ...pkg,
      id: `srv-${Date.now()}`
    };
    const updated = [...list, newPkg];
    saveToStorage(STORAGE_KEYS.SERVICES, updated);
    return newPkg;
  },

  updateService(id: string, updates: Partial<ServicePackage>): ServicePackage | null {
    const list = this.getServices();
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...updates };
    list[idx] = updated;
    saveToStorage(STORAGE_KEYS.SERVICES, list);
    return updated;
  },

  deleteService(id: string): boolean {
    const list = this.getServices();
    const filtered = list.filter(s => s.id !== id);
    if (filtered.length === list.length) return false;
    saveToStorage(STORAGE_KEYS.SERVICES, filtered);
    return true;
  },

  resetServicesToDefault(): ServicePackage[] {
    saveToStorage(STORAGE_KEYS.SERVICES, initialServicePackages);
    return initialServicePackages;
  },

  // FAQ CRUD
  getFaqs(): FaqItem[] {
    return getFromStorage<FaqItem[]>(STORAGE_KEYS.FAQS, initialFaqs);
  },

  saveFaqs(faqs: FaqItem[]): void {
    saveToStorage(STORAGE_KEYS.FAQS, faqs);
  },

  addFaq(faq: Omit<FaqItem, 'id'>): FaqItem {
    const list = this.getFaqs();
    const newFaq: FaqItem = {
      ...faq,
      id: `faq-${Date.now()}`,
      order: (list.length || 0) + 1
    };
    const updated = [...list, newFaq];
    saveToStorage(STORAGE_KEYS.FAQS, updated);
    return newFaq;
  },

  updateFaq(id: string, updates: Partial<FaqItem>): FaqItem | null {
    const list = this.getFaqs();
    const idx = list.findIndex(f => f.id === id);
    if (idx === -1) return null;
    const updated = { ...list[idx], ...updates };
    list[idx] = updated;
    saveToStorage(STORAGE_KEYS.FAQS, list);
    return updated;
  },

  deleteFaq(id: string): boolean {
    const list = this.getFaqs();
    const filtered = list.filter(f => f.id !== id);
    if (filtered.length === list.length) return false;
    saveToStorage(STORAGE_KEYS.FAQS, filtered);
    return true;
  },

  resetFaqsToDefault(): FaqItem[] {
    saveToStorage(STORAGE_KEYS.FAQS, initialFaqs);
    return initialFaqs;
  },

  // Staff & RBAC Authentication
  getStaffUsers(): StaffUser[] {
    const stored = localStorage.getItem(STORAGE_KEYS.STAFF_USERS);
    if (!stored) {
      // Fresh install — seed default admin account
      saveToStorage(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
      return initialStaffUsers;
    }
    const list = getFromStorage<StaffUser[]>(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
    if (!Array.isArray(list) || list.length === 0) {
      saveToStorage(STORAGE_KEYS.STAFF_USERS, initialStaffUsers);
      return initialStaffUsers;
    }
    return list;
  },

  saveStaffUsers(users: StaffUser[]): void {
    const current = getFromStorage<StaffUser[]>(STORAGE_KEYS.STAFF_USERS, []);
    // Preserve local password if incoming array omits password
    const merged = users.map(u => {
      if (!u.password) {
        const match = current.find(c => c.id === u.id);
        if (match && match.password) {
          return { ...u, password: match.password };
        }
      }
      return u;
    });
    saveToStorage(STORAGE_KEYS.STAFF_USERS, merged);
  },

  addStaffUser(user: Omit<StaffUser, 'id'>): StaffUser {
    const users = this.getStaffUsers();
    const newUser: StaffUser = {
      ...user,
      id: `staff-${Date.now()}`
    };
    const updated = [...users, newUser];
    this.saveStaffUsers(updated);
    FirebaseService.saveStaff(newUser).catch(e => console.error(e));
    return newUser;
  },

  updateStaffUser(id: string, updates: Partial<StaffUser>): StaffUser | null {
    const users = this.getStaffUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    const existing = users[idx];
    const newPassword = (updates.password && updates.password.trim() !== '') 
      ? updates.password.trim() 
      : existing.password;

    const updated = { 
      ...existing, 
      ...updates,
      password: newPassword
    };
    users[idx] = updated;
    this.saveStaffUsers(users);

    // Sync active session if the updated user is currently logged in
    const session = this.getAuthSession();
    if (session && session.id === id) {
      this.saveAuthSession({ ...session, ...updated });
    }

    FirebaseService.saveStaff(updated).catch(e => console.error(e));
    return updated;
  },

  deleteStaffUser(id: string): boolean {
    const users = this.getStaffUsers();
    // Cannot delete the main owner/admin if it's the last one
    if (users.length <= 1) return false;
    const filtered = users.filter(u => u.id !== id);
    if (filtered.length === users.length) return false;
    this.saveStaffUsers(filtered);
    FirebaseService.deleteStaff(id).catch(e => console.error(e));
    return true;
  },

  getStaffUserById(id: string): StaffUser | undefined {
    return this.getStaffUsers().find(u => u.id === id);
  },

  getStaffUserByUsernameOrEmail(identifier: string): StaffUser | undefined {
    const clean = identifier.trim().toLowerCase();
    return this.getStaffUsers().find(
      u => u.username.toLowerCase() === clean || u.email.toLowerCase() === clean
    );
  },

  // Login Rate Limiting & Lockout
  getLoginAttempts(): { count: number; lockedUntil: number | null } {
    return getFromStorage(STORAGE_KEYS.LOGIN_ATTEMPTS, { count: 0, lockedUntil: null });
  },

  recordFailedLoginAttempt(): { count: number; lockedUntil: number | null; isLocked: boolean } {
    const current = this.getLoginAttempts();
    const newCount = current.count + 1;
    let lockedUntil = current.lockedUntil;
    
    // Lock for 60 seconds after 5 failed attempts
    if (newCount >= 5) {
      lockedUntil = Date.now() + 60 * 1000;
    }
    
    const result = { count: newCount, lockedUntil };
    saveToStorage(STORAGE_KEYS.LOGIN_ATTEMPTS, result);
    return { ...result, isLocked: lockedUntil !== null && Date.now() < lockedUntil };
  },

  resetLoginAttempts(): void {
    saveToStorage(STORAGE_KEYS.LOGIN_ATTEMPTS, { count: 0, lockedUntil: null });
  },

  authenticateStaff(identifier: string, passwordInput: string): { success: boolean; user?: StaffUser; error?: string; remainingAttempts?: number } {
    const attempts = this.getLoginAttempts();
    if (attempts.lockedUntil && Date.now() < attempts.lockedUntil) {
      const remainingSeconds = Math.ceil((attempts.lockedUntil - Date.now()) / 1000);
      return { 
        success: false, 
        error: `Akses ditangguhkan sementara demi keamanan. Silakan tunggu ${remainingSeconds} detik lagi.` 
      };
    }

    const user = this.getStaffUserByUsernameOrEmail(identifier);
    if (!user) {
      const recorded = this.recordFailedLoginAttempt();
      const remaining = Math.max(0, 5 - recorded.count);
      return { 
        success: false, 
        error: `Akun staf '${identifier}' tidak ditemukan.`,
        remainingAttempts: remaining
      };
    }

    if (user.password !== passwordInput) {
      const recorded = this.recordFailedLoginAttempt();
      const remaining = Math.max(0, 5 - recorded.count);
      return { 
        success: false, 
        error: `Kata sandi salah untuk akun ${user.name}.`,
        remainingAttempts: remaining
      };
    }

    // Success: reset attempts & save session
    this.resetLoginAttempts();
    const updatedUser: StaffUser = {
      ...user,
      lastLogin: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
    };

    this.saveAuthSession(updatedUser);
    return { success: true, user: updatedUser };
  },

  loginStaff(user: StaffUser): void {
    this.resetLoginAttempts();
    this.saveAuthSession(user);
  },

  getAuthSession(): StaffUser | null {
    return getFromStorage<StaffUser | null>(STORAGE_KEYS.AUTH_SESSION, null);
  },

  saveAuthSession(user: StaffUser): void {
    saveToStorage(STORAGE_KEYS.AUTH_SESSION, user);
  },

  getAuthToken(): string | null {
    return localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  saveAuthToken(token: string): void {
    localStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  clearAuthToken(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  clearAuthSession(): void {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  // Direct Non-Ticket Transactions (Kas Masuk / Penjualan Langsung / Consumables)
  getDirectTransactions(): DirectTransaction[] {
    return getFromStorage<DirectTransaction[]>(STORAGE_KEYS.DIRECT_TRANSACTIONS, []);
  },

  saveDirectTransaction(tx: DirectTransaction): DirectTransaction {
    const list = this.getDirectTransactions();
    const existingIndex = list.findIndex(t => t.id === tx.id);
    let updated: DirectTransaction[];
    if (existingIndex >= 0) {
      updated = [...list];
      updated[existingIndex] = tx;
    } else {
      updated = [tx, ...list];
    }
    saveToStorage(STORAGE_KEYS.DIRECT_TRANSACTIONS, updated);
    return tx;
  },

  deleteDirectTransaction(id: string): void {
    const list = this.getDirectTransactions();
    const updated = list.filter(t => t.id !== id);
    saveToStorage(STORAGE_KEYS.DIRECT_TRANSACTIONS, updated);
  },

  resetToDefault(): void {
    localStorage.removeItem(STORAGE_KEYS.TICKETS);
    localStorage.removeItem(STORAGE_KEYS.PORTFOLIO);
    localStorage.removeItem(STORAGE_KEYS.SERVICES);
    localStorage.removeItem(STORAGE_KEYS.COMPANY);
    localStorage.removeItem(STORAGE_KEYS.TECHNICIANS);
    localStorage.removeItem(STORAGE_KEYS.VISITS);
    localStorage.removeItem(STORAGE_KEYS.STAFF_USERS);
    localStorage.removeItem(STORAGE_KEYS.DIRECT_TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
    localStorage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.LOGIN_ATTEMPTS);
  }
};

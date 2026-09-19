import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  DollarSign, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Search, 
  Filter, 
  Edit3, 
  Save, 
  Plus, 
  Trash2, 
  Send, 
  Phone, 
  TrendingUp, 
  FileSpreadsheet, 
  Printer, 
  Settings, 
  Sparkles, 
  ShieldCheck, 
  QrCode,
  Laptop, Instagram, Video, Image,
  MessageCircle,
  Eye,
  Check,
  X,
  UserCheck,
  LogOut,
  User,
  Bell,
  Mail,
  RefreshCw,
  Wrench,
  PlusCircle,
  Upload,
  UploadCloud,
  Link,
  ImageIcon,
  Camera,
  Layers,
  ArrowRight,
  FileText,
  Menu,
  HelpCircle,
  ExternalLink,
  ChevronLeft
, RefreshCcw } from 'lucide-react';
import { 
  ServiceTicket, 
  Technician, 
  TicketStatus, 
  CompanyInfo, 
  PaymentStatus,
  ServiceCategory,
  StaffUser,
  NotificationLog,
  PortfolioItem
} from '../types';
import { StorageService } from '../services/storage';
import { FirebaseService } from '../services/firebaseService';
import { RupiahInput } from './admin/RupiahInput';
import { initialCompanyInfo } from '../data/initialData';
import { AdminSidebar, AdminTab } from './admin/AdminSidebar';
import { PaymentHistoryTab } from './admin/PaymentHistoryTab';
import { ServicesManagementTab } from './admin/ServicesManagementTab';
import { FaqManagementTab } from './admin/FaqManagementTab';
import { StaffManagementTab } from './admin/StaffManagementTab';
import { FinancialPrintReportModal } from './admin/FinancialPrintReportModal';
import { WalkInTicketModal } from './admin/WalkInTicketModal';
import { QrisUploadField } from './admin/QrisUploadField';
import { LutechLogo } from './LutechLogo';
import { ThemeToggle } from './ThemeToggle';

interface AdminDashboardProps {
  tickets?: ServiceTicket[];
  technicians?: Technician[];
  companyInfo?: CompanyInfo;
  currentStaffUser?: StaffUser | null;
  portfolios?: PortfolioItem[];
  onLogout?: () => void;
  onRefreshData?: () => void;
  onViewTicketDetail?: (ticketId: string) => void;
  onExitToWebsite?: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  tickets = [],
  technicians = [],
  companyInfo = initialCompanyInfo,
  currentStaffUser = null,
  portfolios: propPortfolios,
  onLogout = () => {},
  onRefreshData = () => {},
  onViewTicketDetail = (_ticketId: string) => {},
  onExitToWebsite,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [viewingDetailTicket, setViewingDetailTicket] = useState<ServiceTicket | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [technicianFilter, setTechnicianFilter] = useState<string>('all');
  const [settingsSubTab, setSettingsSubTab] = useState<'profile' | 'staff'>('profile');

  // Walk-In POS Modal
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);
  
  // Quick Edit Modal
  const [editingTicket, setEditingTicket] = useState<ServiceTicket | null>(null);
  const [editStatus, setEditStatus] = useState<TicketStatus>('pending');
  const [editTechnician, setEditTechnician] = useState<string>('');
  const [editDiagnosis, setEditDiagnosis] = useState<string>('');
  const [editSparepartCost, setEditSparepartCost] = useState<number>(0);
  const [editServiceFee, setEditServiceFee] = useState<number>(0);
  const [editWarranty, setEditWarranty] = useState<string>('');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [newProgressNote, setNewProgressNote] = useState<string>('');
  const [newProgressTech, setNewProgressTech] = useState<string>('');

  // Photo & Documentation States for Ticket Quick Edit
  const [editBeforeImage, setEditBeforeImage] = useState<string>('');
  const [editProgressImage, setEditProgressImage] = useState<string>('');
  const [editAfterImage, setEditAfterImage] = useState<string>('');
  const [editReplacedComponents, setEditReplacedComponents] = useState<string>('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState<boolean>(false);

  // New Technician Modal
  const [isAddingTech, setIsAddingTech] = useState(false);
  const [newTechName, setNewTechName] = useState('');
  const [newTechRole, setNewTechRole] = useState('Teknisi Laptop & PC');
  const [newTechPhone, setNewTechPhone] = useState('08');
  const [newTechSpecialization, setNewTechSpecialization] = useState('Hardware Motherboard & Chipset');

  // Portfolio Admin
  const [portfolios, setPortfolios] = useState<PortfolioItem[]>(() => {
    if (propPortfolios !== undefined) return propPortfolios;
    return StorageService.getPortfolios();
  });
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [isSyncingPortfolios, setIsSyncingPortfolios] = useState(false);
  const [syncFeedback, setSyncFeedback] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null);
  const [portfolioToDelete, setPortfolioToDelete] = useState<PortfolioItem | null>(null);
  const [isDeletingPortfolio, setIsDeletingPortfolio] = useState(false);

  // Sync state with parent props
  useEffect(() => {
    if (propPortfolios !== undefined) {
      setPortfolios(prev => {
        if (prev === propPortfolios) return prev;
        if (
          prev.length === propPortfolios.length &&
          prev.every((p, i) => p.id === propPortfolios[i]?.id)
        ) {
          return prev;
        }
        return propPortfolios;
      });
    }
  }, [propPortfolios]);
  
  const [selectedTicketIdForPortfolio, setSelectedTicketIdForPortfolio] = useState<string>('');
  const [portTitle, setPortTitle] = useState('');
  const [portCategory, setPortCategory] = useState('Service Motherboard');
  const [portDeviceModel, setPortDeviceModel] = useState('');
  const [portCustomerInitials, setPortCustomerInitials] = useState('');
  const [portProblem, setPortProblem] = useState('');
  const [portSolution, setPortSolution] = useState('');
  const [portComponents, setPortComponents] = useState('');
  const [portInstagramUrl, setPortInstagramUrl] = useState('');
  const [portMediaType, setPortMediaType] = useState<'video' | 'image'>('video');
  const [portMediaUrl, setPortMediaUrl] = useState('');
  const [portThumbnailUrl, setPortThumbnailUrl] = useState('');
  const [portBeforeImageUrl, setPortBeforeImageUrl] = useState('');
  const [portAfterImageUrl, setPortAfterImageUrl] = useState('');
  const [portTicketId, setPortTicketId] = useState('');
  const [portTechnicianName, setPortTechnicianName] = useState('');
  const [syncSuccessMessage, setSyncSuccessMessage] = useState('');

  // Image compression utility
  const compressImageFile = (file: File, callback: (base64: string) => void) => {
    if (!file) return;
    setIsProcessingPhoto(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 1200;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
        callback(dataUrl);
        setIsProcessingPhoto(false);
      };
      img.onerror = () => setIsProcessingPhoto(false);
      img.src = e.target?.result as string;
    };
    reader.onerror = () => setIsProcessingPhoto(false);
    reader.readAsDataURL(file);
  };

  const resetPortfolioForm = () => {
    setSelectedTicketIdForPortfolio('');
    setPortTitle(''); setPortCategory('Service Motherboard'); setPortDeviceModel('');
    setPortCustomerInitials(''); setPortProblem(''); setPortSolution('');
    setPortComponents(''); setPortInstagramUrl(''); setPortMediaType('video');
    setPortMediaUrl(''); setPortThumbnailUrl('');
    setPortBeforeImageUrl(''); setPortAfterImageUrl('');
    setPortTicketId(''); setPortTechnicianName('');
    setSyncSuccessMessage('');
    setEditingPortfolioId(null);
  };

  const populatePortfolioFromTicket = (ticket: ServiceTicket) => {
    let mappedCategory = 'Service Motherboard';
    const catLower = (ticket.category || ticket.serviceCategory || '').toLowerCase();
    const descLower = `${ticket.problemDescription} ${ticket.diagnosis} ${ticket.diagnosedProblem}`.toLowerCase();
    if (descLower.includes('layar') || descLower.includes('lcd') || catLower.includes('lcd') || descLower.includes('oled')) {
      mappedCategory = 'Ganti Layar LCD / OLED';
    } else if (descLower.includes('vga') || descLower.includes('gpu')) {
      mappedCategory = 'Perbaikan VGA / GPU';
    } else if (descLower.includes('thermal') || descLower.includes('cleaning') || descLower.includes('pasta') || descLower.includes('panas')) {
      mappedCategory = 'Cleaning & Thermal Pasta';
    } else if (catLower.includes('assembly') || catLower.includes('rakit') || descLower.includes('rakit')) {
      mappedCategory = 'Rakit PC Gaming & Rig';
    } else if (descLower.includes('instal') || descLower.includes('windows') || descLower.includes('recovery') || descLower.includes('bios')) {
      mappedCategory = 'Instalasi & Recovery Data';
    }

    const cleanDevice = `${ticket.deviceBrand} ${ticket.deviceModel || ''}`.trim();
    const customerFirstName = ticket.customerName.split(' ')[0] || 'Pelanggan';
    const locationPart = ticket.customerAddress ? ticket.customerAddress.split(',')[0].trim() : 'Padang';
    const cleanInitials = `Kak ${customerFirstName} (${locationPart})`;
    const cleanTitle = `${cleanDevice} - ${ticket.diagnosedProblem || ticket.diagnosis || ticket.problemDescription || 'Servis & Perbaikan Normal'}`;
    
    const compStr = (ticket.replacedComponents && ticket.replacedComponents.length > 0)
      ? ticket.replacedComponents.join(', ')
      : (editReplacedComponents || '');

    const befImg = ticket.beforeImageUrl || (ticket.media?.find(m => m.stage === 'before')?.url) || editBeforeImage || '';
    const progImg = ticket.progressImageUrl || (ticket.media?.find(m => m.stage === 'in_progress')?.url) || editProgressImage || '';
    const aftImg = ticket.afterImageUrl || (ticket.media?.find(m => m.stage === 'result')?.url) || editAfterImage || '';
    const chosenThumb = aftImg || progImg || befImg || (ticket.media && ticket.media.length > 0 ? ticket.media[0].url : 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=800&auto=format&fit=crop');

    setPortTitle(cleanTitle);
    setPortCategory(mappedCategory);
    setPortDeviceModel(cleanDevice);
    setPortCustomerInitials(cleanInitials);
    setPortProblem(ticket.problemDescription || ticket.issueDescription || '');
    setPortSolution(ticket.diagnosis || ticket.diagnosedProblem || ticket.technicianNotes || 'Pemeriksaan menyeluruh, penggantian komponen rusak, dan running test stabil normal.');
    setPortComponents(compStr);
    setPortThumbnailUrl(chosenThumb);
    setPortBeforeImageUrl(befImg);
    setPortAfterImageUrl(aftImg);
    setPortTicketId(ticket.id);
    setPortTechnicianName(ticket.assignedTechnician || ticket.technicianName || '');
    setSelectedTicketIdForPortfolio(ticket.id);
    setSyncSuccessMessage(`✅ Data terhubung dari Tiket ${ticket.id} (${ticket.customerName}): Semua keluhan, diagnosa teknisi, dan foto tersinkron otomatis!`);
  };

  const convertTicketToPortfolio = (ticket: ServiceTicket) => {
    populatePortfolioFromTicket(ticket);
    setEditingPortfolioId(null);
    setEditingTicket(null);
    setActiveTab('portfolios');
    setIsAddingPortfolio(true);
  };

  const handleEditPortfolio = (id: string) => {
    const p = portfolios.find(x => x.id === id);
    if (!p) return;
    setPortTitle(p.title);
    setPortCategory(p.category);
    setPortDeviceModel(p.deviceModel);
    setPortCustomerInitials(p.customerInitials || '');
    setPortProblem(p.problem);
    setPortSolution(p.solution);
    setPortComponents(p.replacedComponents ? p.replacedComponents.join(', ') : '');
    setPortInstagramUrl(p.instagramUrl);
    setPortMediaType(p.mediaType);
    setPortMediaUrl(p.mediaUrl);
    setPortThumbnailUrl(p.thumbnailUrl || '');
    setPortBeforeImageUrl(p.beforeImageUrl || '');
    setPortAfterImageUrl(p.afterImageUrl || '');
    setPortTicketId(p.ticketId || '');
    setPortTechnicianName(p.technicianName || '');
    setSelectedTicketIdForPortfolio(p.ticketId || '');
    setEditingPortfolioId(p.id);
    setIsAddingPortfolio(true);
  };

  const handleSyncPortfolios = async () => {
    setIsSyncingPortfolios(true);
    setSyncFeedback(null);
    try {
      // 1. Fetch live portfolios from Cloud Firestore
      const cloudItems = await FirebaseService.fetchPortfolios();
      const localItems = StorageService.getPortfolios();

      let targetList: PortfolioItem[] = [];

      if (cloudItems && cloudItems.length > 0) {
        targetList = cloudItems;
        StorageService.savePortfolios(cloudItems);
      } else if (localItems && localItems.length > 0) {
        targetList = localItems;
        // Backup local items to Firestore
        for (const it of localItems) {
          await FirebaseService.createPortfolio(it);
        }
      }

      setPortfolios(targetList);
      setSyncFeedback({
        type: 'success',
        message: `✅ Berhasil menyinkronkan ${targetList.length} portofolio dengan Cloud Firestore & Galeri!`
      });

      // Notify parent to refresh data
      onRefreshData();
    } catch (err: any) {
      console.error('Portfolio sync failed:', err);
      const fallbackList = StorageService.getPortfolios();
      setPortfolios(fallbackList);
      setSyncFeedback({
        type: 'error',
        message: `⚠️ Sinkronisasi Cloud tertunda: ${err.message || 'Koneksi lambat'}. Menggunakan cache lokal (${fallbackList.length} item).`
      });
    } finally {
      setIsSyncingPortfolios(false);
      setTimeout(() => {
        setSyncFeedback(null);
      }, 5000);
    }
  };

  const handleSavePortfolio = () => {
    const componentsList = portComponents.split(',').map(s => s.trim()).filter(Boolean);
    const fallbackThumb = portThumbnailUrl || portAfterImageUrl || portBeforeImageUrl || 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=800&auto=format&fit=crop';
    
    const newPort = {
      title: portTitle,
      category: portCategory,
      deviceModel: portDeviceModel,
      customerInitials: portCustomerInitials,
      problem: portProblem,
      solution: portSolution,
      replacedComponents: componentsList,
      instagramUrl: portInstagramUrl,
      mediaType: portMediaType,
      mediaUrl: portMediaUrl || fallbackThumb,
      thumbnailUrl: fallbackThumb,
      beforeImageUrl: portBeforeImageUrl,
      afterImageUrl: portAfterImageUrl,
      ticketId: portTicketId,
      technicianName: portTechnicianName,
      tags: [portCategory.split(' ')[0].toLowerCase()]
    };

    let updatedList: PortfolioItem[] = [];
    if (editingPortfolioId) {
      StorageService.updatePortfolio(editingPortfolioId, newPort);
    } else {
      StorageService.addPortfolio(newPort as any);
    }
    updatedList = StorageService.getPortfolios();
    setPortfolios(updatedList);
    setIsAddingPortfolio(false);
    resetPortfolioForm();

    // Trigger refresh on parent
    onRefreshData();
  };

  const handleDeletePortfolio = (id: string) => {
    const target = portfolios.find(p => p.id === id);
    if (target) {
      setPortfolioToDelete(target);
    }
  };

  const handleConfirmDeletePortfolio = async () => {
    if (!portfolioToDelete) return;
    const target = portfolioToDelete;
    setIsDeletingPortfolio(true);

    try {
      // 1. Delete from Cloud Firestore directly & await
      try {
        await FirebaseService.deletePortfolio(target.id);
      } catch (fErr) {
        console.warn('Cloud Firestore delete error (might be offline or fallback):', fErr);
      }

      // 2. Delete from local storage
      StorageService.deletePortfolio(target.id);

      // 3. Update local dashboard state immediately
      const updatedList = StorageService.getPortfolios();
      setPortfolios(updatedList);

      // 4. Trigger parent hook update
      onRefreshData();

      setSyncFeedback({
        type: 'success',
        message: `✅ Portofolio "${target.title}" berhasil dihapus dari sistem dan galeri!`
      });
    } catch (err: any) {
      console.error('Delete portfolio error:', err);
      // Fallback local deletion
      StorageService.deletePortfolio(target.id);
      setPortfolios(StorageService.getPortfolios());
      onRefreshData();
      setSyncFeedback({
        type: 'error',
        message: `⚠️ Portofolio dihapus secara lokal: ${err.message || 'Koneksi lambat'}`
      });
    } finally {
      setIsDeletingPortfolio(false);
      setPortfolioToDelete(null);
      setTimeout(() => {
        setSyncFeedback(null);
      }, 5000);
    }
  };

  // Company Settings
  const [tempCompanyInfo, setTempCompanyInfo] = useState<CompanyInfo>(safeCompany);
  const [isSavedCompany, setIsSavedCompany] = useState(false);

  // Real-time Notification Logs & Test Status
  const [notificationLogs, setNotificationLogs] = useState<NotificationLog[]>([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [isTestingEmail, setIsTestingEmail] = useState(false);
  const [isTestingWa, setIsTestingWa] = useState(false);
  const [testResult, setTestResult] = useState<{ message: string; success: boolean } | null>(null);

  const fetchNotificationLogs = async () => {
    setIsLoadingLogs(true);
    try {
      const res = await fetch('/api/notifications/recent');
      if (res.ok) {
        const data = await res.json();
        if (data.logs) {
          setNotificationLogs(data.logs);
        }
      }
    } catch (e) {
      console.warn('Could not fetch notification logs:', e);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'settings') {
      fetchNotificationLogs();
    }
  }, [activeTab]);

  const handleTestNotification = async (channel: 'email' | 'whatsapp') => {
    if (channel === 'email') setIsTestingEmail(true);
    if (channel === 'whatsapp') setIsTestingWa(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/notifications/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channel,
          recipientEmail: tempCompanyInfo.technicianEmail || 'luthfi2264a@gmail.com',
          recipientPhone: tempCompanyInfo.whatsappNumber || '0858-0578-6626',
          webhookUrl: tempCompanyInfo.whatsappWebhookUrl
        })
      });
      const data = await res.json();
      if (res.ok) {
        setTestResult({ message: data.message || 'Tes notifikasi berhasil dikirim!', success: true });
        fetchNotificationLogs();
      } else {
        setTestResult({ message: data.error || data.message || 'Gagal mengirim tes notifikasi.', success: false });
      }
    } catch (err: any) {
      setTestResult({ message: err.message || 'Terjadi kesalahan koneksi server.', success: false });
    } finally {
      if (channel === 'email') setIsTestingEmail(false);
      if (channel === 'whatsapp') setIsTestingWa(false);
      setTimeout(() => setTestResult(null), 6000);
    }
  };

  useEffect(() => {
    if (companyInfo) {
      setTempCompanyInfo(prev => {
        if (JSON.stringify(prev) === JSON.stringify(companyInfo)) return prev;
        return companyInfo;
      });
    }
  }, [companyInfo]);

  // Financial Calculations
  const activeTickets = tickets.filter(t => !t.isDeleted);
  const totalRevenue = activeTickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.totalFee || 0), 0);

  const totalSparepartCost = activeTickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.sparepartCost || 0), 0);

  const netProfit = totalRevenue - totalSparepartCost;

  const activeServices = activeTickets.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const completedServices = activeTickets.filter(t => t.status === 'completed').length;
  const readyPickup = activeTickets.filter(t => t.status === 'ready_for_pickup').length;

  // Filtered Tickets
  const filteredTickets = tickets.filter(t => {
    const matchSearch = 
      t.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.customerPhone.includes(searchQuery) ||
      t.deviceBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.deviceModel.toLowerCase().includes(searchQuery.toLowerCase());

    const matchStatus = statusFilter === 'all' || t.status === statusFilter;
    const matchTech = technicianFilter === 'all' || t.assignedTechnician === technicianFilter;

    return matchSearch && matchStatus && matchTech;
  });


  const handleEmptyTrash = () => {
    if (window.confirm('PERINGATAN: Yakin ingin menghapus SEMUA tiket di sampah secara permanen? Data tidak dapat dikembalikan!')) {
      const trashTickets = tickets.filter(t => t.isDeleted);
      import('../services/storage').then(mod => {
        trashTickets.forEach(t => mod.StorageService.deleteTicket(t.id));
      });
    }
  };

  const handleSoftDeleteTicket = (ticket: ServiceTicket) => {
    if (window.confirm('Yakin ingin memindahkan tiket ini ke sampah? (Tiket dapat dipulihkan nanti)')) {
      import('../services/storage').then(mod => {
        mod.StorageService.updateTicket(ticket.id, { isDeleted: true, deletedAt: new Date().toISOString() });
      });
    }
  };

  const handleRestoreTicket = (ticket: ServiceTicket) => {
    import('../services/storage').then(mod => {
      mod.StorageService.updateTicket(ticket.id, { isDeleted: false, deletedAt: undefined });
    });
  };

  const handleHardDeleteTicket = (ticket: ServiceTicket) => {
    if (window.confirm('PERINGATAN: Yakin ingin menghapus tiket ini PERMANEN? Data tidak dapat dikembalikan!')) {
      import('../services/storage').then(mod => {
        mod.StorageService.deleteTicket(ticket.id);
      });
    }
  };

  const handleOpenEdit = (ticket: ServiceTicket) => {
    setEditingTicket(ticket);
    setEditStatus(ticket.status);
    setEditTechnician(ticket.assignedTechnician || '');
    setEditDiagnosis(ticket.diagnosis || ticket.diagnosedProblem || '');
    setEditSparepartCost(ticket.sparepartCost || ticket.partsFee || 0);
    setEditServiceFee(ticket.serviceFee || ticket.laborFee || 0);
    setEditWarranty(ticket.warranty || '30 Hari Garansi Resmi LUTECH');
    setEditPaymentStatus(ticket.paymentStatus);
    setNewProgressNote('');
    setNewProgressTech(ticket.assignedTechnician || 'Tim Teknisi LUTECH');

    // Load documentation photos & replaced components
    setEditBeforeImage(ticket.beforeImageUrl || (ticket.media?.find(m => m.stage === 'before')?.url) || '');
    setEditProgressImage(ticket.progressImageUrl || (ticket.media?.find(m => m.stage === 'in_progress')?.url) || '');
    setEditAfterImage(ticket.afterImageUrl || (ticket.media?.find(m => m.stage === 'result')?.url) || '');
    setEditReplacedComponents(ticket.replacedComponents ? ticket.replacedComponents.join(', ') : '');
  };

  const handleSaveTicket = () => {
    if (!editingTicket) return;

    const total = Number(editSparepartCost) + Number(editServiceFee);

    let updatedLogs = [...editingTicket.progressLog];
    if (newProgressNote.trim()) {
      updatedLogs.push({
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 16),
        status: editStatus,
        title: `Pembaruan: ${editStatus.replace('_', ' ').toUpperCase()}`,
        description: newProgressNote.trim(),
        technicianName: newProgressTech || 'Admin LUTECH'
      });
    }

    const replacedList = editReplacedComponents.split(',').map(s => s.trim()).filter(Boolean);

    const savedTicket = StorageService.updateTicket(editingTicket.id, {
      status: editStatus,
      assignedTechnician: editTechnician,
      diagnosis: editDiagnosis,
      sparepartCost: Number(editSparepartCost),
      serviceFee: Number(editServiceFee),
      totalFee: total,
      warranty: editWarranty,
      paymentStatus: editPaymentStatus,
      paidAmount: editPaymentStatus === 'paid' ? total : 0,
      beforeImageUrl: editBeforeImage,
      progressImageUrl: editProgressImage,
      afterImageUrl: editAfterImage,
      replacedComponents: replacedList,
      progressLog: updatedLogs,
      completedDate: editStatus === 'completed' ? new Date().toISOString().replace('T', ' ').slice(0, 10) : (editingTicket.completedDate || '')
    });

    if (savedTicket && editingTicket.status !== editStatus) {
      // Trigger notification if status changed
      fetch('/api/notify-ticket-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: editingTicket.id,
          customerName: editingTicket.customerName,
          customerPhone: editingTicket.customerPhone,
          deviceBrand: editingTicket.deviceBrand,
          oldStatus: editingTicket.status,
          newStatus: editStatus,
          progressNote: newProgressNote,
          webhookUrl: safeCompany.whatsappWebhookUrl,
          webhookToken: safeCompany.whatsappWebhookToken
        })
      }).catch(err => console.error("Failed to trigger update webhook:", err));
    }

    setEditingTicket(null);
    onRefreshData();
  };

  const handleAddTechnician = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTechName.trim()) return;

    StorageService.addTechnician({
      name: newTechName.trim(),
      role: newTechRole,
      phone: newTechPhone,
      specialization: [newTechSpecialization],
      activeTasksCount: 0,
      completedTasksCount: 0,
      rating: 5.0,
      avatarUrl: `https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200&auto=format&fit=crop`
    });

    setIsAddingTech(false);
    setNewTechName('');
    onRefreshData();
  };

  const [isSavingSettings, setIsSavingSettings] = useState(false);

  const handleSaveCompanySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    try {
      // 1. Persist to Cloud Firestore
      await FirebaseService.saveCompanyInfo(tempCompanyInfo);
      // 2. Persist to LocalStorage cache
      StorageService.saveCompanyInfo(tempCompanyInfo);
      setIsSavedCompany(true);
      setTimeout(() => setIsSavedCompany(false), 2500);
      onRefreshData();
    } catch (err) {
      console.error("Error saving company settings to Firestore:", err);
      // Fallback local persistence
      StorageService.saveCompanyInfo(tempCompanyInfo);
      setIsSavedCompany(true);
      setTimeout(() => setIsSavedCompany(false), 2500);
      onRefreshData();
    } finally {
      setIsSavingSettings(false);
    }
  };

  const sendWhatsAppUpdate = (ticket: ServiceTicket) => {
    const text = encodeURIComponent(
      `Halo Kak *${ticket.customerName}*,\n\nIni kabar perkembangan pengerjaan unit *${ticket.deviceBrand}* di *LUTECH Service & Solution Padang*.\n\nNomor Tiket: *${ticket.id}*\nStatus Terkini: *${ticket.status.toUpperCase()}*\nDiagnosa/Catatan: ${ticket.diagnosis || 'Sedang dalam penanganan teknisi'}\nTotal Biaya: Rp ${(ticket.totalFee || 0).toLocaleString('id-ID')}\nStatus Pembayaran: *${ticket.paymentStatus.toUpperCase()}*\n\nCek live tracking detail & foto pengerjaan di web kami: ${window.location.origin}\n\nTerima kasih atas kepercayaannya pada LUTECH!`
    );
    window.open(`https://wa.me/62${ticket.customerPhone.replace(/^0/, '')}?text=${text}`, '_blank');
  };

  const exportToCSV = () => {
    const headers = 'ID Tiket,Pelanggan,Telepon,Perangkat,Kategori,Status,Biaya Sparepart,Jasa Servis,Total Biaya,Status Bayar,Tanggal Masuk\n';
    const rows = tickets.map(t => 
      `"${t.id}","${t.customerName}","${t.customerPhone}","${t.deviceBrand}","${t.category}","${t.status}","${t.sparepartCost || 0}","${t.serviceFee || 0}","${t.totalFee || 0}","${t.paymentStatus}","${t.createdAt}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Laporan_Servis_LUTECH_Padang_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="h-[100dvh] w-full bg-neutral-100 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 flex flex-col md:flex-row overflow-hidden">

      {/* Mobile Top Navigation Header */}
      <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-800 sticky top-0 z-40">
        <div className="flex items-center gap-2.5">
          <LutechLogo variant="icon" size="sm" className="w-8 h-8 rounded-lg shrink-0" />
          <div>
            <h1 className="font-heading font-black text-xs text-neutral-900 dark:text-white leading-tight">LUTECH WORKSHOP</h1>
            <p className="text-[10px] text-amber-600 dark:text-amber-400 font-semibold">Management Lab</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Modular Sidebar Component with Standardized Navigation */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          setViewingDetailTicket(null);
          setEditingTicket(null);
        }}
        currentStaffUser={currentStaffUser}
        ticketsCount={tickets.length}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExitToWebsite={onExitToWebsite || (() => {})}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-[100dvh] bg-neutral-50 dark:bg-black overflow-y-auto">
        
        {/* Top Header Bar inside Dashboard */}
        <header className="sticky top-0 z-20 hidden md:flex items-center justify-between px-6 py-4 bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md border-b border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-3">
            {activeTab !== 'dashboard' && (
              <button
                type="button"
                onClick={() => {
                  setViewingDetailTicket(null);
                  setEditingTicket(null);
                  setActiveTab('dashboard');
                }}
                className="p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 transition-colors cursor-pointer"
                title="Kembali ke Dashboard Utama"
              >
                <ChevronLeft className="w-4 h-4 text-amber-500" />
              </button>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                {activeTab !== 'dashboard' && (
                  <button
                    type="button"
                    onClick={() => {
                      setViewingDetailTicket(null);
                      setEditingTicket(null);
                      setActiveTab('dashboard');
                    }}
                    className="text-xs text-neutral-400 hover:text-amber-500 font-medium transition-colors cursor-pointer"
                  >
                    Dashboard /
                  </button>
                )}
                <h1 className="font-heading font-black text-lg text-neutral-950 dark:text-white">
                  {activeTab === 'dashboard' && 'Dashboard Workshop & Analitik'}
                  {activeTab === 'tickets' && 'Daftar Tiket & Servis Perangkat'}
                  {activeTab === 'payments' && 'Riwayat Transaksi & Pendapatan'}
                  {activeTab === 'services' && 'Kelola Katalog Layanan & Biaya (CRUD)'}
                  {activeTab === 'faq' && 'Kelola Pertanyaan & Jawaban (FAQ)'}
                  {activeTab === 'portfolios' && 'Konten Reels & Portofolio Instagram'}
                  {activeTab === 'settings' && 'Pengaturan Bisnis, Bank, QRIS & Staf'}
                </h1>
              </div>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                LUTECH Padang Workshop Management System
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsWalkInModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>+ Intake Unit (Walk-In)</span>
            </button>

            <button
              onClick={() => setIsPrintModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-700 transition-colors cursor-pointer"
              title="Pratinjau & Cetak Laporan Resmi"
            >
              <Printer className="w-3.5 h-3.5 text-amber-500" />
              <span>Cetak Laporan</span>
            </button>

            <button
              onClick={exportToCSV}
              className="px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-700 transition-colors cursor-pointer"
              title="Ekspor CSV Excel"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-500" />
              <span>Ekspor CSV</span>
            </button>

            <div className="h-5 w-px bg-neutral-200 dark:bg-neutral-800 mx-0.5 hidden sm:block" />

            {/* Quick exit to public website */}
            <button
              type="button"
              onClick={onExitToWebsite}
              className="px-3 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 text-xs font-semibold flex items-center gap-1.5 border border-neutral-300 dark:border-neutral-700 transition-colors cursor-pointer"
              title="Lihat Website Publik"
            >
              <ExternalLink className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
              <span className="hidden xl:inline">Website Publik</span>
            </button>

            {/* Theme Toggle */}
            <ThemeToggle size="sm" />
          </div>
        </header>

        {/* Content Wrapper */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-6 flex-1">

          {/* Metric Cards (shown on dashboard and tickets tabs) */}
          {(activeTab === 'dashboard' || activeTab === 'tickets') && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              
              {/* Total Omset */}
              <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span className="text-xs font-medium">Total Omset Lunas</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                    <DollarSign className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-600 dark:text-amber-500 font-mono">
                  Rp {totalRevenue.toLocaleString('id-ID')}
                </p>
                <div className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Laba Bersih: <strong className="text-neutral-800 dark:text-neutral-200 font-mono">Rp {netProfit.toLocaleString('id-ID')}</strong></span>
                </div>
              </div>

              {/* Active Repairs */}
              <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span className="text-xs font-medium">Servis Dalam Pengerjaan</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                    <Clock className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-600 dark:text-amber-500 font-mono">
                  {activeServices} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  {readyPickup} unit siap diambil customer
                </p>
              </div>

              {/* Completed Services */}
              <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span className="text-xs font-medium">Unit Sukses Selesai</span>
                  <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-amber-500">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-600 dark:text-amber-500 font-mono">
                  {completedServices} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Tingkat kepuasan customer 99.4%
                </p>
              </div>

              {/* Active Technicians */}
              <div className="p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-sm space-y-2">
                <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                  <span className="text-xs font-medium">Teknisi Bertugas</span>
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                    <Users className="w-4 h-4" />
                  </div>
                </div>
                <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-600 dark:text-amber-500 font-mono">
                  {technicians.length} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Orang</span>
                </p>
                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Standar SOP pengerjaan video Instagram
                </p>
              </div>

            </div>
          )}

          {/* TAB 0: DASHBOARD EXECUTIVE OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              
              {/* Quick Actions Shortcuts Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
                <button
                  type="button"
                  onClick={() => setIsWalkInModalOpen(true)}
                  className="p-4 rounded-2xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-left transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-amber-500 text-neutral-950 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                    <Plus className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-neutral-900 dark:text-white block">+ Intake Unit</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Walk-In Pelanggan</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('tickets')}
                  className="p-4 rounded-2xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-left transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-amber-500 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-neutral-900 dark:text-white block">Kelola Tiket</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">{tickets.length} total tiket</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('services')}
                  className="p-4 rounded-2xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-left transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-amber-500 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                    <Wrench className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-neutral-900 dark:text-white block">Katalog Layanan</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">CRUD Biaya & Garansi</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('portfolios')}
                  className="p-4 rounded-2xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-left transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-pink-500 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                    <Instagram className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-neutral-900 dark:text-white block">Portofolio Reels</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Dokumentasi Servis</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('faq')}
                  className="p-4 rounded-2xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-left transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-amber-500 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                    <HelpCircle className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-neutral-900 dark:text-white block">Kelola FAQ</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Tanya Jawab Publik</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="p-4 rounded-2xl bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 border border-neutral-200 dark:border-neutral-800 text-left transition-all group cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center font-bold mb-2 group-hover:scale-105 transition-transform">
                    <Settings className="w-5 h-5" />
                  </div>
                  <span className="font-bold text-xs text-neutral-900 dark:text-white block">Pengaturan Toko</span>
                  <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Bank, QRIS, Staf</span>
                </button>
              </div>

              {/* Financial Summary & Categories & Pipeline Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Financial Summary */}
                <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
                  <h3 className="font-heading font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-amber-500" />
                    <span>Rincian Pembukuan Kas</span>
                  </h3>

                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                      <span className="text-neutral-500 dark:text-neutral-400">Total Pendapatan Kotor:</span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-500">Rp {totalRevenue.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                      <span className="text-neutral-500 dark:text-neutral-400">Belanja Sparepart/Modal:</span>
                      <span className="font-mono font-bold text-neutral-500 dark:text-neutral-400">- Rp {totalSparepartCost.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="flex justify-between p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                      <span className="font-semibold text-neutral-900 dark:text-white">Laba Bersih Workshop:</span>
                      <span className="font-mono font-extrabold text-base text-amber-600 dark:text-amber-400">Rp {netProfit.toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400 space-y-1">
                    <span className="font-bold text-amber-600 dark:text-amber-500">Catatan Keuangan:</span>
                    <p>Kalkulasi otomatis dari tiket servis lunas (QRIS / Tunai / Transfer).</p>
                  </div>
                </div>

                {/* Service Volume & Pipeline Breakdown */}
                <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 lg:col-span-2 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-bold text-base text-neutral-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-amber-500" />
                      <span>Distribusi Kategori Servis</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Lihat Semua Tiket ({tickets.length})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Laptop', count: activeTickets.filter(t => t.category === 'laptop').length, color: 'text-amber-600 dark:text-amber-500' },
                      { label: 'PC Desktop', count: activeTickets.filter(t => t.category === 'pc_desktop').length, color: 'text-amber-600 dark:text-amber-500' },
                      { label: 'Rakit PC Gaming', count: activeTickets.filter(t => t.category === 'pc_assembly').length, color: 'text-neutral-800 dark:text-neutral-200' },
                      { label: 'Konsultasi IT', count: activeTickets.filter(t => t.category === 'consultation').length, color: 'text-amber-500' },
                    ].map((item, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-center space-y-1">
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">{item.label}</span>
                        <p className={`font-heading font-extrabold text-2xl ${item.color} font-mono`}>
                          {item.count}
                        </p>
                        <span className="text-[10px] text-neutral-500">Perangkat</span>
                      </div>
                    ))}
                  </div>

                  {/* Status Pipeline Tracker */}
                  <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white">Pipeline Status Pengerjaan</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex justify-between">
                        <span className="text-amber-600 dark:text-amber-400 font-medium">Pending:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{activeTickets.filter(t => t.status === 'pending').length}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex justify-between">
                        <span className="text-amber-500 font-medium">Pengerjaan:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{activeTickets.filter(t => t.status === 'repairing').length}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex justify-between">
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Siap Ambil:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{readyPickup}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex justify-between">
                        <span className="text-neutral-500 dark:text-neutral-400 font-medium">Selesai:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{completedServices}</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* Recent Active Tickets Preview */}
              <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-bold text-base text-neutral-900 dark:text-white">
                      Antrian Servis Aktif Terbaru
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Pantau perkembangan unit yang sedang ditangani teknisi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tickets')}
                    className="px-3.5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>Buka Semua Tiket</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="divide-y divide-neutral-200 dark:divide-neutral-800/80">
                  {tickets.slice(0, 5).map((t) => (
                    <div key={t.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400">{t.id}</span>
                          <span className="text-xs font-bold text-neutral-900 dark:text-white">{t.customerName}</span>
                          <span className="text-[11px] text-neutral-500 dark:text-neutral-400">({t.deviceBrand} {t.deviceModel})</span>
                        </div>
                        <p className="text-xs text-neutral-600 dark:text-neutral-400 line-clamp-1">{t.issueDescription}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] px-2.5 py-1 rounded-full font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-300 dark:border-neutral-700 capitalize">
                          {t.status.replace(/_/g, ' ')}
                        </span>
                        <button
                          type="button"
                          onClick={() => setViewingDetailTicket(t)}
                          className="px-2.5 py-1.5 rounded-lg bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold cursor-pointer"
                        >
                          Detail
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(t)}
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-semibold cursor-pointer"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Tab 1: Tickets Table & Management */}
          {activeTab === 'tickets' && (
        <div className="space-y-6">
          
          {/* Controls & Walk-In Intake Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1">
              {/* Search Input */}
              <div className="sm:col-span-6 relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari ID tiket, customer, WhatsApp, unit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Status Filter */}
              <div className="sm:col-span-3">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="all">Semua Status</option>
                  <option value="pending">Pending (Menunggu)</option>
                  <option value="diagnosing">Diagnosa</option>
                  <option value="waiting_approval">Menunggu Persetujuan</option>
                  <option value="repairing">Sedang Dikerjakan</option>
                  <option value="testing">Running Test</option>
                  <option value="ready_for_pickup">Siap Diambil</option>
                  <option value="completed">Selesai</option>
                  <option value="cancelled">Dibatalkan</option>
                </select>
              </div>

              {/* Technician Filter */}
              <div className="sm:col-span-3">
                <select
                  value={technicianFilter}
                  onChange={(e) => setTechnicianFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="all">Semua Teknisi</option>
                  {technicians.map((t) => (
                    <option key={t.id} value={t.name}>{t.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Walk-In Quick Intake Button for Technicians/Staff */}
            <button
              onClick={() => setIsWalkInModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20 transition-all shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Input Servis Walk-In (Pelanggan Datang)</span>
            </button>

          </div>

          {/* Tickets Table (Swipeable on Mobile) */}
          <div className="rounded-2xl bg-neutral-900 border border-neutral-800 shadow-xl overflow-hidden">
            <div className="overflow-x-auto no-scrollbar touch-pan-x min-w-full">
              <table className="w-full min-w-[840px] text-left text-xs">
                <thead className="bg-neutral-950/80 border-b border-neutral-800 text-neutral-400 uppercase font-semibold">
                  <tr>
                    <th className="py-3.5 px-4">ID & Tanggal</th>
                    <th className="py-3.5 px-4">Customer</th>
                    <th className="py-3.5 px-4">Perangkat & Keluhan</th>
                    <th className="py-3.5 px-4">Teknisi</th>
                    <th className="py-3.5 px-4">Status Pengerjaan</th>
                    <th className="py-3.5 px-4">Tagihan & Bayar</th>
                    <th className="py-3.5 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800/60">
                  {filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-neutral-500">
                        Tidak ada data servis yang sesuai dengan filter pencarian.
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((ticket) => {
                      const statusColor = {
                        pending: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                        diagnosing: 'bg-neutral-800 text-amber-500 border-neutral-700',
                        waiting_approval: 'bg-neutral-800 text-neutral-300 border-neutral-700',
                        repairing: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
                        testing: 'bg-neutral-800 text-neutral-300 border-neutral-700',
                        ready_for_pickup: 'bg-neutral-800 text-neutral-300 border-neutral-700',
                        completed: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
                        cancelled: 'bg-neutral-800 text-neutral-400 border-neutral-700',
                      }[ticket.status];

                      return (
                        <tr key={ticket.id} className="hover:bg-neutral-800/40 transition-colors">
                          
                          {/* ID & Date */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-amber-500">{ticket.id}</div>
                            <span className="text-[10px] text-neutral-500">{ticket.createdAt}</span>
                          </td>

                          {/* Customer */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-white">{ticket.customerName}</div>
                            <div className="flex items-center gap-1 text-[11px] text-neutral-400">
                              <Phone className="w-3 h-3 text-amber-500" />
                              <span>{ticket.customerPhone}</span>
                            </div>
                          </td>

                          {/* Device & Issue */}
                          <td className="py-3.5 px-4 max-w-xs">
                            <div className="font-semibold text-neutral-200 truncate">
                              {ticket.deviceBrand} {ticket.deviceModel}
                            </div>
                            <p className="text-[11px] text-neutral-400 truncate">{ticket.issueDescription}</p>
                          </td>

                          {/* Technician */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-300">
                              <UserCheck className="w-3 h-3 text-amber-500" />
                              {ticket.assignedTechnician || 'Belum di-assign'}
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${statusColor}`}>
                              {ticket.status.replace(/_/g, ' ')}
                            </span>
                          </td>

                          {/* Fee & Payment */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-neutral-200">
                              Rp {(ticket.totalFee || 0).toLocaleString('id-ID')}
                            </div>
                            <span className={`inline-block text-[10px] font-bold ${
                              ticket.paymentStatus === 'paid' ? 'text-amber-500' : 'text-amber-400'
                            }`}>
                              {ticket.paymentStatus === 'paid' ? '● LUNAS' : '○ BELUM BAYAR'}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              
                              {/* Quick Edit */}
                              <button
                                onClick={() => handleOpenEdit(ticket)}
                                title="Update Status & Biaya"
                                className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>

                              {/* Convert to Portfolio */}
                              <button
                                onClick={() => convertTicketToPortfolio(ticket)}
                                title="Jadikan Konten Portofolio / Showcase Instagram"
                                className="p-1.5 rounded-lg bg-pink-500/10 text-pink-400 hover:bg-pink-500/20 border border-pink-500/30 transition-colors"
                              >
                                <Instagram className="w-3.5 h-3.5" />
                              </button>

                              {/* WhatsApp Notify */}
                              <button
                                onClick={() => sendWhatsAppUpdate(ticket)}
                                title="Kirim Update WA ke Customer"
                                className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>

                              {/* Cetak Nota */}
                              <button
                                onClick={() => window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank')}
                                title="Cetak Nota Servis Resmi"
                                className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/30 transition-colors cursor-pointer"
                              >
                                <Printer className="w-3.5 h-3.5" />
                              </button>

                              {/* View Detail in Dashboard */}
                              <button
                                onClick={() => setViewingDetailTicket(ticket)}
                                title="Buka Detail Lengkap Tiket di Dashboard"
                                className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

                              {/* Soft Delete / Restore / Hard Delete */}
                              {ticket.isDeleted ? (
                                <>
                                  <button
                                    onClick={() => handleRestoreTicket(ticket)}
                                    title="Pulihkan Tiket"
                                    className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
                                  >
                                    <RefreshCcw className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => handleHardDeleteTicket(ticket)}
                                    title="Hapus Permanen"
                                    className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30 transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <button
                                  onClick={() => handleSoftDeleteTicket(ticket)}
                                  title="Pindah ke Sampah"
                                  className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>

                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Tab: Services Catalog Management (CRUD) */}
      {activeTab === 'services' && (
        <ServicesManagementTab onRefreshData={onRefreshData} />
      )}

      {/* Tab: FAQ Management (CRUD) */}
      {(activeTab === 'faq' || (activeTab as any) === 'faqs') && (
        <FaqManagementTab onRefreshData={onRefreshData} />
      )}

      {/* Tab: Staff & Technicians Management (CRUD & Roles) */}
      {(activeTab as string === 'staff' || activeTab as string === 'technicians') && (
        <StaffManagementTab currentStaffUser={currentStaffUser} onRefreshData={onRefreshData} />
      )}

      {/* Tab 3: Portfolio & Instagram Reels */}
      {(activeTab === 'portfolios' || (activeTab as any) === 'portfolio') && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-neutral-900 border border-neutral-800">
            <div>
              <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <Instagram className="w-5 h-5 text-pink-500" />
                <span>Manajemen Portofolio & Reels Servis</span>
              </h3>
              <p className="text-xs text-neutral-400">
                Kelola hasil dokumentasi video/foto pengerjaan servis untuk ditampilkan di halaman depan dan galeri.
              </p>
            </div>
            
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleSyncPortfolios}
                disabled={isSyncingPortfolios}
                className="px-3.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 hover:border-amber-500/50 font-bold text-xs flex items-center gap-2 shadow transition-all shrink-0 disabled:opacity-50"
                title="Tarik data portofolio dari Cloud Firestore & perbarui galeri"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isSyncingPortfolios ? 'animate-spin' : ''}`} />
                <span>{isSyncingPortfolios ? 'Menyinkronkan Cloud...' : 'Sync Portfolio Data'}</span>
              </button>

              <button
                onClick={() => {
                  resetPortfolioForm();
                  setIsAddingPortfolio(true);
                }}
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs flex items-center gap-2 shadow-lg transition-all shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Konten Portofolio</span>
              </button>
            </div>
          </div>

          {/* Sync Feedback Toast / Alert */}
          {syncFeedback && (
            <div className={`p-4 rounded-xl text-xs font-medium flex items-center gap-2.5 border transition-all ${
              syncFeedback.type === 'success' 
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : syncFeedback.type === 'error'
                ? 'bg-rose-950/40 border-rose-500/40 text-rose-300'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
            }`}>
              {syncFeedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              )}
              <span>{syncFeedback.message}</span>
            </div>
          )}

          {/* Portfolio Items List */}
          {portfolios.length === 0 ? (
            <div className="p-12 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                <Instagram className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-white text-base">Belum Ada Konten Portofolio</h4>
                <p className="text-xs text-neutral-400 max-w-md mx-auto">
                  Portofolio di browser Anda saat ini kosong. Anda dapat menyinkronkan data dari Cloud Firestore atau menginput portofolio baru.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleSyncPortfolios}
                  disabled={isSyncingPortfolios}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 border border-neutral-700 font-bold text-xs inline-flex items-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isSyncingPortfolios ? 'animate-spin' : ''}`} />
                  <span>{isSyncingPortfolios ? 'Menyinkronkan...' : 'Sync Data dari Firestore'}</span>
                </button>
                <button
                  onClick={() => {
                    resetPortfolioForm();
                    setIsAddingPortfolio(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  <span>Input Portofolio Baru</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {portfolios.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl bg-neutral-900 border border-neutral-800 overflow-hidden shadow-lg space-y-3 p-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="relative aspect-[4/3] rounded-xl bg-black overflow-hidden border border-neutral-800">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-neutral-600 bg-neutral-950">
                          <Image className="w-8 h-8" />
                        </div>
                      )}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/80 text-amber-400 border border-neutral-700">
                        {item.category}
                      </span>
                    </div>

                    <div>
                      <span className="text-[11px] text-amber-500 font-semibold">{item.deviceModel}</span>
                      <h4 className="font-heading font-bold text-white text-sm line-clamp-1">{item.title}</h4>
                      <p className="text-xs text-neutral-400 line-clamp-2 mt-1">{item.problem}</p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-[11px] space-y-1 text-neutral-300">
                      <p><strong className="text-amber-500">Solusi:</strong> {item.solution}</p>
                      {item.customerInitials && (
                        <p className="text-neutral-500">Customer: {item.customerInitials}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-neutral-800">
                    <a
                      href={item.instagramUrl || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] text-pink-400 hover:underline flex items-center gap-1"
                    >
                      <Instagram className="w-3.5 h-3.5" />
                      <span>Lihat Instagram</span>
                    </a>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditPortfolio(item.id)}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white"
                        title="Edit Portofolio"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeletePortfolio(item.id)}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-500/20 text-neutral-400 hover:text-red-400"
                        title="Hapus Portofolio"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add / Edit Portfolio Modal */}
          {isAddingPortfolio && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 touch-pan-y">
              <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] flex flex-col">
                <div className="flex items-center justify-between border-b border-neutral-800 p-5 bg-neutral-950/60 shrink-0">
                  <div>
                    <h4 className="font-heading font-bold text-white text-base flex items-center gap-2">
                      <Instagram className="w-4 h-4 text-pink-500" />
                      <span>{editingPortfolioId ? 'Edit Konten Portofolio' : 'Tambah Portofolio / Dokumentasi Servis'}</span>
                    </h4>
                    <p className="text-[11px] text-neutral-400 mt-0.5">
                      Sinkronkan data pengerjaan tiket servis ke etalase Instagram tanpa perlu mengisi ulang.
                    </p>
                  </div>
                  <button onClick={() => { setIsAddingPortfolio(false); resetPortfolioForm(); }} className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-neutral-800">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4 text-xs p-5 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
                  
                  {/* Quick Sync From Ticket Selector */}
                  <div className="p-3.5 rounded-xl bg-neutral-950 border border-amber-500/30 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-amber-500 font-bold flex items-center gap-1.5 text-xs">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>⚡ Ambil Cepat dari Tiket Servis:</span>
                      </label>
                      <span className="text-[10px] text-neutral-400">Otomatis isi keluhan, solusi & foto</span>
                    </div>

                    <select
                      value={selectedTicketIdForPortfolio}
                      onChange={(e) => {
                        const tId = e.target.value;
                        setSelectedTicketIdForPortfolio(tId);
                        if (tId) {
                          const matched = tickets.find(t => t.id === tId);
                          if (matched) {
                            populatePortfolioFromTicket(matched);
                          }
                        }
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-white focus:outline-none focus:border-amber-500 font-medium text-xs"
                    >
                      <option value="">— Pilih Tiket Servis (Auto-Populate Data) —</option>
                      {tickets.map(t => (
                        <option key={t.id} value={t.id}>
                          [{t.id}] {t.customerName} - {t.deviceBrand} {t.deviceModel || ''} ({t.status.toUpperCase()})
                        </option>
                      ))}
                    </select>

                    {syncSuccessMessage && (
                      <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] flex items-center gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{syncSuccessMessage}</span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Judul Konten Portofolio *</label>
                      <input
                        type="text"
                        placeholder="Contoh: Asus ROG Zephyrus G14 - Perbaikan Motherboard Kena Air"
                        value={portTitle}
                        onChange={(e) => setPortTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Kategori Servis *</label>
                      <select
                        value={portCategory}
                        onChange={(e) => setPortCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="Service Motherboard">Service Motherboard</option>
                        <option value="Perbaikan VGA / GPU">Perbaikan VGA / GPU</option>
                        <option value="Ganti Layar LCD / OLED">Ganti Layar LCD / OLED</option>
                        <option value="Cleaning & Thermal Pasta">Cleaning & Thermal Pasta</option>
                        <option value="Rakit PC Gaming & Rig">Rakit PC Gaming & Rig</option>
                        <option value="Instalasi & Recovery Data">Instalasi & Recovery Data</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Model Perangkat *</label>
                      <input
                        type="text"
                        placeholder="Contoh: Asus ROG Strix G15"
                        value={portDeviceModel}
                        onChange={(e) => setPortDeviceModel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Inisial / Nama Pelanggan</label>
                      <input
                        type="text"
                        placeholder="Contoh: Kak Dedi P. (Khatib Sulaiman)"
                        value={portCustomerInitials}
                        onChange={(e) => setPortCustomerInitials(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Deskripsi Kerusakan / Problem Unit</label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: Unit short circuit di jalur power vCore 19V akibat tumpahan cairan..."
                      value={portProblem}
                      onChange={(e) => setPortProblem(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Solusi & Tindakan Teknisi</label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: Re-soldering IC PWM Controller + ganti dual MOSFET + stress test Furmark 2 jam stabil..."
                      value={portSolution}
                      onChange={(e) => setPortSolution(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Komponen/Sparepart yang Diganti (Pisahkan koma)</label>
                    <input
                      type="text"
                      placeholder="Contoh: IC PWM Controller, MOSFET Nikos, Thermal Pad Gelid"
                      value={portComponents}
                      onChange={(e) => setPortComponents(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Photos Section: Before, After & Thumbnail */}
                  <div className="space-y-2 pt-2 border-t border-neutral-800">
                    <span className="font-bold text-neutral-300 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                      <span>Foto Dokumentasi Pengerjaan:</span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Before Photo */}
                      <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                        <span className="text-[10px] font-bold text-amber-500 uppercase block">1. Foto Kondisi Awal</span>
                        {portBeforeImageUrl ? (
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group">
                            <img src={portBeforeImageUrl} alt="Kondisi Awal" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setPortBeforeImageUrl('')}
                              className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-900/50 cursor-pointer text-center transition-colors">
                            <Camera className="w-4 h-4 text-neutral-400 mb-1" />
                            <span className="text-[10px] text-neutral-400 font-medium">Upload Foto Awal</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) compressImageFile(file, (base64) => setPortBeforeImageUrl(base64));
                              }}
                            />
                          </label>
                        )}
                        <input
                          type="text"
                          placeholder="Atau paste URL foto..."
                          value={portBeforeImageUrl}
                          onChange={(e) => setPortBeforeImageUrl(e.target.value)}
                          className="w-full px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300"
                        />
                      </div>

                      {/* After Photo */}
                      <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase block">2. Foto Hasil Akhir</span>
                        {portAfterImageUrl ? (
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group">
                            <img src={portAfterImageUrl} alt="Hasil Akhir" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setPortAfterImageUrl('')}
                              className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-900/50 cursor-pointer text-center transition-colors">
                            <Camera className="w-4 h-4 text-neutral-400 mb-1" />
                            <span className="text-[10px] text-neutral-400 font-medium">Upload Foto Akhir</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  compressImageFile(file, (base64) => {
                                    setPortAfterImageUrl(base64);
                                    if (!portThumbnailUrl) setPortThumbnailUrl(base64);
                                  });
                                }
                              }}
                            />
                          </label>
                        )}
                        <input
                          type="text"
                          placeholder="Atau paste URL foto..."
                          value={portAfterImageUrl}
                          onChange={(e) => {
                            setPortAfterImageUrl(e.target.value);
                            if (!portThumbnailUrl) setPortThumbnailUrl(e.target.value);
                          }}
                          className="w-full px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300"
                        />
                      </div>

                      {/* Main Cover / Thumbnail */}
                      <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                        <span className="text-[10px] font-bold text-pink-400 uppercase block">3. Thumbnail Utama</span>
                        {portThumbnailUrl ? (
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group">
                            <img src={portThumbnailUrl} alt="Thumbnail Utama" className="w-full h-full object-cover" />
                            <button
                              type="button"
                              onClick={() => setPortThumbnailUrl('')}
                              className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <label className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-900/50 cursor-pointer text-center transition-colors">
                            <Upload className="w-4 h-4 text-neutral-400 mb-1" />
                            <span className="text-[10px] text-neutral-400 font-medium">Upload Thumbnail</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) compressImageFile(file, (base64) => setPortThumbnailUrl(base64));
                              }}
                            />
                          </label>
                        )}
                        <input
                          type="text"
                          placeholder="URL Foto Thumbnail..."
                          value={portThumbnailUrl}
                          onChange={(e) => setPortThumbnailUrl(e.target.value)}
                          className="w-full px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Instagram Reels Link */}
                  <div className="p-3.5 rounded-xl bg-neutral-950 border border-pink-500/30 space-y-1.5">
                    <label className="block text-pink-400 font-bold flex items-center gap-1.5 text-xs">
                      <Instagram className="w-4 h-4" />
                      <span>Link Instagram Reels / Video Post (Wajib jika ingin terhubung ke IG):</span>
                    </label>
                    <input
                      type="url"
                      placeholder="https://www.instagram.com/reel/..."
                      value={portInstagramUrl}
                      onChange={(e) => setPortInstagramUrl(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-700 text-white focus:outline-none focus:border-pink-500 font-mono text-xs"
                    />
                    <p className="text-[10px] text-neutral-400">
                      Pengunjung dapat langsung memutar video atau membuka Reels ini dari portofolio website.
                    </p>
                  </div>

                  <div className="pt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setIsAddingPortfolio(false); resetPortfolioForm(); }}
                      className="w-1/2 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePortfolio}
                      disabled={!portTitle.trim() || !portDeviceModel.trim()}
                      className="w-1/2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-neutral-950 font-bold shadow-md shadow-amber-900/20"
                    >
                      {editingPortfolioId ? 'Simpan Perubahan' : 'Simpan ke Portofolio'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Delete Portfolio Confirmation Modal */}
          {portfolioToDelete && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0 mt-0.5">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-heading font-bold text-white text-base">Hapus Portofolio Ini?</h4>
                    <p className="text-xs text-neutral-400 mt-0.5">
                      Konten akan dihapus permanen dari Cloud Firestore dan Galeri showcase.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1 text-xs">
                  <p className="font-semibold text-white line-clamp-1">{portfolioToDelete.title}</p>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-neutral-400">
                    <span className="text-amber-400 font-medium">{portfolioToDelete.category}</span>
                    {portfolioToDelete.deviceModel && (
                      <>
                        <span>•</span>
                        <span>{portfolioToDelete.deviceModel}</span>
                      </>
                    )}
                  </div>
                  {portfolioToDelete.customerInitials && (
                    <p className="text-[11px] text-neutral-500">Customer: {portfolioToDelete.customerInitials}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-neutral-800">
                  <button
                    type="button"
                    disabled={isDeletingPortfolio}
                    onClick={() => setPortfolioToDelete(null)}
                    className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-semibold text-neutral-300 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={isDeletingPortfolio}
                    onClick={handleConfirmDeletePortfolio}
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white transition-colors flex items-center gap-2 shadow-lg shadow-red-600/20 disabled:opacity-50"
                  >
                    {isDeletingPortfolio ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Menghapus...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus Portofolio</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Tab 4: Settings & QRIS & Staff */}
      {activeTab === 'settings' && (
        <div className="space-y-6">
          {/* Sub Tab Switcher */}
          <div className="flex items-center gap-2 p-1.5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl w-fit shadow-xs">
            <button
              type="button"
              onClick={() => setSettingsSubTab('profile')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                settingsSubTab === 'profile'
                  ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              Profil Toko, Rekening & QRIS
            </button>
            <button
              type="button"
              onClick={() => setSettingsSubTab('staff')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                settingsSubTab === 'staff'
                  ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20'
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Manajemen Staf & Akses</span>
            </button>
          </div>

          {settingsSubTab === 'staff' ? (
            <StaffManagementTab currentStaffUser={currentStaffUser} onRefreshData={onRefreshData} />
          ) : (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-xl space-y-6">
                <div className="space-y-1 border-b border-neutral-800 pb-4">
                  <h3 className="font-heading font-bold text-xl text-white">Profil Toko, Rekening & QRIS</h3>
                  <p className="text-xs text-neutral-400">Pengaturan ini akan ditampilkan di nota pembayaran dan WhatsApp invoice pelanggan.</p>
                </div>

            <form onSubmit={handleSaveCompanySettings} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Nama Brand / Perusahaan</label>
                <input
                  type="text"
                  value={tempCompanyInfo.name}
                  onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Alamat Workshop / Toko</label>
                <input
                  type="text"
                  value={tempCompanyInfo.address}
                  onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">No WhatsApp CS</label>
                  <input
                    type="text"
                    value={tempCompanyInfo.whatsappNumber}
                    onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, whatsappNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Username Instagram</label>
                  <input
                    type="text"
                    value={tempCompanyInfo.instagramHandle}
                    onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, instagramHandle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Custom Highlight Metrics for Landing Page */}
              <div className="pt-2 border-t border-neutral-800 space-y-3">
                <span className="font-bold text-amber-500">Highlight & Statistik Beranda (Home Page Stats):</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-neutral-400">Unit Tertangani</label>
                    <input
                      type="text"
                      placeholder="1.500+ Unit"
                      value={tempCompanyInfo.handledUnitsText || ''}
                      onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, handledUnitsText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-neutral-400">Maksimal Garansi</label>
                    <input
                      type="text"
                      placeholder="Hingga 90 Hari"
                      value={tempCompanyInfo.maxWarrantyText || ''}
                      onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, maxWarrantyText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-neutral-400">Transparansi Video</label>
                    <input
                      type="text"
                      placeholder="100% Terbuka"
                      value={tempCompanyInfo.transparencyText || ''}
                      onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, transparencyText: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs focus:outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-neutral-800 space-y-3">
                <span className="font-bold text-amber-500">Informasi Bank Transfer:</span>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-neutral-400">Bank</label>
                    <input
                      type="text"
                      value={tempCompanyInfo.bankAccount.bankName}
                      onChange={(e) => setTempCompanyInfo({
                        ...tempCompanyInfo,
                        bankAccount: { ...tempCompanyInfo.bankAccount, bankName: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1 col-span-2">
                    <label className="block text-neutral-400">Nomor Rekening</label>
                    <input
                      type="text"
                      value={tempCompanyInfo.bankAccount.accountNumber}
                      onChange={(e) => setTempCompanyInfo({
                        ...tempCompanyInfo,
                        bankAccount: { ...tempCompanyInfo.bankAccount, accountNumber: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Atas Nama Rekening</label>
                  <input
                    type="text"
                    value={tempCompanyInfo.bankAccount.accountHolder}
                    onChange={(e) => setTempCompanyInfo({
                      ...tempCompanyInfo,
                      bankAccount: { ...tempCompanyInfo.bankAccount, accountHolder: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white text-xs"
                  />
                </div>
              </div>

              {/* QRIS Upload Component with Firestore Synchronization */}
              <QrisUploadField
                value={tempCompanyInfo.qrisImageUrl || ''}
                onChange={(newUrl) => {
                  setTempCompanyInfo(prev => ({ ...prev, qrisImageUrl: newUrl }));
                }}
                onSaveDirect={async (newUrl) => {
                  setTempCompanyInfo(prev => ({ ...prev, qrisImageUrl: newUrl }));
                  await FirebaseService.updateCompanyInfo({ qrisImageUrl: newUrl });
                  const current = StorageService.getCompanyInfo();
                  StorageService.saveCompanyInfo({ ...current, qrisImageUrl: newUrl });
                  onRefreshData();
                }}
              />

              <button
                type="submit"
                disabled={isSavingSettings}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.99] disabled:opacity-50"
              >
                {isSavingSettings ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Menyimpan ke Cloud Firestore...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>{isSavedCompany ? 'Tersimpan dengan Sukses di Cloud!' : 'Simpan Semua Pengaturan Bisnis'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
        )}
      </div>
      )}

      {/* Walk-In POS Modal (Intake Servis Pelanggan Datang) */}
      <WalkInTicketModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
        technicians={technicians}
        companyInfo={safeCompany}
        onSuccess={(_newTicket) => {
          onRefreshData();
        }}
      />

      {/* Quick Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 touch-pan-y">
          <div className="relative w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-neutral-800 bg-neutral-950 shrink-0">
              <div>
                <h3 className="font-heading font-bold text-white text-sm sm:text-base">
                  Update Pengerjaan Tiket: {editingTicket.id}
                </h3>
                <p className="text-[10px] sm:text-[11px] text-neutral-400">
                  {editingTicket.customerName} • {editingTicket.deviceBrand} {editingTicket.deviceModel}
                </p>
              </div>
              <button
                onClick={() => setEditingTicket(null)}
                className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto overscroll-contain flex-1 touch-pan-y text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status Selection */}
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Status Pengerjaan</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="pending">Pending (Menunggu Antrian)</option>
                    <option value="diagnosing">Diagnosa / Pengecekan Awal</option>
                    <option value="waiting_approval">Menunggu Persetujuan Biaya</option>
                    <option value="repairing">Sedang Dikerjakan (Eksekusi)</option>
                    <option value="testing">Running Test / Quality Control</option>
                    <option value="ready_for_pickup">Siap Diambil / Diantar</option>
                    <option value="completed">Selesai & Lunas</option>
                    <option value="cancelled">Dibatalkan</option>
                  </select>
                </div>

                {/* Assigned Technician */}
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Teknisi Penanggung Jawab</label>
                  <select
                    value={editTechnician}
                    onChange={(e) => setEditTechnician(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="">Pilih Teknisi</option>
                    {technicians.map((t) => (
                      <option key={t.id} value={t.name}>{t.name} ({t.role})</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Diagnosis Field */}
              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Hasil Diagnosa & Analisa Teknisi</label>
                <textarea
                  rows={2}
                  value={editDiagnosis}
                  onChange={(e) => setEditDiagnosis(e.target.value)}
                  placeholder="Contoh: Terjadi short pada jalur power 3V/5V motherboard karena korosi..."
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Replaced Components Field */}
              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Komponen / Sparepart yang Diganti (Pisahkan dengan koma)</label>
                <input
                  type="text"
                  value={editReplacedComponents}
                  onChange={(e) => setEditReplacedComponents(e.target.value)}
                  placeholder="Contoh: IC PWM Controller, 2x MOSFET Nikos, Thermal Paste Arctic MX-4"
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Photos & Documentation Section (Before, Progress, After) */}
              <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-neutral-200 flex items-center gap-1.5 text-xs">
                    <Camera className="w-3.5 h-3.5 text-amber-500" />
                    <span>Dokumentasi Foto Pengerjaan Teknisi (Awal, Progres, Hasil):</span>
                  </span>
                  {isProcessingPhoto && (
                    <span className="text-[10px] text-amber-400 animate-pulse flex items-center gap-1">
                      <RefreshCw className="w-3 h-3 animate-spin" />
                      <span>Mengompres foto...</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Before Image */}
                  <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
                    <span className="text-[10px] font-bold text-amber-500 uppercase block">1. Kondisi Awal Masuk</span>
                    {editBeforeImage ? (
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-700 group">
                        <img src={editBeforeImage} alt="Kondisi Awal" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setEditBeforeImage('')}
                          className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-950 cursor-pointer text-center transition-colors">
                        <Camera className="w-4 h-4 text-neutral-400 mb-1" />
                        <span className="text-[10px] text-neutral-400 font-medium">Upload Foto Awal</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) compressImageFile(file, (base64) => setEditBeforeImage(base64));
                          }}
                        />
                      </label>
                    )}
                    <input
                      type="text"
                      placeholder="URL foto awal..."
                      value={editBeforeImage}
                      onChange={(e) => setEditBeforeImage(e.target.value)}
                      className="w-full px-2 py-1 rounded bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-300"
                    />
                  </div>

                  {/* Progress Image */}
                  <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
                    <span className="text-[10px] font-bold text-amber-400 uppercase block">2. Progres & Komponen</span>
                    {editProgressImage ? (
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-700 group">
                        <img src={editProgressImage} alt="Progres Pengerjaan" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setEditProgressImage('')}
                          className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-950 cursor-pointer text-center transition-colors">
                        <Camera className="w-4 h-4 text-neutral-400 mb-1" />
                        <span className="text-[10px] text-neutral-400 font-medium">Upload Foto Progres</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) compressImageFile(file, (base64) => setEditProgressImage(base64));
                          }}
                        />
                      </label>
                    )}
                    <input
                      type="text"
                      placeholder="URL foto progres..."
                      value={editProgressImage}
                      onChange={(e) => setEditProgressImage(e.target.value)}
                      className="w-full px-2 py-1 rounded bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-300"
                    />
                  </div>

                  {/* After Image */}
                  <div className="p-2.5 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase block">3. Hasil Akhir / Normal</span>
                    {editAfterImage ? (
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-700 group">
                        <img src={editAfterImage} alt="Hasil Akhir" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setEditAfterImage('')}
                          className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <label className="flex flex-col items-center justify-center p-3 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-950 cursor-pointer text-center transition-colors">
                        <Camera className="w-4 h-4 text-neutral-400 mb-1" />
                        <span className="text-[10px] text-neutral-400 font-medium">Upload Foto Akhir</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) compressImageFile(file, (base64) => setEditAfterImage(base64));
                          }}
                        />
                      </label>
                    )}
                    <input
                      type="text"
                      placeholder="URL foto akhir..."
                      value={editAfterImage}
                      onChange={(e) => setEditAfterImage(e.target.value)}
                      className="w-full px-2 py-1 rounded bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-300"
                    />
                  </div>
                </div>
              </div>

              {/* Financial Costs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-neutral-950 border border-neutral-800">
                <div className="space-y-1">
                  <label className="block text-neutral-400 font-medium">Biaya Sparepart</label>
                  <RupiahInput
                    value={editSparepartCost}
                    onChange={setEditSparepartCost}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400 font-medium">Biaya Jasa Servis</label>
                  <RupiahInput
                    value={editServiceFee}
                    onChange={setEditServiceFee}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400 font-medium">Total Tagihan</label>
                  <div className="w-full pl-9 pr-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-amber-500 font-mono font-bold text-xs flex items-center relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-neutral-500 font-semibold text-xs sm:text-sm">Rp</span>
                    </div>
                    {(Number(editSparepartCost) + Number(editServiceFee)).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Payment & Warranty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Status Pembayaran</label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="unpaid">Belum Dibayar (Unpaid)</option>
                    <option value="down_payment">Uang Muka / DP</option>
                    <option value="paid">LUNAS (Paid)</option>
                    <option value="refunded">Refund</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Masa Garansi</label>
                  <input
                    type="text"
                    value={editWarranty}
                    onChange={(e) => setEditWarranty(e.target.value)}
                    placeholder="Contoh: 30 Hari Garansi LUTECH"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Add Progress Log Step */}
              <div className="pt-2 border-t border-neutral-800 space-y-2">
                <label className="block text-amber-500 font-bold">
                  Tambah Catatan Log Progres Baru (Akan tampil di tracker pelanggan):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Nama Teknisi"
                    value={newProgressTech}
                    onChange={(e) => setNewProgressTech(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Deskripsi langkah pengerjaan (misal: Komponen IC diganti & solder ulang)..."
                    value={newProgressNote}
                    onChange={(e) => setNewProgressNote(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white"
                  />
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-800 bg-neutral-950">
              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-semibold text-xs"
              >
                Batal
              </button>

              <div className="flex items-center gap-2">
                {/* 1-Click Convert to Portfolio Button */}
                <button
                  type="button"
                  onClick={() => {
                    handleSaveTicket();
                    if (editingTicket) {
                      convertTicketToPortfolio({
                        ...editingTicket,
                        status: editStatus,
                        assignedTechnician: editTechnician,
                        diagnosis: editDiagnosis,
                        beforeImageUrl: editBeforeImage,
                        progressImageUrl: editProgressImage,
                        afterImageUrl: editAfterImage,
                        replacedComponents: editReplacedComponents.split(',').map(s => s.trim()).filter(Boolean)
                      });
                    }
                  }}
                  title="Simpan & Buka Form Portofolio Terisi Otomatis"
                  className="px-3.5 py-2 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-400 border border-pink-500/30 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span>Jadikan Portofolio</span>
                </button>

                <button
                  type="button"
                  onClick={() => sendWhatsAppUpdate(editingTicket)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim WA</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveTicket}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-900/20"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* In-Dashboard Ticket Detail Modal (Keeps Admin in Dashboard) */}
      {viewingDetailTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
          <div className="relative w-full max-w-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-2rem)] flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-heading font-black text-base text-neutral-900 dark:text-white">
                      Detail Tiket: {viewingDetailTicket.id}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500 text-neutral-950">
                      {viewingDetailTicket.status}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500">
                    Masuk: {new Date(viewingDetailTicket.createdAt).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setViewingDetailTicket(null)}
                className="p-2 rounded-xl text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                title="Tutup Modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              
              {/* Customer & Unit Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Informasi Pelanggan</span>
                  <p className="font-bold text-sm text-neutral-900 dark:text-white">{viewingDetailTicket.customerName}</p>
                  <p className="text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
                    <span>WhatsApp: {viewingDetailTicket.customerPhone}</span>
                    <a
                      href={`https://wa.me/${viewingDetailTicket.customerPhone.replace(/\D/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-amber-600 dark:text-amber-400 hover:underline font-semibold"
                    >
                      (Buka Chat)
                    </a>
                  </p>
                  {viewingDetailTicket.customerAddress && (
                    <p className="text-neutral-500">Alamat: {viewingDetailTicket.customerAddress}</p>
                  )}
                  <p className="text-neutral-500">
                    Metode: <strong className="text-neutral-800 dark:text-neutral-200">{viewingDetailTicket.deliveryType === 'pickup' ? 'Jemput Antar Kurir LUTECH' : 'Datang Sendiri ke Lab (Drop-Off)'}</strong>
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Perangkat & Spesifikasi</span>
                  <p className="font-bold text-sm text-neutral-900 dark:text-white">
                    {viewingDetailTicket.deviceBrand} {viewingDetailTicket.deviceModel}
                  </p>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Tipe: <span className="capitalize">{viewingDetailTicket.deviceType || 'Laptop'}</span>
                    {viewingDetailTicket.deviceSerial && ` • SN: ${viewingDetailTicket.deviceSerial}`}
                  </p>
                  <div className="flex items-center gap-2 mt-1 mb-1">
                    <span className="text-neutral-600 dark:text-neutral-400">Teknisi Bertugas:</span>
                    <select
                      value={viewingDetailTicket.assignedTechnician || ''}
                      onChange={(e) => {
                        const newTech = e.target.value;
                        const updated = StorageService.updateTicket(viewingDetailTicket.id, { 
                          assignedTechnician: newTech,
                          technicianName: newTech || 'Tim Teknisi LUTECH'
                        });
                        if (updated) {
                          setViewingDetailTicket(updated);
                          onRefreshData();
                        }
                      }}
                      className="px-2 py-1 bg-white dark:bg-neutral-800 border border-neutral-300 dark:border-neutral-700 rounded-md text-[11px] text-amber-600 dark:text-amber-400 font-bold focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <option value="">-- Pilih Teknisi --</option>
                      {StorageService.getStaffUsers().map(u => (
                        <option key={u.id} value={u.name}>{u.name} ({u.roleLabel})</option>
                      ))}
                    </select>
                  </div>
                  <p className="text-neutral-500">
                    Garansi Unit: <span className="text-neutral-800 dark:text-neutral-200 font-semibold">{viewingDetailTicket.warranty || '30 - 90 Hari Resmi LUTECH'}</span>
                  </p>
                </div>
              </div>

              {/* Symptoms & Diagnosis */}
              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Keluhan & Hasil Diagnosa</span>
                <div>
                  <span className="font-semibold text-neutral-700 dark:text-neutral-300">Gejala / Kerusakan Dilaporkan:</span>
                  <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">{viewingDetailTicket.issueDescription}</p>
                </div>
                {viewingDetailTicket.diagnosis && (
                  <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
                    <span className="font-semibold text-amber-600 dark:text-amber-400">Hasil Analisa Teknis & Osiloskop:</span>
                    <p className="text-neutral-800 dark:text-neutral-200 mt-0.5">{viewingDetailTicket.diagnosis}</p>
                  </div>
                )}
                {viewingDetailTicket.technicianNotes && (
                  <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
                    <span className="font-semibold text-neutral-500">Catatan Pengerjaan Teknisi:</span>
                    <p className="text-neutral-700 dark:text-neutral-300 mt-0.5">{viewingDetailTicket.technicianNotes}</p>
                  </div>
                )}
              </div>

              {/* Photos Documentation */}
              {(viewingDetailTicket.beforeImageUrl || viewingDetailTicket.progressImageUrl || viewingDetailTicket.afterImageUrl) && (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Dokumentasi Foto Perbaikan</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {viewingDetailTicket.beforeImageUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-neutral-500 font-medium">1. Kondisi Awal Masuk</span>
                        <img
                          src={viewingDetailTicket.beforeImageUrl}
                          alt="Sebelum servis"
                          className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800"
                        />
                      </div>
                    )}
                    {viewingDetailTicket.progressImageUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">2. Proses Diagnosa / Osiloskop</span>
                        <img
                          src={viewingDetailTicket.progressImageUrl}
                          alt="Proses servis"
                          className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800"
                        />
                      </div>
                    )}
                    {viewingDetailTicket.afterImageUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">3. Hasil Akhir / Running Test</span>
                        <img
                          src={viewingDetailTicket.afterImageUrl}
                          alt="Hasil servis"
                          className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Pricing & Bill breakdown */}
              <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 space-y-2">
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Rincian Biaya & Pembayaran</span>
                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Estimasi Biaya Awal:</span>
                    <span className="font-mono">Rp {(viewingDetailTicket.estimatedCost || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Biaya Sparepart / Komponen:</span>
                    <span className="font-mono">Rp {(viewingDetailTicket.sparepartCost || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Biaya Jasa Servis:</span>
                    <span className="font-mono">Rp {(viewingDetailTicket.serviceFee || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="pt-2 border-t border-amber-500/20 flex justify-between font-bold text-sm text-neutral-900 dark:text-white">
                    <span>Total Tagihan:</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      Rp {(viewingDetailTicket.totalFee || viewingDetailTicket.estimatedCost || 0).toLocaleString('id-ID')}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-1 text-[11px]">
                    <span className="text-neutral-500">Status Pembayaran:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md ${
                      viewingDetailTicket.paymentStatus === 'paid'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : viewingDetailTicket.paymentStatus === 'pending_verification'
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-500/30'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                    }`}>
                      {viewingDetailTicket.paymentStatus === 'paid' ? 'LUNAS' : viewingDetailTicket.paymentStatus === 'pending_verification' ? 'MENUNGGU VERIFIKASI' : 'BELUM BAYAR'}
                    </span>
                  </div>
                  {viewingDetailTicket.paymentProof && (
                    <div className="pt-2 border-t border-amber-500/20">
                      <span className="text-neutral-500 block mb-1">Bukti Pembayaran:</span>
                      <a href={viewingDetailTicket.paymentProof} target="_blank" rel="noreferrer" className="block relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group cursor-pointer hover:border-amber-500 transition-colors">
                        <img src={viewingDetailTicket.paymentProof} alt="Bukti Pembayaran" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-white text-xs font-semibold px-3 py-1.5 rounded-lg bg-black/60 backdrop-blur-sm">Lihat Full Size</span>
                        </div>
                      </a>
                      
                      {viewingDetailTicket.paymentStatus === 'pending_verification' && (
                        <div className="flex items-center gap-2 mt-3">
                          <button
                            onClick={() => {
                              const updated = StorageService.updateTicket(viewingDetailTicket.id, {
                                paymentStatus: 'paid',
                                paidAmount: viewingDetailTicket.totalFee
                              });
                              if (updated) {
                                setViewingDetailTicket(updated);
                                onRefreshData();
                              }
                            }}
                            className="flex-1 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-[11px] transition-colors"
                          >
                            Setujui (Lunas)
                          </button>
                          <button
                            onClick={() => {
                              const updated = StorageService.updateTicket(viewingDetailTicket.id, {
                                paymentStatus: 'unpaid',
                                paymentProof: undefined
                              });
                              if (updated) {
                                setViewingDetailTicket(updated);
                                onRefreshData();
                              }
                            }}
                            className="flex-1 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold text-[11px] transition-colors"
                          >
                            Tolak Bukti
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                </div>
              </div>

              {/* Progress Timeline Logs */}
              {viewingDetailTicket.progressLog && viewingDetailTicket.progressLogs.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Log Riwayat Pengerjaan</span>
                  <div className="space-y-2">
                    {viewingDetailTicket.progressLogs.map((log) => (
                      <div key={log.id} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <p className="font-bold text-neutral-900 dark:text-white">{log.title}</p>
                          <p className="text-neutral-600 dark:text-neutral-400 text-[11px]">{log.description}</p>
                          {log.technician && (
                            <p className="text-amber-600 dark:text-amber-400 text-[10px]">Oleh: {log.technician}</p>
                          )}
                        </div>
                        <span className="text-[10px] text-neutral-500 shrink-0">
                          {new Date(log.timestamp).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 shrink-0">
              <button
                type="button"
                onClick={() => setViewingDetailTicket(null)}
                className="px-4 py-2.5 rounded-xl bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition-colors cursor-pointer"
              >
                ← Tutup & Kembali
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.open(`/invoice/${encodeURIComponent(viewingDetailTicket.id)}`, '_blank')}
                  className="px-3.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-400 border border-neutral-700 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                  title="Cetak Nota Servis Resmi"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Cetak Nota</span>
                </button>

                <button
                  type="button"
                  onClick={() => sendWhatsAppUpdate(viewingDetailTicket)}
                  className="px-3.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const ticketToEdit = viewingDetailTicket;
                    setViewingDetailTicket(null);
                    handleOpenEdit(ticketToEdit);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Status & Biaya</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* Printable Report Modal */}
      <FinancialPrintReportModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        tickets={tickets}
        companyInfo={safeCompany}
        currentStaffUser={currentStaffUser}
      />

        </div>
      </main>

    </div>
  );
};

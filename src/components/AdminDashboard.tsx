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
  Laptop, Instagram, Video, Image, Play,
  Award,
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
  ChevronLeft,
  RefreshCcw,
  LayoutGrid,
  List,
  CreditCard,
  Download,
  KeyRound,
  ListOrdered,
  EyeOff,
  Key,
  Package,
  Cpu,
  Copy
} from 'lucide-react';
import { 
  ServiceTicket, 
  Technician, 
  TicketStatus, 
  CompanyInfo, 
  PaymentStatus,
  ServiceCategory,
  StaffUser,
  NotificationLog,
  PortfolioItem,
  RepairItem,
  CommissionAllocation,
  DirectTransaction
} from '../types';
import { StorageService } from '../services/storage';
import { ApiService } from '../services/apiService';
import { FirebaseService } from '../services/firebaseService';
import { RupiahInput } from './admin/RupiahInput';
import { initialCompanyInfo } from '../data/initialData';
import { AdminSidebar, AdminTab } from './admin/AdminSidebar';
import { PaymentHistoryTab } from './admin/PaymentHistoryTab';
import { ServicesManagementTab } from './admin/ServicesManagementTab';
import { FaqManagementTab } from './admin/FaqManagementTab';
import { ProjectInquiriesTab } from './admin/ProjectInquiriesTab';
import { StaffManagementTab } from './admin/StaffManagementTab';
import { AnalyticsCharts } from './admin/AnalyticsCharts';
import { TechnicianCommissionTab } from './admin/TechnicianCommissionTab';
import { FinancialPrintReportModal } from './admin/FinancialPrintReportModal';
import { WalkInTicketModal } from './admin/WalkInTicketModal';
import { QuickCashTransactionModal } from './admin/QuickCashTransactionModal';
import { QrisUploadField } from './admin/QrisUploadField';
import { LutechLogo } from './LutechLogo';
import { ThemeToggle } from './ThemeToggle';
import { formatWhatsAppNumber } from '../utils/phone';
import { calculateQueueInfo } from '../utils/queue';
import { isVideoUrl, parseMediaUrl, handleMediaFileUpload } from '../utils/media';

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
  const [ticketViewLayout, setTicketViewLayout] = useState<'cards' | 'table'>('cards');
  const [editModalTab, setEditModalTab] = useState<'status' | 'billing' | 'photos' | 'device'>('status');
  const [settingsSubTab, setSettingsSubTab] = useState<'profile' | 'staff'>('profile');

  // Available technicians synced with registered staff / logged-in staff
  const staffList = StorageService.getStaffUsers();
  const availableTechnicians = staffList.length > 0
    ? staffList.map(s => ({ id: s.id, name: s.name, role: s.roleLabel || s.role }))
    : (currentStaffUser ? [{ id: currentStaffUser.id, name: currentStaffUser.name, role: currentStaffUser.roleLabel || currentStaffUser.role }] : technicians);

  // Walk-In POS Modal
  const [isWalkInModalOpen, setIsWalkInModalOpen] = useState(false);

  // Quick Cash & Direct Transactions (Bahan Habis Pakai / Termaplastik / Jasa Kilat Non-Tiket)
  const [isQuickCashModalOpen, setIsQuickCashModalOpen] = useState(false);
  const [directTransactions, setDirectTransactions] = useState<DirectTransaction[]>(() => {
    return StorageService.getDirectTransactions();
  });

  // Sync direct transactions from MySQL backend
  useEffect(() => {
    const fetchDirect = async () => {
      try {
        const fromServer = await ApiService.getDirectTransactions();
        if (Array.isArray(fromServer) && fromServer.length > 0) {
          setDirectTransactions(fromServer);
          fromServer.forEach(tx => StorageService.saveDirectTransaction(tx));
        }
      } catch (err) {
        console.warn('Could not sync direct transactions from server:', err);
      }
    };
    fetchDirect();
  }, []);

  const handleSaveDirectTransaction = async (tx: DirectTransaction) => {
    StorageService.saveDirectTransaction(tx);
    setDirectTransactions(prev => [tx, ...prev.filter(t => t.id !== tx.id)]);
    try {
      await ApiService.saveDirectTransaction(tx);
    } catch (e) {
      console.warn('Sync direct transaction to server failed, stored locally:', e);
    }
  };

  const handleDeleteDirectTransaction = async (id: string) => {
    StorageService.deleteDirectTransaction(id);
    setDirectTransactions(prev => prev.filter(t => t.id !== id));
    try {
      await ApiService.deleteDirectTransaction(id);
    } catch (e) {
      console.warn('Delete direct transaction from server failed, deleted locally:', e);
    }
  };
  
  // Quick Edit Modal
  const [editingTicket, setEditingTicket] = useState<ServiceTicket | null>(null);
  const [editStatus, setEditStatus] = useState<TicketStatus>('pending');
  const [editTechnician, setEditTechnician] = useState<string>('');
  const [editDiagnosis, setEditDiagnosis] = useState<string>('');
  const [editSparepartCost, setEditSparepartCost] = useState<number>(0);
  const [editRepairItems, setEditRepairItems] = useState<RepairItem[]>([]);
  const [editServiceFee, setEditServiceFee] = useState<number>(0);
  const [editDiscount, setEditDiscount] = useState<number>(0);
  const [editPaidAmount, setEditPaidAmount] = useState<number>(0);
  const [editTechnicianCommission, setEditTechnicianCommission] = useState<number>(0);
  const [editCommissionAllocations, setEditCommissionAllocations] = useState<CommissionAllocation[]>([]);
  const [editWarranty, setEditWarranty] = useState<string>('');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('unpaid');
  const [editPaymentMethod, setEditPaymentMethod] = useState<PaymentMethod>('cash');
  const [editEstimatedCompletion, setEditEstimatedCompletion] = useState<string>('');
  const [newProgressNote, setNewProgressNote] = useState<string>('');
  const [newProgressTech, setNewProgressTech] = useState<string>('');

  // Photo & Documentation States for Ticket Quick Edit
  const [editBeforeImage, setEditBeforeImage] = useState<string>('');
  const [editProgressImage, setEditProgressImage] = useState<string>('');
  const [editAfterImage, setEditAfterImage] = useState<string>('');
  const [editReplacedComponents, setEditReplacedComponents] = useState<string>('');
  const [isProcessingPhoto, setIsProcessingPhoto] = useState<boolean>(false);
  const [mediaProcessingText, setMediaProcessingText] = useState<string>('Mengompres foto...');
  const [uploadSlots, setUploadSlots] = useState<{ [key: string]: { loading: boolean; percent: number; text: string } }>({});
  const [isSavingTicket, setIsSavingTicket] = useState<boolean>(false);
  const [notifyCustomerWa, setNotifyCustomerWa] = useState<boolean>(false);

  // Ticket detail view helpers
  const [showDetailPassword, setShowDetailPassword] = useState<boolean>(false);
  const [copiedPass, setCopiedPass] = useState<boolean>(false);
  const [copiedSerial, setCopiedSerial] = useState<boolean>(false);

  // Edit ticket: device & customer edit states
  const [editCustomerName, setEditCustomerName] = useState<string>('');
  const [editCustomerPhone, setEditCustomerPhone] = useState<string>('');
  const [editCustomerAddress, setEditCustomerAddress] = useState<string>('');
  const [editDeviceBrand, setEditDeviceBrand] = useState<string>('');
  const [editDeviceModel, setEditDeviceModel] = useState<string>('');
  const [editDeviceType, setEditDeviceType] = useState<DeviceType>('laptop');
  const [editDeviceSerial, setEditDeviceSerial] = useState<string>('');
  const [editDevicePassword, setEditDevicePassword] = useState<string>('');
  const [editDeviceSpecs, setEditDeviceSpecs] = useState<string>('');
  const [editAccessories, setEditAccessories] = useState<string[]>([]);
  const [editCustomAcc, setEditCustomAcc] = useState<string>('');

  const isAnyUploading = Object.values(uploadSlots).some(s => s.loading);

  const handleSlotUpload = async (slotKey: 'before' | 'progress' | 'after', file: File) => {
    if (!file) return;
    await handleMediaFileUpload(
      file,
      (uploadedUrl) => {
        if (slotKey === 'before') setEditBeforeImage(uploadedUrl);
        if (slotKey === 'progress') setEditProgressImage(uploadedUrl);
        if (slotKey === 'after') setEditAfterImage(uploadedUrl);
      },
      (err) => {
        alert(`Gagal mengunggah media: ${err}`);
      },
      (isLoading, percent, message) => {
        setUploadSlots(prev => ({
          ...prev,
          [slotKey]: { loading: isLoading, percent, text: message }
        }));
      }
    );
  };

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
  const [portfolioVideoProgress, setPortfolioVideoProgress] = useState<{ loading: boolean; percent: number; message: string }>({ loading: false, percent: 0, message: '' });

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
    setPortfolioVideoProgress({ loading: false, percent: 0, message: '' });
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

    // Gather all candidate media URLs from this ticket
    const allCandidates: string[] = [];
    if (ticket.afterImageUrl) allCandidates.push(ticket.afterImageUrl);
    if (ticket.progressImageUrl) allCandidates.push(ticket.progressImageUrl);
    if (ticket.beforeImageUrl) allCandidates.push(ticket.beforeImageUrl);
    if (Array.isArray(ticket.media)) {
      ticket.media.forEach(m => {
        if (m.url) allCandidates.push(m.url);
      });
    }
    if (editAfterImage) allCandidates.push(editAfterImage);
    if (editProgressImage) allCandidates.push(editProgressImage);
    if (editBeforeImage) allCandidates.push(editBeforeImage);

    // Detect video vs photo
    const videoUrl = allCandidates.find(u => isVideoUrl(u)) || 
      (ticket.media?.find(m => m.type === 'video')?.url) || '';
    const photoUrl = allCandidates.find(u => u && !isVideoUrl(u)) || '';

    const befImg = ticket.beforeImageUrl || (ticket.media?.find(m => m.stage === 'before')?.url) || editBeforeImage || '';
    const progImg = ticket.progressImageUrl || (ticket.media?.find(m => m.stage === 'in_progress')?.url) || editProgressImage || '';
    const aftImg = ticket.afterImageUrl || (ticket.media?.find(m => m.stage === 'result')?.url) || editAfterImage || '';
    
    // Choose thumbnail: prefer a real photo for cover/poster, or video URL
    const chosenThumb = photoUrl || (aftImg && !isVideoUrl(aftImg) ? aftImg : '') || (befImg && !isVideoUrl(befImg) ? befImg : '') || videoUrl || 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=800&auto=format&fit=crop';

    setPortTitle(cleanTitle);
    setPortCategory(mappedCategory);
    setPortDeviceModel(cleanDevice);
    setPortCustomerInitials(cleanInitials);
    setPortProblem(ticket.problemDescription || ticket.issueDescription || '');
    setPortSolution(ticket.diagnosis || ticket.diagnosedProblem || ticket.technicianNotes || 'Pemeriksaan menyeluruh, penggantian komponen rusak, dan running test stabil normal.');
    setPortComponents(compStr);

    if (videoUrl) {
      setPortMediaType('video');
      setPortMediaUrl(videoUrl);
      setPortThumbnailUrl(chosenThumb);
    } else {
      setPortMediaType('image');
      setPortMediaUrl(photoUrl || chosenThumb);
      setPortThumbnailUrl(chosenThumb);
    }

    setPortBeforeImageUrl(befImg);
    setPortAfterImageUrl(aftImg);
    setPortTicketId(ticket.id);
    setPortTechnicianName(ticket.assignedTechnician || ticket.technicianName || '');
    setSelectedTicketIdForPortfolio(ticket.id);
    setSyncSuccessMessage(`✅ Data terhubung dari Tiket ${ticket.id} (${ticket.customerName}): Semua keluhan, diagnosa teknisi, serta ${videoUrl ? 'video pengerjaan' : 'foto pengerjaan'} tersinkron otomatis!`);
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
    
    // Check if there is a genuine video file or reels stream
    const detectedVideoUrl = isVideoUrl(portMediaUrl) 
      ? portMediaUrl 
      : (isVideoUrl(portThumbnailUrl) 
          ? portThumbnailUrl 
          : (isVideoUrl(portAfterImageUrl) ? portAfterImageUrl : ''));

    const hasInstagramReel = Boolean(portInstagramUrl && (portInstagramUrl.includes('/reel/') || portInstagramUrl.includes('/p/')));
    const isVideo = portMediaType === 'video' || Boolean(detectedVideoUrl) || hasInstagramReel;
    const resolvedMediaType: 'image' | 'video' = isVideo ? 'video' : 'image';
    const resolvedMediaUrl = isVideo ? (detectedVideoUrl || portMediaUrl || fallbackThumb) : (portMediaUrl || fallbackThumb);

    // Resolve thumbnail: prefer real photo, otherwise use detected video URL or fallback
    let resolvedThumb = portThumbnailUrl;
    if (!resolvedThumb || isVideoUrl(resolvedThumb)) {
      if (portAfterImageUrl && !isVideoUrl(portAfterImageUrl)) resolvedThumb = portAfterImageUrl;
      else if (portBeforeImageUrl && !isVideoUrl(portBeforeImageUrl)) resolvedThumb = portBeforeImageUrl;
      else resolvedThumb = detectedVideoUrl || fallbackThumb;
    }

    const newPort = {
      title: portTitle,
      category: portCategory,
      deviceModel: portDeviceModel,
      customerInitials: portCustomerInitials,
      problem: portProblem,
      solution: portSolution,
      replacedComponents: componentsList,
      instagramUrl: portInstagramUrl,
      mediaType: resolvedMediaType,
      mediaUrl: resolvedMediaUrl,
      thumbnailUrl: resolvedThumb,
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
      // 1. Delete from database server
      let serverDeleted = false;
      try {
        await FirebaseService.deletePortfolio(target.id);
        serverDeleted = true;
      } catch (fErr: any) {
        console.warn('Backend server delete error:', fErr);
        if (fErr?.message?.includes('401') || fErr?.message?.includes('otentikasi')) {
          setSyncFeedback({
            type: 'error',
            message: `⚠️ Sesi login telah berakhir. Silakan logout & login ulang untuk menghapus data permanen dari database.`
          });
        }
      }

      // 2. Delete from local storage
      StorageService.deletePortfolio(target.id);

      // 3. Update local dashboard state immediately
      const updatedList = StorageService.getPortfolios();
      setPortfolios(updatedList);

      // 4. Trigger parent hook update
      onRefreshData();

      if (serverDeleted) {
        setSyncFeedback({
          type: 'success',
          message: `✅ Portofolio "${target.title}" berhasil dihapus dari database & galeri!`
        });
      }
    } catch (err: any) {
      console.error('Delete portfolio error:', err);
      StorageService.deletePortfolio(target.id);
      setPortfolios(StorageService.getPortfolios());
      onRefreshData();
      setSyncFeedback({
        type: 'error',
        message: `⚠️ Gagal menghapus dari server: ${err.message || 'Koneksi bermasalah'}`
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
  const pendingActionCount = activeTickets.filter(t => t.status === 'pending' || t.paymentStatus === 'pending_verification').length;

  const isTechnician = currentStaffUser?.role === 'technician';
  const techName = currentStaffUser?.name || '';

  // Personal Technician Metrics (Isolated from Company Financials)
  const myHandledTickets = activeTickets.filter(t => 
    (t.assignedTechnician || t.technicianName) === techName ||
    (Array.isArray(t.commissionAllocations) && t.commissionAllocations.some(a => a.technicianName === techName))
  );
  const myActiveTicketsCount = myHandledTickets.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const myCompletedTicketsCount = myHandledTickets.filter(t => t.status === 'completed').length;
  const unassignedTicketsCount = activeTickets.filter(t => 
    t.status !== 'completed' && t.status !== 'cancelled' &&
    (!t.assignedTechnician || t.assignedTechnician === 'Belum Ditugaskan' || t.status === 'pending')
  ).length;

  const myTotalCommission = myHandledTickets.reduce((sum, t) => {
    const labor = t.laborFee || t.serviceFee || Math.max(0, (t.totalFee || 0) - (t.sparepartCost || 0));
    if (Array.isArray(t.commissionAllocations) && t.commissionAllocations.length > 0) {
      const match = t.commissionAllocations.find(a => a.technicianName === techName);
      if (match) return sum + (Number(match.amount) || 0);
    }
    return sum + (typeof t.technicianCommission === 'number' ? t.technicianCommission : Math.round(labor * 0.5));
  }, 0);

  useEffect(() => {
    if (isTechnician && (activeTab === 'payments' || activeTab === 'settings' || activeTab === 'faq' || activeTab === 'analytics')) {
      setActiveTab('tickets');
    }
  }, [isTechnician, activeTab]);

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
    setNotifyCustomerWa(ticket.status === 'ready_for_pickup');
    setEditTechnician(ticket.assignedTechnician || currentStaffUser?.name || (availableTechnicians[0]?.name || ''));
    setEditDiagnosis(ticket.diagnosis || ticket.diagnosedProblem || '');

    // Initialize itemized repair items
    let initialItems: RepairItem[] = [];
    if (Array.isArray(ticket.repairItems) && ticket.repairItems.length > 0) {
      initialItems = ticket.repairItems.map(item => ({
        id: item.id || `item-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        name: item.name || '',
        category: item.category || 'sparepart',
        cost: Number(item.cost) || 0,
        partBaseCost: Number(item.partBaseCost ?? item.cost ?? 0),
        warranty: item.warranty || '30 Hari',
        quantity: Number(item.quantity) || 1,
        isPaid: item.isPaid === true
      }));
    } else if ((ticket.sparepartCost || ticket.partsFee || 0) > 0) {
      const compName = (ticket.replacedComponents && ticket.replacedComponents.length > 0)
        ? ticket.replacedComponents.join(', ')
        : 'Komponen / Suku Cadang Pengganti';
      initialItems = [{
        id: `item-${Date.now()}`,
        name: compName,
        category: 'sparepart',
        cost: Number(ticket.sparepartCost || ticket.partsFee || 0),
        partBaseCost: Number(ticket.sparepartCost || ticket.partsFee || 0),
        warranty: ticket.warranty || '30 Hari',
        quantity: 1,
        isPaid: false
      }];
    }
    setEditRepairItems(initialItems);

    const itemsSum = initialItems
      .filter(i => (i.category || 'sparepart') === 'sparepart')
      .reduce((sum, i) => sum + (Number(i.cost) || 0) * (Number(i.quantity) || 1), 0);
    const partsCost = itemsSum > 0 ? itemsSum : Number(ticket.sparepartCost || ticket.partsFee || 0);
    setEditSparepartCost(partsCost);

    const initialServiceFee = Number(ticket.serviceFee || ticket.laborFee || 0);
    setEditServiceFee(initialServiceFee);
    setEditDiscount(Number(ticket.discount || 0));

    // Calculate initial DP for service fee
    const paidPartsSum = initialItems
      .filter(i => (i.category || 'sparepart') === 'sparepart' && i.isPaid === true)
      .reduce((sum, i) => sum + (Number(i.cost) || 0) * (Number(i.quantity) || 1), 0);

    const initialDp = typeof ticket.dpAmount === 'number'
      ? ticket.dpAmount
      : Math.max(0, Number(ticket.paidAmount ?? (ticket.paymentStatus === 'paid' ? (ticket.totalFee || 0) : 0)) - paidPartsSum);
    setEditPaidAmount(initialDp);

    const primaryTech = ticket.assignedTechnician || currentStaffUser?.name || (availableTechnicians[0]?.name || 'Teknisi Utama');

    let initialAllocations: CommissionAllocation[] = [];
    if (Array.isArray(ticket.commissionAllocations) && ticket.commissionAllocations.length > 0) {
      initialAllocations = ticket.commissionAllocations.map(a => ({
        id: a.id || `comm-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        technicianName: a.technicianName || primaryTech,
        role: a.role || 'Teknisi Utama',
        percentage: typeof a.percentage === 'number' ? a.percentage : (initialServiceFee > 0 ? Math.round((Number(a.amount || 0) / initialServiceFee) * 100) : 50),
        amount: Number(a.amount) || 0
      }));
    } else {
      const initialComm = typeof ticket.technicianCommission === 'number'
        ? ticket.technicianCommission
        : Math.round(initialServiceFee * 0.5);
      const initialPct = initialServiceFee > 0 ? Math.round((initialComm / initialServiceFee) * 100) : 50;
      initialAllocations = [{
        id: `comm-${Date.now()}`,
        technicianName: primaryTech,
        role: 'Teknisi Utama',
        percentage: initialPct,
        amount: initialComm
      }];
    }
    setEditCommissionAllocations(initialAllocations);
    const totalComm = initialAllocations.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
    setEditTechnicianCommission(totalComm);
    setEditWarranty(ticket.warranty || '30 Hari Garansi Resmi LUTECH');
    setEditPaymentStatus(ticket.paymentStatus);
    setEditPaymentMethod(ticket.paymentMethod || 'cash');
    setEditEstimatedCompletion(ticket.estimatedCompletion || '');
    setNewProgressNote('');
    setNewProgressTech(ticket.assignedTechnician || currentStaffUser?.name || 'Tim Teknisi LUTECH');
    setEditModalTab('status');

    // Load documentation photos & replaced components
    setEditBeforeImage(ticket.beforeImageUrl || (ticket.media?.find(m => m.stage === 'before')?.url) || '');
    setEditProgressImage(ticket.progressImageUrl || (ticket.media?.find(m => m.stage === 'in_progress')?.url) || '');
    setEditAfterImage(ticket.afterImageUrl || (ticket.media?.find(m => m.stage === 'result')?.url) || '');
    setEditReplacedComponents(ticket.replacedComponents ? ticket.replacedComponents.join(', ') : '');

    // Load device and customer fields
    setEditCustomerName(ticket.customerName || '');
    setEditCustomerPhone(ticket.customerPhone || '');
    setEditCustomerAddress(ticket.customerAddress || '');
    setEditDeviceBrand(ticket.deviceBrand || '');
    setEditDeviceModel(ticket.deviceModel || '');
    setEditDeviceType(ticket.deviceType || 'laptop');
    setEditDeviceSerial(ticket.deviceSerial || '');
    setEditDevicePassword(ticket.devicePassword || '');
    setEditDeviceSpecs(ticket.deviceSpecs || '');
    setEditAccessories(Array.isArray(ticket.accessories) ? [...ticket.accessories] : []);
    setEditCustomAcc('');
  };

  const handleAddRepairItem = () => {
    const newItem: RepairItem = {
      id: `item-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      name: '',
      category: 'sparepart',
      cost: 0,
      partBaseCost: 0,
      warranty: '30 Hari Garansi',
      quantity: 1,
      isPaid: false
    };
    setEditRepairItems(prev => [...prev, newItem]);
  };

  const handleUpdateRepairItem = (index: number, field: keyof RepairItem, value: any) => {
    setEditRepairItems(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleRemoveRepairItem = (index: number) => {
    setEditRepairItems(prev => prev.filter((_, i) => i !== index));
  };

  const handleAddCommissionAllocation = () => {
    const existingNames = new Set(editCommissionAllocations.map(a => a.technicianName));
    const nextTech = availableTechnicians.find(t => !existingNames.has(t.name))?.name || availableTechnicians[0]?.name || 'Teknisi LUTECH';
    const srvFee = Number(editServiceFee || 0);
    const newAlloc: CommissionAllocation = {
      id: `comm-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
      technicianName: nextTech,
      role: editCommissionAllocations.length === 0 ? 'Teknisi Utama' : 'Asisten Servis',
      percentage: 25,
      amount: Math.round(srvFee * 0.25)
    };
    setEditCommissionAllocations(prev => {
      const updated = [...prev, newAlloc];
      const sum = updated.reduce((s, a) => s + (Number(a.amount) || 0), 0);
      setEditTechnicianCommission(sum);
      return updated;
    });
  };

  const handleUpdateCommissionAllocation = (index: number, field: keyof CommissionAllocation, value: any) => {
    setEditCommissionAllocations(prev => {
      const updated = [...prev];
      const srvFee = Number(editServiceFee || 0);
      const current = { ...updated[index], [field]: value };

      if (field === 'percentage') {
        const pct = Math.max(0, Math.min(100, Number(value) || 0));
        current.percentage = pct;
        current.amount = Math.round((srvFee * pct) / 100);
      } else if (field === 'amount') {
        const amt = Math.max(0, Number(value) || 0);
        current.amount = amt;
        current.percentage = srvFee > 0 ? Math.round((amt / srvFee) * 100) : 0;
      }

      updated[index] = current;
      const sum = updated.reduce((s, a) => s + (Number(a.amount) || 0), 0);
      setEditTechnicianCommission(sum);
      return updated;
    });
  };

  const handleRemoveCommissionAllocation = (index: number) => {
    setEditCommissionAllocations(prev => {
      const updated = prev.filter((_, i) => i !== index);
      const sum = updated.reduce((s, a) => s + (Number(a.amount) || 0), 0);
      setEditTechnicianCommission(sum);
      return updated;
    });
  };

  const handleApplyCommissionPreset = (type: '50-50' | '60-40' | '40-60' | '100-0' | 'split-equal') => {
    const srvFee = Number(editServiceFee || 0);
    const primaryTech = editTechnician || availableTechnicians[0]?.name || 'Teknisi Utama';

    if (type === '50-50') {
      const amt = Math.round(srvFee * 0.5);
      const newAllocs: CommissionAllocation[] = [{
        id: `comm-${Date.now()}`,
        technicianName: primaryTech,
        role: 'Teknisi Utama',
        percentage: 50,
        amount: amt
      }];
      setEditCommissionAllocations(newAllocs);
      setEditTechnicianCommission(amt);
    } else if (type === '60-40') {
      const amt = Math.round(srvFee * 0.6);
      const newAllocs: CommissionAllocation[] = [{
        id: `comm-${Date.now()}`,
        technicianName: primaryTech,
        role: 'Teknisi Utama',
        percentage: 60,
        amount: amt
      }];
      setEditCommissionAllocations(newAllocs);
      setEditTechnicianCommission(amt);
    } else if (type === '40-60') {
      const amt = Math.round(srvFee * 0.4);
      const newAllocs: CommissionAllocation[] = [{
        id: `comm-${Date.now()}`,
        technicianName: primaryTech,
        role: 'Teknisi Utama',
        percentage: 40,
        amount: amt
      }];
      setEditCommissionAllocations(newAllocs);
      setEditTechnicianCommission(amt);
    } else if (type === '100-0') {
      const amt = srvFee;
      const newAllocs: CommissionAllocation[] = [{
        id: `comm-${Date.now()}`,
        technicianName: primaryTech,
        role: 'Teknisi Utama',
        percentage: 100,
        amount: amt
      }];
      setEditCommissionAllocations(newAllocs);
      setEditTechnicianCommission(amt);
    } else if (type === 'split-equal') {
      if (editCommissionAllocations.length === 0) return;
      const count = editCommissionAllocations.length;
      const pctEach = Math.floor(100 / count);
      const amtEach = Math.round((srvFee * pctEach) / 100);
      const updated = editCommissionAllocations.map(a => ({
        ...a,
        percentage: pctEach,
        amount: amtEach
      }));
      setEditCommissionAllocations(updated);
      setEditTechnicianCommission(updated.reduce((s, a) => s + a.amount, 0));
    }
  };

  const handleSaveTicket = async () => {
    if (!editingTicket) return;
    setIsSavingTicket(true);

    try {
      // Calculate parts fee from itemized list (sparepart & consumables)
      const calculatedPartsFee = editRepairItems.length > 0
        ? editRepairItems
            .filter(i => (i.category || 'sparepart') === 'sparepart' || i.category === 'consumable')
            .reduce((sum, i) => sum + (Number(i.cost) || 0) * (Number(i.quantity) || 1), 0)
        : Number(editSparepartCost || 0);

      const paidPartsFee = editRepairItems.length > 0
        ? editRepairItems
            .filter(i => ((i.category || 'sparepart') === 'sparepart' || i.category === 'consumable') && i.isPaid === true)
            .reduce((sum, i) => sum + (Number(i.cost) || 0) * (Number(i.quantity) || 1), 0)
        : 0;

      const effectiveLaborFee = Number(editServiceFee || 0);
      const effectiveDiscount = Number(editDiscount || 0);
      const subtotal = calculatedPartsFee + effectiveLaborFee;
      const total = Math.max(0, subtotal - effectiveDiscount);

      const dpService = Number(editPaidAmount || 0);
      const totalPaid = Math.min(total, paidPartsFee + dpService);
      const remaining = Math.max(0, total - totalPaid);

      let calculatedPaymentStatus = editPaymentStatus;
      if (remaining === 0 && total > 0) {
        calculatedPaymentStatus = 'paid';
      } else if (totalPaid > 0) {
        calculatedPaymentStatus = 'down_payment';
      } else {
        calculatedPaymentStatus = 'unpaid';
      }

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

      // Replaced components sync
      let replacedList = editReplacedComponents.split(',').map(s => s.trim()).filter(Boolean);
      if (replacedList.length === 0 && editRepairItems.length > 0) {
        replacedList = editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart' && i.name.trim()).map(i => i.name.trim());
      }

      const updatePayload: Partial<ServiceTicket> = {
        customerName: editCustomerName.trim() || editingTicket.customerName,
        customerPhone: editCustomerPhone.trim() || editingTicket.customerPhone,
        customerAddress: editCustomerAddress.trim() || editingTicket.customerAddress,
        deviceBrand: editDeviceBrand.trim() || editingTicket.deviceBrand,
        deviceModel: editDeviceModel.trim() || editingTicket.deviceModel,
        deviceType: editDeviceType || editingTicket.deviceType,
        deviceSerial: editDeviceSerial.trim() || editingTicket.deviceSerial,
        devicePassword: editDevicePassword.trim(),
        deviceSpecs: editDeviceSpecs.trim(),
        accessories: editAccessories,
        status: editStatus,
        assignedTechnician: editTechnician,
        technicianName: editTechnician,
        createdByName: editingTicket.createdByName || currentStaffUser?.name || 'Admin LUTECH',
        createdById: editingTicket.createdById || currentStaffUser?.id || 'staff-owner-admin',
        diagnosis: editDiagnosis,
        solutionProvided: editDiagnosis,
        estimatedCompletion: editEstimatedCompletion.trim(),
        repairItems: editRepairItems,
        sparepartCost: calculatedPartsFee,
        partsFee: calculatedPartsFee,
        serviceFee: effectiveLaborFee,
        laborFee: effectiveLaborFee,
        discount: effectiveDiscount,
        technicianCommission: editCommissionAllocations.length > 0
          ? editCommissionAllocations.reduce((sum, a) => sum + (Number(a.amount) || 0), 0)
          : Number(editTechnicianCommission || 0),
        commissionAllocations: editCommissionAllocations,
        totalFee: total,
        warranty: editWarranty,
        paymentStatus: calculatedPaymentStatus,
        paymentMethod: editPaymentMethod,
        paidAmount: totalPaid,
        dpAmount: dpService,
        paymentDate: (calculatedPaymentStatus === 'paid' || totalPaid > 0) ? (editingTicket.paymentDate || new Date().toISOString()) : editingTicket.paymentDate,
        beforeImageUrl: editBeforeImage,
        progressImageUrl: editProgressImage,
        afterImageUrl: editAfterImage,
        replacedComponents: replacedList,
        progressLog: updatedLogs,
        completedDate: editStatus === 'completed' ? new Date().toISOString().replace('T', ' ').slice(0, 10) : (editingTicket.completedDate || '')
      };

      // 1. Update local storage
      const savedTicket = StorageService.updateTicket(editingTicket.id, updatePayload);

      // 2. Direct await sync to MySQL backend server
      const syncResult = await ApiService.updateTicket(editingTicket.id, updatePayload);
      if (!syncResult.success) {
        console.warn("Backend MySQL sync notification:", syncResult.error);
      }

      if (savedTicket && notifyCustomerWa) {
        // Trigger notification only if explicitly allowed by admin (default for ready_for_pickup)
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
    } catch (err: any) {
      alert(`Gagal menyimpan data: ${err.message || err}`);
    } finally {
      setIsSavingTicket(false);
    }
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
    const origin = window.location.origin || 'https://lutech.luthfiserver.site';
    const trackingUrl = `${origin}/?track=${encodeURIComponent(ticket.id)}`;
    const qInfo = calculateQueueInfo(ticket, tickets, safeCompany.dailyCapacity || 2);

    let queueLines = '';
    if (qInfo.isActive) {
      queueLines = 
        `• *Nomor Antrean:* *Ke-${qInfo.queueNumber}* (${qInfo.aheadCount === 0 ? 'Giliran pertama / sedang dikerjakan' : `tersisa ${qInfo.aheadCount} unit di depan`})\n` +
        `• *Estimasi Selesai:* ${qInfo.estimatedDateFormatted} (kapasitas ~${safeCompany.dailyCapacity || 2} unit/hari)\n`;
    } else if (qInfo.isFinished) {
      queueLines = ticket.status === 'ready_for_pickup' 
        ? `• *Status Unit:* *SIAP DIAMBIL (Lolos Uji QC)*\n`
        : `• *Status Unit:* *SELESAI & DISERAHKAN*\n`;
    }

    const statusMap: Record<string, string> = {
      pending: '⏳ Menunggu Antrean',
      diagnosing: '🔍 Pengecekan & Diagnosa Awal',
      waiting_approval: '📋 Menunggu Persetujuan Biaya',
      repairing: '⚙️ Sedang Dikerjakan / Penggantian Part',
      testing: '🧪 Quality Control & Testing',
      ready_for_pickup: '✅ Selesai & Siap Diambil/Diantar',
      completed: '🎉 Selesai & Unit Telah Diambil',
      cancelled: '❌ Dibatalkan'
    };
    const statusText = statusMap[ticket.status] || ticket.status.replace(/_/g, ' ').toUpperCase();

    const labor = Number(ticket.laborFee || ticket.serviceFee || 0);
    const parts = Number(ticket.partsFee || ticket.sparepartCost || 0);
    const discountVal = Number(ticket.discount || 0);
    const total = Number(ticket.totalFee || (labor + parts - discountVal) || 0);
    const items = Array.isArray(ticket.repairItems) ? ticket.repairItems : [];
    const paidPartsSum = items.filter(it => it.isPaid === true).reduce((sum, it) => sum + (Number(it.cost) || 0) * (it.quantity || 1), 0);
    const unpaidPartsSum = Math.max(0, parts - paidPartsSum);
    const paid = Number(ticket.paidAmount || (ticket.paymentStatus === 'paid' ? total : 0));
    const unpaid = Math.max(0, total - paid);
    const dpService = typeof ticket.dpAmount === 'number' ? ticket.dpAmount : Math.max(0, paid - paidPartsSum);

    let financialLines = '';
    if (total > 0) {
      let partLines = '';
      if (items.length > 0) {
        partLines = items.map((it, idx) => {
          const qty = it.quantity && it.quantity > 1 ? ` (${it.quantity}x)` : '';
          const sub = (Number(it.cost) || 0) * (it.quantity || 1);
          const statusTag = it.isPaid ? ' ✅ [SUDAH DIBAYAR]' : ' ⏳ [BELUM DIBAYAR]';
          return `  ${idx + 1}. ${it.name}${qty}: Rp ${sub.toLocaleString('id-ID')}${statusTag}`;
        }).join('\n');
      }

      let paymentReceivedLines = '';
      if (paid > 0) {
        paymentReceivedLines = `\n💵 *PEMBAYARAN DITERIMA:*\n` +
          (paidPartsSum > 0 ? `• *Sparepart Sudah Dibayar:* Rp ${paidPartsSum.toLocaleString('id-ID')}\n` : '') +
          (dpService > 0 ? `• *Uang Muka / DP Jasa:* Rp ${dpService.toLocaleString('id-ID')}\n` : '') +
          `• *Total Sudah Masuk:* *Rp ${paid.toLocaleString('id-ID')}*\n`;
      } else {
        paymentReceivedLines = `\n💵 *PEMBAYARAN DITERIMA:*\n• *Status:* Belum ada pembayaran masuk (Rp 0)\n`;
      }

      let remainingSection = '';
      if (unpaid === 0) {
        remainingSection = `\n🏷️ *STATUS PELUNASAN:*\n👉 *LUNAS (Rp 0 — Tidak ada sisa tagihan)* ✅\n`;
      } else {
        const noteSisa = unpaidPartsSum === 0 ? ' (Tinggal sisa jasa servis saja)' : '';
        remainingSection = `\n🏷️ *SISA YANG HARUS DILUNASI SAAT DIAMBIL:*\n👉 *Rp ${unpaid.toLocaleString('id-ID')}*${noteSisa}\n`;
      }

      financialLines = `\n💰 *RINCIAN BIAYA & KOMPONEN:*\n` +
        (partLines ? `*Komponen / Sparepart:*\n${partLines}\n• *Subtotal Sparepart:* Rp ${parts.toLocaleString('id-ID')}\n` : (parts > 0 ? `• *Biaya Sparepart:* Rp ${parts.toLocaleString('id-ID')}\n` : '')) +
        (labor > 0 ? `• *Biaya Jasa Servis:* Rp ${labor.toLocaleString('id-ID')}\n` : '') +
        (discountVal > 0 ? `• *Diskon Promosi:* -Rp ${discountVal.toLocaleString('id-ID')}\n` : '') +
        `• *Total Estimasi Proyek:* *Rp ${total.toLocaleString('id-ID')}*\n` +
        paymentReceivedLines +
        remainingSection;
    } else {
      financialLines = `\n💰 *ESTIMASI BIAYA:*\n• *Status:* Menunggu hasil analisa & konfirmasi teknisi\n`;
    }

    const deviceName = `${ticket.deviceBrand} ${ticket.deviceModel || ''}`.trim() || 'Unit Komputer / Laptop';
    const note = ticket.diagnosis || ticket.diagnosedProblem || 'Sedang dalam penanganan teknisi';
    const isReadyForPickup = ticket.status === 'ready_for_pickup';

    const headerTitle = isReadyForPickup
      ? `🎉 *UNIT SELESAI & SIAP DIAMBIL — LUTECH PADANG*`
      : `🔔 *UPDATE SERVIS — LUTECH PADANG*`;

    const introGreeting = isReadyForPickup
      ? `Kabar gembira! Perbaikan unit *${deviceName}* Anda telah rampung dan sukses lolos pengujian Quality Control (QC). Unit kini telah *SIAP DIAMBIL* di workshop LUTECH Padang:`
      : `Berikut kabar perkembangan pengerjaan unit *${deviceName}* di *LUTECH Service & Solution Padang*:`;

    const closingMessage = isReadyForPickup
      ? `_Silakan datang ke workshop kami untuk pengambilan unit. Mohon tunjukkan nomor tiket atau nota servis ini kepada petugas kasir/teknisi._ 😊🙏`
      : `_Terima kasih atas kepercayaannya pada LUTECH Padang!_ 🙏`;

    const text = encodeURIComponent(
      `${headerTitle}\n` +
      `──────────────────────────\n` +
      `Halo Kak *${ticket.customerName}*,\n\n` +
      `${introGreeting}\n\n` +
      `📋 *DETAIL TIKET*\n` +
      `• *No. Tiket:* *${ticket.id}*\n` +
      queueLines +
      `• *Status:* *${statusText}*\n` +
      `• *Teknisi:* ${ticket.assignedTechnician || 'Tim Teknisi LUTECH'}\n` +
      `• *Catatan / Solusi:* ${note}\n` +
      financialLines +
      `\n──────────────────────────\n` +
      `🔍 *Pantau Foto Komponen, Progres & Nota Digital:*\n` +
      `👉 ${trackingUrl}\n\n` +
      `📍 *Workshop LUTECH Padang:*\n` +
      `Jl. Jayapura No. F19, Ulak Karang Sel., Padang Utara\n` +
      `📞 WhatsApp Workshop: 0858-0578-6626\n\n` +
      `${closingMessage}`
    );
    const cleanPhone = formatWhatsAppNumber(ticket.customerPhone);
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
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

  const handleDownloadProof = (proofUrl?: string, ticketId?: string) => {
    if (!proofUrl) return;
    try {
      const a = document.createElement('a');
      a.href = proofUrl;
      a.download = `Bukti_Transfer_${ticketId || 'LUTECH'}.jpg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch (e) {
      window.open(proofUrl, '_blank');
    }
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
            type="button"
            onClick={() => {
              if (window.confirm('Keluar dari sesi admin LUTECH?')) {
                onLogout();
              }
            }}
            className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/20 transition-colors cursor-pointer"
            title="Keluar Akun (Logout)"
          >
            <LogOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 cursor-pointer"
            title="Buka Menu"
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
        pendingActionCount={pendingActionCount}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onExitToWebsite={onExitToWebsite || (() => {})}
        onLogout={onLogout}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-[100dvh] bg-neutral-100 dark:bg-neutral-950 overflow-y-auto">
        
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
                  {activeTab === 'inquiries' && 'Order Proyek Lutech IoT & Lutech Code'}
                  {activeTab === 'analytics' && 'Grafik & Analitik Performa Bisnis'}
                  {activeTab === 'commissions' && 'Sistem Pembagian Jasa & Hak Teknisi'}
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
              <span>+ Intake Unit</span>
            </button>

            <button
              onClick={() => setIsQuickCashModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              title="Catat kas masuk cepat (termaplastik, pasta, atau jasa kilat meja tanpa tiket)"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>+ Kas Masuk Cepat</span>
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
        <div className="p-4 sm:p-6 lg:p-8 pb-28 md:pb-8 space-y-6 flex-1">

          {/* Metric Cards (shown on dashboard and tickets tabs) */}
          {(activeTab === 'dashboard' || activeTab === 'tickets') && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              {isTechnician ? (
                <>
                  {/* Card 1: Hak Komisi Pribadi Teknisi */}
                  <div 
                    onClick={() => setActiveTab('commissions')}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-blue-500/30 hover:border-blue-500/60 shadow-sm space-y-2 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-bold text-blue-600 dark:text-blue-400">Hak Komisi Saya</span>
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-500 group-hover:scale-105 transition-transform">
                        <Award className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-blue-600 dark:text-blue-400 font-mono">
                      Rp {myTotalCommission.toLocaleString('id-ID')}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span>Dari {myHandledTickets.length} tiket penanganan Anda</span>
                    </div>
                  </div>

                  {/* Card 2: Sedang Dikerjakan Saya */}
                  <div 
                    onClick={() => {
                      setTechnicianFilter(techName);
                      setStatusFilter('all');
                      setActiveTab('tickets');
                    }}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-amber-500/30 hover:border-amber-500/60 shadow-sm space-y-2 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Sedang Dikerjakan</span>
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500 group-hover:scale-105 transition-transform">
                        <Clock className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-amber-600 dark:text-amber-400 font-mono">
                      {myActiveTicketsCount} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Unit yang Anda pegang saat ini
                    </p>
                  </div>

                  {/* Card 3: Unit Sukses Selesai Saya */}
                  <div 
                    onClick={() => {
                      setTechnicianFilter(techName);
                      setStatusFilter('completed');
                      setActiveTab('tickets');
                    }}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-emerald-500/30 hover:border-emerald-500/60 shadow-sm space-y-2 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">Unit Selesai Saya</span>
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500 group-hover:scale-105 transition-transform">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-emerald-600 dark:text-emerald-400 font-mono">
                      {myCompletedTicketsCount} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Sukses selesai & komisi valid
                    </p>
                  </div>

                  {/* Card 4: Antrian Tiket Baru Belum Ditugaskan */}
                  <div 
                    onClick={() => {
                      setTechnicianFilter('all');
                      setStatusFilter('pending');
                      setActiveTab('tickets');
                    }}
                    className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-purple-500/30 hover:border-purple-500/60 shadow-sm space-y-2 cursor-pointer transition-all group"
                  >
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-bold text-purple-600 dark:text-purple-400">Antrian Masuk</span>
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-500 group-hover:scale-105 transition-transform">
                        <Laptop className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-purple-600 dark:text-purple-400 font-mono">
                      {unassignedTicketsCount} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                    </p>
                    <p className="text-[11px] text-purple-500 dark:text-purple-400 font-semibold flex items-center gap-1">
                      <span>Siap diambil teknisi &rarr;</span>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  {/* Total Omset (Owner & Super Admin Only) */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-medium">Total Omset Lunas</span>
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                        <DollarSign className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-amber-600 dark:text-amber-400 font-mono">
                      Rp {totalRevenue.toLocaleString('id-ID')}
                    </p>
                    <div className="flex items-center gap-1 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
                      <span className="truncate">Laba: <strong className="text-neutral-800 dark:text-neutral-200 font-mono">Rp {netProfit.toLocaleString('id-ID')}</strong></span>
                    </div>
                  </div>

                  {/* Active Repairs */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-medium">Sedang Dikerjakan</span>
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                        <Clock className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-amber-600 dark:text-amber-400 font-mono">
                      {activeServices} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      {readyPickup} unit siap diambil customer
                    </p>
                  </div>

                  {/* Completed Services */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-medium">Unit Sukses Selesai</span>
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-500">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-emerald-600 dark:text-emerald-400 font-mono">
                      {completedServices} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Unit</span>
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Kepuasan customer 99.4%
                    </p>
                  </div>

                  {/* Active Technicians */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 shadow-sm space-y-2">
                    <div className="flex items-center justify-between text-neutral-500 dark:text-neutral-400">
                      <span className="text-xs font-medium">Teknisi Bertugas</span>
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                        <Users className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="font-heading font-extrabold text-lg sm:text-2xl text-amber-600 dark:text-amber-400 font-mono">
                      {availableTechnicians.length} <span className="text-xs text-neutral-500 dark:text-neutral-400 font-normal">Orang</span>
                    </p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                      Staf / Teknisi terdaftar di sistem
                    </p>
                  </div>
                </>
              )}
            </div>
          )}


          {/* TAB 0: DASHBOARD EXECUTIVE OVERVIEW */}
          {activeTab === 'dashboard' && (
            <div className="space-y-4 sm:space-y-6">
              
              {/* ZONA 1: OPERASIONAL CEPAT */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {/* 1. Intake Unit Baru (Both Admin & Tech) */}
                <div
                  onClick={() => setIsWalkInModalOpen(true)}
                  className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-neutral-900 border border-amber-500/30 hover:border-amber-500/60 transition-all group cursor-pointer flex items-center justify-between shadow-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-500 text-black flex items-center justify-center font-bold shadow-md group-hover:scale-105 transition-transform shrink-0">
                      <Plus className="w-5 h-5 stroke-[2.5]" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-heading font-bold text-xs sm:text-sm text-neutral-900 dark:text-white group-hover:text-amber-500 transition-colors">
                          Intake Unit Servis Baru
                        </h4>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-500 font-semibold border border-amber-500/30">
                          Walk-In
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                        Pendaftaran laptop/PC masuk, keluhan & cetak tanda terima
                      </p>
                    </div>
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-amber-500 group-hover:translate-x-1 transition-transform pl-2">
                    <span>Buka</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>

                {/* 2. Kartu Kedua (Ambil Tiket untuk Teknisi, Kas Cepat untuk Admin) */}
                {isTechnician ? (
                  <div
                    onClick={() => {
                      setTechnicianFilter('all');
                      setStatusFilter('pending');
                      setActiveTab('tickets');
                    }}
                    className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 via-purple-500/5 to-neutral-900 border border-purple-500/30 hover:border-purple-500/60 transition-all group cursor-pointer flex items-center justify-between shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold shadow-md group-hover:scale-105 transition-transform shrink-0">
                        <Laptop className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-heading font-bold text-xs sm:text-sm text-neutral-900 dark:text-white group-hover:text-purple-400 transition-colors">
                            Ambil Tiket Servis
                          </h4>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-400 font-semibold border border-purple-500/30">
                            {unassignedTicketsCount} Menunggu
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          Pilih unit dari antrean masuk yang belum diambil teknisi
                        </p>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-purple-400 group-hover:translate-x-1 transition-transform pl-2">
                      <span>Lihat Antrean</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => setIsQuickCashModalOpen(true)}
                    className="p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-neutral-900 border border-emerald-500/30 hover:border-emerald-500/60 transition-all group cursor-pointer flex items-center justify-between shadow-xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500 text-black flex items-center justify-center font-bold shadow-md group-hover:scale-105 transition-transform shrink-0">
                        <DollarSign className="w-5 h-5 stroke-[2.5]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-heading font-bold text-xs sm:text-sm text-neutral-900 dark:text-white group-hover:text-emerald-400 transition-colors">
                            Kas Masuk Cepat
                          </h4>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 font-semibold border border-emerald-500/30">
                            Non-Tiket
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">
                          Bayar termaplastik Rp 20rb, pasta thermal, atau jasa kilat meja
                        </p>
                      </div>
                    </div>
                    <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-emerald-400 group-hover:translate-x-1 transition-transform pl-2">
                      <span>Catat</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                )}
              </div>

              {/* ZONA 2: NAVIGASI MODUL WORKSHOP */}
              <div className="space-y-2">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                    {isTechnician ? 'Menu Kerja Teknisi' : 'Navigasi Modul Workshop'}
                  </span>
                  <span className="text-[10px] text-neutral-500">
                    {isTechnician ? '4 Modul Utama Operasional' : '8 Modul Sistem Lengkap'}
                  </span>
                </div>

                {isTechnician ? (
                  /* Grid 4 Modul Khusus Teknisi */
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                    {/* Modul 1: Tiket Servis */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:scale-105 transition-transform">
                        <Laptop className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-amber-500 transition-colors">
                          Tiket Servis
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          {myActiveTicketsCount} Aktif Saya
                        </span>
                      </div>
                    </button>

                    {/* Modul 2: Komisi Saya */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('commissions')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-blue-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 border border-blue-500/20 group-hover:scale-105 transition-transform">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-blue-400 transition-colors">
                          Komisi Saya
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate font-mono">
                          Rp {myTotalCommission.toLocaleString('id-ID')}
                        </span>
                      </div>
                    </button>

                    {/* Modul 3: Katalog Layanan (Acuan Biaya / Estimasi) */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('services')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:scale-105 transition-transform">
                        <Wrench className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-amber-500 transition-colors">
                          Katalog Layanan
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Acuan Biaya Servis
                        </span>
                      </div>
                    </button>

                    {/* Modul 4: Portofolio Media / Reels */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('portfolios')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-pink-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0 border border-pink-500/20 group-hover:scale-105 transition-transform">
                        <Instagram className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-pink-400 transition-colors">
                          Portofolio
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Dokumentasi Unit
                        </span>
                      </div>
                    </button>
                  </div>
                ) : (
                  /* Grid 8 Modul Lengkap untuk Super Admin / Owner */
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                    {/* Modul 1: Tiket Servis */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:scale-105 transition-transform">
                        <Laptop className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-amber-500 transition-colors">
                          Tiket Servis
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          {tickets.length} Tiket Terdata
                        </span>
                      </div>
                    </button>

                    {/* Modul 2: Kas & Pembayaran */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('payments')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-emerald-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 border border-emerald-500/20 group-hover:scale-105 transition-transform">
                        <CreditCard className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-emerald-400 transition-colors">
                          Kas & Bayar
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Riwayat Pembukuan
                        </span>
                      </div>
                    </button>

                    {/* Modul 3: Komisi Teknisi */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('commissions')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-blue-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center shrink-0 border border-blue-500/20 group-hover:scale-105 transition-transform">
                        <Users className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-blue-400 transition-colors">
                          Komisi Teknisi
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Alokasi & Bagi Hasil
                        </span>
                      </div>
                    </button>

                    {/* Modul 4: Katalog Layanan */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('services')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0 border border-amber-500/20 group-hover:scale-105 transition-transform">
                        <Wrench className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-amber-500 transition-colors">
                          Layanan
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Katalog Tarif Servis
                        </span>
                      </div>
                    </button>

                    {/* Modul 5: Portofolio Media */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('portfolios')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-pink-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-pink-500/10 text-pink-500 flex items-center justify-center shrink-0 border border-pink-500/20 group-hover:scale-105 transition-transform">
                        <Instagram className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-pink-400 transition-colors">
                          Portofolio
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Reels & Dokumentasi
                        </span>
                      </div>
                    </button>

                    {/* Modul 6: FAQ */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('faq')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-purple-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-500 flex items-center justify-center shrink-0 border border-purple-500/20 group-hover:scale-105 transition-transform">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-purple-400 transition-colors">
                          FAQ Bantuan
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Tanya Jawab Pelanggan
                        </span>
                      </div>
                    </button>

                    {/* Modul 7: Cetak Laporan Keuangan */}
                    <button
                      type="button"
                      onClick={() => setIsPrintModalOpen(true)}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-cyan-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-500 flex items-center justify-center shrink-0 border border-cyan-500/20 group-hover:scale-105 transition-transform">
                        <FileText className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-cyan-400 transition-colors">
                          Cetak Laporan
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Laporan Resmi Bengkel
                        </span>
                      </div>
                    </button>

                    {/* Modul 8: Pengaturan Bisnis */}
                    <button
                      type="button"
                      onClick={() => setActiveTab('settings')}
                      className="p-3 rounded-xl bg-white dark:bg-neutral-900 hover:bg-neutral-50 dark:hover:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer flex items-center gap-3 shadow-xs"
                    >
                      <div className="w-8 h-8 rounded-lg bg-neutral-100 dark:bg-neutral-800 text-neutral-400 flex items-center justify-center shrink-0 border border-neutral-200 dark:border-neutral-700 group-hover:scale-105 transition-transform">
                        <Settings className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="font-bold text-xs text-neutral-900 dark:text-white block truncate group-hover:text-amber-500 transition-colors">
                          Pengaturan
                        </span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block truncate">
                          Bank, QRIS & Staf
                        </span>
                      </div>
                    </button>
                  </div>
                )}
              </div>

              {/* Financial Summary & Categories & Pipeline Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
                
                {/* Financial Summary */}
                {/* Financial Summary (Owner & Super Admin Only) */}
                {!isTechnician && (
                  <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 space-y-4 shadow-sm">
                    <h3 className="font-heading font-bold text-sm sm:text-base text-neutral-900 dark:text-white flex items-center gap-2">
                      <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                      <span>Rincian Pembukuan Kas</span>
                    </h3>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-neutral-500 dark:text-neutral-400">Total Pendapatan Kotor:</span>
                        <span className="font-mono font-bold text-amber-600 dark:text-amber-400">Rp {totalRevenue.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-neutral-500 dark:text-neutral-400">Belanja Sparepart/Modal:</span>
                        <span className="font-mono font-bold text-neutral-500 dark:text-neutral-400">- Rp {totalSparepartCost.toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                        <span className="font-semibold text-neutral-900 dark:text-white">Laba Bersih:</span>
                        <span className="font-mono font-extrabold text-base text-amber-600 dark:text-amber-400">Rp {netProfit.toLocaleString('id-ID')}</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="font-bold text-amber-600 dark:text-amber-500">Kalkulasi otomatis</span> dari tiket servis lunas (QRIS / Tunai / Transfer).
                    </div>
                  </div>
                )}

                {/* Service Volume & Pipeline Breakdown */}
                <div className={`p-4 sm:p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 space-y-4 shadow-sm ${
                  isTechnician ? 'lg:col-span-3' : 'lg:col-span-2'
                }`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-bold text-sm sm:text-base text-neutral-900 dark:text-white flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                      <span>Distribusi Kategori Servis</span>
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('tickets')}
                      className="text-xs text-amber-600 dark:text-amber-400 hover:underline font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Semua ({tickets.length})</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
                    {[
                      { label: 'Laptop', count: activeTickets.filter(t => t.category === 'laptop').length, color: 'text-amber-600 dark:text-amber-400' },
                      { label: 'PC Desktop', count: activeTickets.filter(t => t.category === 'pc_desktop').length, color: 'text-amber-600 dark:text-amber-400' },
                      { label: 'Rakit PC', count: activeTickets.filter(t => t.category === 'pc_assembly').length, color: 'text-neutral-800 dark:text-neutral-200' },
                      { label: 'Konsultasi', count: activeTickets.filter(t => t.category === 'consultation').length, color: 'text-amber-500' },
                    ].map((item, idx) => (
                      <div key={idx} className="p-3 sm:p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-center space-y-1">
                        <span className="text-[11px] text-neutral-500 dark:text-neutral-400">{item.label}</span>
                        <p className={`font-heading font-extrabold text-2xl ${item.color} font-mono`}>
                          {item.count}
                        </p>
                        <span className="text-[10px] text-neutral-500">Unit</span>
                      </div>
                    ))}
                  </div>

                  {/* Status Pipeline Tracker */}
                  <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
                    <span className="text-xs font-semibold text-neutral-900 dark:text-white">Pipeline Status Pengerjaan</span>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex justify-between">
                        <span className="text-amber-600 dark:text-amber-400 font-medium">Antrean:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{activeTickets.filter(t => t.status === 'pending').length}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex justify-between">
                        <span className="text-amber-500 font-medium">Dikerjakan:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{activeTickets.filter(t => t.status === 'repairing').length}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex justify-between">
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">Siap Ambil:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{readyPickup}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 flex justify-between">
                        <span className="text-neutral-500 dark:text-neutral-400 font-medium">Selesai:</span>
                        <span className="font-mono font-bold text-neutral-900 dark:text-white">{completedServices}</span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              {/* Recent Active Tickets Preview */}
              <div className="p-4 sm:p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-heading font-bold text-sm sm:text-base text-neutral-900 dark:text-white">
                      Antrian Servis Aktif Terbaru
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Pantau perkembangan unit yang sedang ditangani teknisi.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('tickets')}
                    className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 font-semibold text-xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    <span>Semua</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-2">
                  {tickets.slice(0, 5).map((t) => (
                    <div key={t.id} className="p-3 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono font-bold text-xs text-amber-600 dark:text-amber-400 shrink-0">{t.id}</span>
                          <span className="text-xs font-bold text-neutral-900 dark:text-white truncate">{t.customerName}</span>
                        </div>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">{t.deviceBrand} {t.deviceModel} — {t.issueDescription}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] px-2.5 py-1 rounded-full font-bold border capitalize ${
                          t.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border-amber-500/30' :
                          t.status === 'repairing' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                          t.status === 'ready_for_pickup' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' :
                          t.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30' :
                          'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border-neutral-300 dark:border-neutral-700'
                        }`}>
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
                          className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold cursor-pointer"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Performance & Business Analytics */}
              <div className="pt-2">
                <AnalyticsCharts tickets={tickets} />
              </div>

            </div>
          )}


          {/* Tab 1: Tickets Table & Management */}
          {activeTab === 'tickets' && (
        <div className="space-y-4">

          {/* Quick Status Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar -mx-1 px-1">
            {[
              { label: 'Semua', value: 'all', count: tickets.filter(t => !t.isDeleted).length },
              { label: 'Antrean', value: 'pending', count: tickets.filter(t => !t.isDeleted && t.status === 'pending').length },
              { label: 'Diagnosa', value: 'diagnosing', count: tickets.filter(t => !t.isDeleted && t.status === 'diagnosing').length },
              { label: 'Dikerjakan', value: 'repairing', count: tickets.filter(t => !t.isDeleted && t.status === 'repairing').length },
              { label: 'Testing', value: 'testing', count: tickets.filter(t => !t.isDeleted && t.status === 'testing').length },
              { label: 'Siap Diambil', value: 'ready_for_pickup', count: tickets.filter(t => !t.isDeleted && t.status === 'ready_for_pickup').length },
              { label: 'Selesai', value: 'completed', count: tickets.filter(t => !t.isDeleted && t.status === 'completed').length },
              { label: 'Dibatalkan', value: 'cancelled', count: tickets.filter(t => !t.isDeleted && t.status === 'cancelled').length },
            ].map(pill => (
              <button
                key={pill.value}
                type="button"
                onClick={() => setStatusFilter(pill.value)}
                className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  statusFilter === pill.value
                    ? 'bg-amber-500 text-neutral-950 border-amber-400 shadow-md shadow-amber-900/30'
                    : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-amber-500/50 hover:text-neutral-200'
                }`}
              >
                {pill.label}
                {pill.count > 0 && (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    statusFilter === pill.value ? 'bg-neutral-950/30 text-neutral-950' : 'bg-neutral-800 text-neutral-400'
                  }`}>{pill.count}</span>
                )}
              </button>
            ))}
          </div>

          {/* Controls Bar: Search + Tech Filter + Walk-In Button + View Toggle */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">

            <div className="flex flex-1 gap-2">
              {/* Search Input */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Cari ID, customer, WA, unit..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white placeholder:text-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Technician Filter */}
              <select
                value={technicianFilter}
                onChange={(e) => setTechnicianFilter(e.target.value)}
                className="hidden sm:block px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-neutral-200 focus:outline-none focus:border-amber-500 shrink-0"
              >
                <option value="all">Semua Teknisi</option>
                {availableTechnicians.map((t) => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </select>

              {/* View Toggle */}
              <div className="flex rounded-xl border border-neutral-800 overflow-hidden shrink-0">
                <button
                  type="button"
                  onClick={() => setTicketViewLayout('cards')}
                  title="Tampilan Kartu"
                  className={`p-2.5 transition-colors ${ticketViewLayout === 'cards' ? 'bg-amber-500 text-neutral-950' : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200'}`}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTicketViewLayout('table')}
                  title="Tampilan Tabel"
                  className={`p-2.5 transition-colors ${ticketViewLayout === 'table' ? 'bg-amber-500 text-neutral-950' : 'bg-neutral-900 text-neutral-400 hover:text-neutral-200'}`}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Walk-In Button */}
            <button
              onClick={() => setIsWalkInModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20 transition-all shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>+ Walk-In Servis</span>
            </button>
          </div>

          {/* Technician Filter (mobile, shown below search bar) */}
          <div className="sm:hidden">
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

          {filteredTickets.length === 0 ? (
            <div className="py-16 text-center text-neutral-500 text-sm bg-neutral-900 rounded-2xl border border-neutral-800">
              Tidak ada tiket yang sesuai filter.
            </div>
          ) : ticketViewLayout === 'cards' ? (

            /* ===== CARD VIEW ===== */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredTickets.map((ticket) => {
                const statusConfig: Record<string, { bg: string; text: string; border: string; label: string }> = {
                  pending:         { bg: 'bg-amber-500/10',   text: 'text-amber-400',   border: 'border-amber-500/30',   label: 'Antrean' },
                  diagnosing:      { bg: 'bg-blue-500/10',    text: 'text-blue-400',    border: 'border-blue-500/30',    label: 'Diagnosa' },
                  waiting_approval:{ bg: 'bg-orange-500/10',  text: 'text-orange-400',  border: 'border-orange-500/30',  label: 'Tunggu Persetujuan' },
                  repairing:       { bg: 'bg-amber-500/10',   text: 'text-amber-500',   border: 'border-amber-500/30',   label: 'Dikerjakan' },
                  testing:         { bg: 'bg-purple-500/10',  text: 'text-purple-400',  border: 'border-purple-500/30',  label: 'Testing QC' },
                  ready_for_pickup:{ bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30', label: 'Siap Diambil' },
                  completed:       { bg: 'bg-emerald-500/10', text: 'text-emerald-500', border: 'border-emerald-500/30', label: 'Selesai' },
                  cancelled:       { bg: 'bg-neutral-800',    text: 'text-neutral-400', border: 'border-neutral-700',    label: 'Dibatalkan' },
                };
                const sc = statusConfig[ticket.status] ?? statusConfig['pending'];

                return (
                  <div
                    key={ticket.id}
                    className="flex flex-col gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 transition-all shadow-sm"
                  >
                    {/* Card Header: ID + Status */}
                    {(() => {
                      const qInfo = calculateQueueInfo(ticket, tickets, safeCompany.dailyCapacity || 2);
                      return (
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-amber-500 text-xs">{ticket.id}</span>
                              {qInfo.isActive && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-black bg-amber-500 text-neutral-950">
                                  #{qInfo.queueNumber}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-neutral-500">{ticket.createdAt}</div>
                          </div>
                          <div className="text-right flex flex-col items-end gap-1">
                            <span className={`shrink-0 inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border ${sc.bg} ${sc.text} ${sc.border}`}>
                              {sc.label}
                            </span>
                            {qInfo.isActive && (
                              <span className="text-[9px] text-amber-400 font-medium">
                                Est: {qInfo.estimatedDateFormatted.split(',')[0]}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Customer Info */}
                    <div>
                      <div className="font-bold text-white text-sm truncate">{ticket.customerName}</div>
                      <div className="flex items-center gap-1 text-xs text-neutral-400">
                        <Phone className="w-3 h-3 text-amber-500 shrink-0" />
                        <span>{ticket.customerPhone}</span>
                      </div>
                    </div>

                    {/* Device & Issue */}
                    <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800">
                      <div className="font-semibold text-neutral-200 text-xs truncate">{ticket.deviceBrand} {ticket.deviceModel}</div>
                      <p className="text-[11px] text-neutral-500 line-clamp-2 mt-0.5">{ticket.issueDescription}</p>
                    </div>

                    {/* Technician + Billing */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1 text-neutral-400 truncate">
                        <UserCheck className="w-3 h-3 text-amber-500 shrink-0" />
                        <span className="truncate">{ticket.assignedTechnician || 'Belum di-assign'}</span>
                      </span>
                      <div className="text-right shrink-0 ml-2">
                        <div className="font-mono font-bold text-white text-xs">Rp {(ticket.totalFee || 0).toLocaleString('id-ID')}</div>
                        <div className={`text-[10px] font-bold ${ticket.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-orange-400'}`}>
                          {ticket.paymentStatus === 'paid' ? '● LUNAS' : '○ BELUM BAYAR'}
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons Row */}
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-neutral-800">
                      <button
                        onClick={() => handleOpenEdit(ticket)}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Update Status
                      </button>
                      <button
                        onClick={() => window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank')}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs transition-colors border border-neutral-700"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        Cetak Nota
                      </button>
                      <button
                        onClick={() => sendWhatsAppUpdate(ticket)}
                        className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 text-emerald-400 font-bold text-xs transition-colors border border-emerald-500/30"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </button>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setViewingDetailTicket(ticket)}
                          title="Lihat Detail"
                          className="flex-1 flex items-center justify-center gap-1 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Detail
                        </button>
                        {ticket.isDeleted ? (
                          <button
                            onClick={() => handleRestoreTicket(ticket)}
                            title="Pulihkan"
                            className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors"
                          >
                            <RefreshCcw className="w-3.5 h-3.5" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handleSoftDeleteTicket(ticket)}
                            title="Hapus"
                            className="p-2.5 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

          ) : (

            /* ===== TABLE VIEW ===== */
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
                    {filteredTickets.map((ticket) => {
                      const qInfo = calculateQueueInfo(ticket, tickets, safeCompany.dailyCapacity || 2);
                      const statusColor = {
                        pending: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
                        diagnosing: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
                        waiting_approval: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
                        repairing: 'bg-amber-500/10 text-amber-500 border-amber-500/30',
                        testing: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
                        ready_for_pickup: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
                        completed: 'bg-emerald-500/10 text-emerald-500 border-emerald-500/30',
                        cancelled: 'bg-neutral-800 text-neutral-400 border-neutral-700',
                      }[ticket.status] ?? 'bg-neutral-800 text-neutral-400 border-neutral-700';

                      return (
                        <tr key={ticket.id} className="hover:bg-neutral-800/40 transition-colors">
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span className="font-mono font-bold text-amber-500">{ticket.id}</span>
                              {qInfo.isActive && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-black bg-amber-500 text-neutral-950" title={`Antrean ke-${qInfo.queueNumber} (${qInfo.aheadCount} unit di depan)`}>
                                  #{qInfo.queueNumber}
                                </span>
                              )}
                            </div>
                            <span className="text-[10px] text-neutral-500">{ticket.createdAt}</span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-white">{ticket.customerName}</div>
                            <div className="flex items-center gap-1 text-[11px] text-neutral-400">
                              <Phone className="w-3 h-3 text-amber-500" />
                              <span>{ticket.customerPhone}</span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <div className="font-semibold text-neutral-200 truncate">{ticket.deviceBrand} {ticket.deviceModel}</div>
                            <p className="text-[11px] text-neutral-400 truncate">{ticket.issueDescription}</p>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-300">
                              <UserCheck className="w-3 h-3 text-amber-500" />
                              {ticket.assignedTechnician || 'Belum di-assign'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold border capitalize ${statusColor}`}>
                              {ticket.status.replace(/_/g, ' ')}
                            </span>
                            {qInfo.isActive && (
                              <div className="text-[10px] text-amber-400/90 font-medium mt-0.5">
                                Est: {qInfo.estimatedDateFormatted.split(',')[0]}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-neutral-200">Rp {(ticket.totalFee || 0).toLocaleString('id-ID')}</div>
                            <span className={`inline-block text-[10px] font-bold ${ticket.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-orange-400'}`}>
                              {ticket.paymentStatus === 'paid' ? '● LUNAS' : '○ BELUM BAYAR'}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 whitespace-nowrap text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button onClick={() => handleOpenEdit(ticket)} title="Update Status & Biaya" className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/30 transition-colors">
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => convertTicketToPortfolio(ticket)} title="Jadikan Portofolio" className="p-1.5 rounded-lg bg-pink-500/10 text-pink-400 hover:bg-pink-500/20 border border-pink-500/30 transition-colors">
                                <Instagram className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => sendWhatsAppUpdate(ticket)} title="Kirim Update WA" className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors">
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank')} title="Cetak Nota" className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:bg-neutral-700 transition-colors">
                                <Printer className="w-3.5 h-3.5" />
                              </button>
                              <button onClick={() => setViewingDetailTicket(ticket)} title="Detail" className="p-1.5 rounded-lg bg-neutral-800 text-neutral-300 hover:text-white hover:bg-neutral-700 transition-colors">
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              {ticket.isDeleted ? (
                                <>
                                  <button onClick={() => handleRestoreTicket(ticket)} title="Pulihkan" className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 border border-emerald-500/30 transition-colors">
                                    <RefreshCcw className="w-3.5 h-3.5" />
                                  </button>
                                  <button onClick={() => handleHardDeleteTicket(ticket)} title="Hapus Permanen" className="p-1.5 rounded-lg bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/30 transition-colors">
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              ) : (
                                <button onClick={() => handleSoftDeleteTicket(ticket)} title="Pindah ke Sampah" className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/30 transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

          )}

        </div>
      )}

      {/* Tab: Analitik & Visualisasi Grafik Performa Bisnis */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <AnalyticsCharts tickets={tickets} />
        </div>
      )}

      {/* Tab: Sistem Pembagian Jasa & Hak Teknisi */}
      {activeTab === 'commissions' && (
        <div className="space-y-6">
          <TechnicianCommissionTab
            tickets={tickets}
            staffUsers={staffList}
            companyInfo={safeCompany}
            currentStaffUser={currentStaffUser}
          />
        </div>
      )}

      {/* Tab: Riwayat Transaksi & Pembukuan Kas (Super Admin / Owner Only) */}
      {activeTab === 'payments' && !isTechnician && (
        <PaymentHistoryTab 
          tickets={tickets} 
          directTransactions={directTransactions}
          onOpenQuickCashModal={() => setIsQuickCashModalOpen(true)}
          onDeleteDirectTransaction={handleDeleteDirectTransaction}
        />
      )}

      {/* Tab: Project Inquiries (Lutech IoT & Lutech Code Orders) */}
      {activeTab === 'inquiries' && (
        <ProjectInquiriesTab />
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
                    <div className="relative aspect-[4/3] rounded-xl bg-black overflow-hidden border border-neutral-800 group">
                      {(() => {
                        const isVideo = item.mediaType === 'video' || isVideoUrl(item.mediaUrl) || isVideoUrl(item.thumbnailUrl) || isVideoUrl(item.afterImageUrl);
                        const videoSrc = isVideoUrl(item.mediaUrl) ? item.mediaUrl : (isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : (item.mediaType === 'video' ? item.mediaUrl : '')));
                        const posterImg = !isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (!isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : undefined);

                        if (isVideo && videoSrc) {
                          return (
                            <div className="relative w-full h-full bg-black">
                              <video
                                src={videoSrc}
                                poster={posterImg}
                                muted
                                playsInline
                                preload="metadata"
                                loop
                                className="w-full h-full object-cover"
                                onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                                onMouseLeave={(e) => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
                              />
                              <div className="absolute inset-0 bg-black/20 flex items-center justify-center pointer-events-none group-hover:opacity-0 transition-opacity">
                                <div className="w-9 h-9 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center shadow-lg">
                                  <Play className="w-4 h-4 fill-neutral-950 ml-0.5" />
                                </div>
                              </div>
                              <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-pink-600/90 text-white border border-pink-500/50 shadow-sm flex items-center gap-1 pointer-events-none">
                                <Play className="w-2.5 h-2.5 fill-current" />
                                <span>Reels Video</span>
                              </span>
                            </div>
                          );
                        }

                        const imgSrc = item.thumbnailUrl || item.afterImageUrl || item.mediaUrl;
                        if (imgSrc) {
                          return (
                            <img
                              src={imgSrc}
                              alt={item.title}
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop';
                              }}
                              className="w-full h-full object-cover"
                            />
                          );
                        }

                        return (
                          <div className="w-full h-full flex items-center justify-center text-neutral-600 bg-neutral-950">
                            <Image className="w-8 h-8" />
                          </div>
                        );
                      })()}
                      <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-black/80 text-amber-400 border border-neutral-700 pointer-events-none z-10">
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

                  {/* Media Format Selector: Foto vs Video */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl bg-neutral-950 border border-neutral-800">
                    <div>
                      <span className="text-white font-bold block text-xs">Format Media Konten:</span>
                      <span className="text-[10px] text-neutral-400">Pilih apakah konten berupa galeri foto servis atau video Reels</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-neutral-900 p-1 rounded-lg border border-neutral-800">
                      <button
                        type="button"
                        onClick={() => setPortMediaType('image')}
                        className={`px-3 py-1.5 rounded-md font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                          portMediaType === 'image'
                            ? 'bg-amber-500 text-neutral-950 shadow-xs'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        <span>📷 Foto Galeri</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPortMediaType('video')}
                        className={`px-3 py-1.5 rounded-md font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
                          portMediaType === 'video'
                            ? 'bg-pink-500 text-white shadow-xs'
                            : 'text-neutral-400 hover:text-white'
                        }`}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>🎥 Video Reels</span>
                      </button>
                    </div>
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

                  {/* Video Upload Section for Video Portfolios */}
                  {portMediaType === 'video' && (
                    <div className="p-3.5 rounded-xl bg-neutral-950 border border-pink-500/40 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-pink-400 font-bold flex items-center gap-1.5 text-xs">
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>File Video Pengerjaan Servis (MP4 / WebM / MOV):</span>
                        </label>
                        <span className="text-[10px] text-neutral-400">Maks. 100MB</span>
                      </div>

                      {portMediaUrl && isVideoUrl(portMediaUrl) ? (
                        <div className="relative aspect-video rounded-xl overflow-hidden border border-neutral-800 bg-black group max-h-56 mx-auto">
                          <video
                            src={portMediaUrl}
                            controls
                            playsInline
                            className="w-full h-full object-contain"
                          />
                          <button
                            type="button"
                            onClick={() => setPortMediaUrl('')}
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                            title="Hapus Video"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <label className="flex flex-col items-center justify-center p-4 rounded-xl border border-dashed border-pink-500/40 hover:border-pink-500 bg-neutral-900/50 cursor-pointer text-center transition-colors">
                            <Upload className="w-5 h-5 text-pink-400 mb-1" />
                            <span className="text-xs font-semibold text-white">Upload File Video Dari Laptop / HP</span>
                            <span className="text-[10px] text-neutral-400 mt-0.5">Mendukung MP4, WebM, MOV langsung tampil di portofolio</span>
                            <input
                              type="file"
                              accept="video/mp4,video/webm,video/quicktime,video/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleMediaFileUpload(
                                    file,
                                    (uploadedUrl) => {
                                      setPortMediaUrl(uploadedUrl);
                                      if (!portThumbnailUrl) setPortThumbnailUrl(uploadedUrl);
                                      setPortfolioVideoProgress({ loading: false, percent: 100, message: 'Video berhasil diunggah!' });
                                    },
                                    (errMsg) => {
                                      alert(errMsg);
                                      setPortfolioVideoProgress({ loading: false, percent: 0, message: '' });
                                    },
                                    (isLoading, percent, message) => {
                                      setPortfolioVideoProgress({ loading: isLoading, percent, message });
                                    }
                                  );
                                }
                              }}
                            />
                          </label>

                          {portfolioVideoProgress.loading && (
                            <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800 space-y-1">
                              <div className="flex items-center justify-between text-[11px] text-neutral-300">
                                <span>{portfolioVideoProgress.message}</span>
                                <span className="font-bold text-pink-400">{portfolioVideoProgress.percent}%</span>
                              </div>
                              <div className="w-full bg-neutral-800 rounded-full h-1.5 overflow-hidden">
                                <div 
                                  className="bg-pink-500 h-full transition-all duration-200" 
                                  style={{ width: `${portfolioVideoProgress.percent}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="space-y-1">
                        <span className="text-[10px] text-neutral-400 block">Atau tempel URL video langsung (MP4, YouTube, atau Google Drive):</span>
                        <input
                          type="text"
                          placeholder="https://... atau /uploads/..."
                          value={portMediaUrl}
                          onChange={(e) => {
                            setPortMediaUrl(e.target.value);
                            if (!portThumbnailUrl && isVideoUrl(e.target.value)) setPortThumbnailUrl(e.target.value);
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-pink-500 font-mono"
                        />
                      </div>
                    </div>
                  )}

                  {/* Photos Section: Before, After & Thumbnail */}
                  <div className="space-y-2 pt-2 border-t border-neutral-800">
                    <span className="font-bold text-neutral-300 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-amber-500" />
                      <span>Dokumentasi Foto / Cover Portofolio:</span>
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {/* Before Photo */}
                      <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                        <span className="text-[10px] font-bold text-amber-500 uppercase block">1. Foto Kondisi Awal</span>
                        {portBeforeImageUrl ? (
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group bg-black">
                            {isVideoUrl(portBeforeImageUrl) ? (
                              <video src={portBeforeImageUrl} controls playsInline className="w-full h-full object-cover" />
                            ) : (
                              <img src={portBeforeImageUrl} alt="Kondisi Awal" className="w-full h-full object-cover" />
                            )}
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
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group bg-black">
                            {isVideoUrl(portAfterImageUrl) ? (
                              <video src={portAfterImageUrl} controls playsInline className="w-full h-full object-cover" />
                            ) : (
                              <img src={portAfterImageUrl} alt="Hasil Akhir" className="w-full h-full object-cover" />
                            )}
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
                          <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group bg-black">
                            {isVideoUrl(portThumbnailUrl) ? (
                              <video src={portThumbnailUrl} controls playsInline className="w-full h-full object-cover" />
                            ) : (
                              <img src={portThumbnailUrl} alt="Thumbnail Utama" className="w-full h-full object-cover" />
                            )}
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
                              accept="image/*,video/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  if (file.type.startsWith('video/')) {
                                    handleMediaFileUpload(
                                      file,
                                      (url) => setPortThumbnailUrl(url),
                                      (err) => alert(err)
                                    );
                                  } else {
                                    compressImageFile(file, (base64) => setPortThumbnailUrl(base64));
                                  }
                                }
                              }}
                            />
                          </label>
                        )}
                        <input
                          type="text"
                          placeholder="URL Foto / Video Thumbnail..."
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

              {/* Workshop Queue & Daily Capacity Settings */}
              <div className="pt-2 border-t border-neutral-800 space-y-2">
                <span className="font-bold text-amber-500 flex items-center gap-1.5">
                  <ListOrdered className="w-4 h-4" />
                  <span>Kapasitas Pengerjaan & Estimasi Antrean:</span>
                </span>
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">
                      Kapasitas Servis per Hari (Unit Laptop/PC Selesai)
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="number"
                        min="1"
                        max="20"
                        value={tempCompanyInfo.dailyCapacity ?? 2}
                        onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, dailyCapacity: Math.max(1, parseInt(e.target.value) || 1) })}
                        className="w-28 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white font-mono font-bold text-sm focus:outline-none focus:border-amber-500"
                      />
                      <span className="text-xs text-neutral-400 font-semibold">Unit / Hari Kerja</span>
                    </div>
                    <p className="text-[11px] text-neutral-500">
                      Rata-rata jumlah laptop yang sanggup diselesaikan teknisi dalam 1 hari. Nilai ini otomatis dipakai sistem untuk menghitung nomor urut antrean, sisa unit di depan, dan estimasi tanggal selesai untuk pelanggan di web lacak tiket & pesan WhatsApp.
                    </p>
                  </div>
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

              {/* QRIS Status Toggle (Bekukan Sementara / Aktifkan) */}
              <div className="p-4 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <QrCode className="w-4 h-4 text-amber-500" />
                      <span className="font-bold text-xs sm:text-sm text-white">Status Pembayaran QRIS Pelanggan:</span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                        tempCompanyInfo.enableQris 
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}>
                        {tempCompanyInfo.enableQris ? '● AKTIF (Bisa Di-scan)' : '❄ DIBEKUKAN SEMENTARA'}
                      </span>
                    </div>
                    <p className="text-[11px] text-neutral-400">
                      {tempCompanyInfo.enableQris 
                        ? 'QRIS aktif di web. Pelanggan dapat scan barcode QRIS langsung untuk membayar.' 
                        : 'QRIS dinonaktifkan sementara dari web pelanggan untuk kemudahan kasir fisik. File barcode tetap tersimpan aman.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={async () => {
                      const nextState = !tempCompanyInfo.enableQris;
                      setTempCompanyInfo(prev => ({ ...prev, enableQris: nextState }));
                      await FirebaseService.updateCompanyInfo({ enableQris: nextState });
                      const current = StorageService.getCompanyInfo();
                      StorageService.saveCompanyInfo({ ...current, enableQris: nextState });
                      onRefreshData();
                    }}
                    className={`px-3.5 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0 ${
                      tempCompanyInfo.enableQris 
                        ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/40' 
                        : 'bg-emerald-500 hover:bg-emerald-400 text-neutral-950 shadow-md active:scale-95'
                    }`}
                  >
                    {tempCompanyInfo.enableQris ? (
                      <>
                        <span>❄ Bekukan QRIS Sementara</span>
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                        <span>Aktifkan QRIS Sekarang</span>
                      </>
                    )}
                  </button>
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

            {/* Quick Access to Password & Staff Management */}
            <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="font-heading font-bold text-sm text-white flex items-center gap-2">
                    <KeyRound className="w-4 h-4 text-amber-500" />
                    <span>Keamanan & Kata Sandi Akun Admin</span>
                  </h4>
                  <p className="text-xs text-neutral-400 mt-0.5">
                    Ubah kata sandi login admin atau kelola kredensial akun staf workshop.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsSubTab('staff')}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
                >
                  <Users className="w-4 h-4" />
                  <span>Buka Manajemen Staf & Sandi</span>
                </button>
              </div>
            </div>
          </div>
        </div>
        )}
      </div>
      )}

      {/* Walk-In POS Modal (Intake Servis Pelanggan Datang) */}
      <WalkInTicketModal
        isOpen={isWalkInModalOpen}
        onClose={() => setIsWalkInModalOpen(false)}
        technicians={availableTechnicians as any}
        companyInfo={safeCompany}
        currentStaffUser={currentStaffUser}
        onSuccess={(_newTicket) => {
          onRefreshData();
        }}
      />

      {/* Quick Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 touch-pan-y">
          <div className="relative w-full max-w-3xl sm:max-w-4xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-neutral-800 bg-neutral-950 shrink-0">
              <div>
                <h3 className="font-heading font-bold text-white text-sm sm:text-base">
                  Update Tiket: <span className="text-amber-500 font-mono">{editingTicket.id}</span>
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

            {/* Tab Switcher */}
            <div className="flex border-b border-neutral-800 bg-neutral-950 shrink-0">
              {([
                { key: 'status', label: 'Status & Log', icon: Edit3 },
                { key: 'device', label: 'Unit & Akses', icon: Laptop },
                { key: 'billing', label: 'Biaya & Bayar', icon: DollarSign },
                { key: 'photos', label: 'Foto Fisik', icon: Camera },
              ] as { key: 'status' | 'device' | 'billing' | 'photos'; label: string; icon: React.ElementType }[]).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setEditModalTab(tab.key)}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-xs font-bold border-b-2 transition-colors ${
                    editModalTab === tab.key
                      ? 'border-amber-500 text-amber-500 bg-amber-500/5'
                      : 'border-transparent text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  <tab.icon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>

            {/* Modal Body — Tab Content */}
            <div className="p-5 sm:p-6 space-y-4 overflow-y-auto overscroll-contain flex-1 touch-pan-y text-xs">

              {/* ── TAB 1: STATUS & LOG ── */}
              {editModalTab === 'status' && (
                <div className="space-y-4">
                  {/* Interactive Status Selector Pills Grid */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-neutral-300 font-medium">
                        Status Pengerjaan <span className="text-amber-500 font-normal">(Pilih 1-Klik)</span>
                      </label>
                      <span className="text-[10px] text-neutral-400 capitalize">
                        Aktif: <strong className="text-amber-400">{editStatus.replace(/_/g, ' ')}</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {([
                        { num: '1', value: 'pending', label: 'Antrean', desc: 'Unit baru masuk', activeColor: 'border-amber-500 bg-amber-500/15 text-amber-400', dot: 'bg-amber-400' },
                        { num: '2', value: 'diagnosing', label: 'Diagnosa', desc: 'Analisa kerusakan', activeColor: 'border-blue-500 bg-blue-500/15 text-blue-400', dot: 'bg-blue-400' },
                        { num: '3', value: 'waiting_approval', label: 'Konfirmasi Biaya', desc: 'Tunggu persetujuan', activeColor: 'border-orange-500 bg-orange-500/15 text-orange-400', dot: 'bg-orange-400' },
                        { num: '4', value: 'repairing', label: 'Dikerjakan', desc: 'Eksekusi perbaikan', activeColor: 'border-yellow-500 bg-yellow-500/15 text-yellow-400', dot: 'bg-yellow-400' },
                        { num: '5', value: 'testing', label: 'Quality Test', desc: 'Running test QC', activeColor: 'border-purple-500 bg-purple-500/15 text-purple-400', dot: 'bg-purple-400' },
                        { num: '6', value: 'ready_for_pickup', label: 'Siap Diambil', desc: 'Unit siap diambil/antar', activeColor: 'border-emerald-500 bg-emerald-500/15 text-emerald-400', dot: 'bg-emerald-400' },
                        { num: '7', value: 'completed', label: 'Selesai & Lunas', desc: 'Tuntas diserahkan', activeColor: 'border-emerald-500 bg-emerald-600/20 text-emerald-300', dot: 'bg-emerald-300' },
                        { num: '8', value: 'cancelled', label: 'Dibatalkan', desc: 'Batal servis', activeColor: 'border-red-500 bg-red-500/15 text-red-400', dot: 'bg-red-400' },
                      ] as { num: string; value: TicketStatus; label: string; desc: string; activeColor: string; dot: string }[]).map((st) => {
                        const isSelected = editStatus === st.value;
                        return (
                          <button
                            key={st.value}
                            type="button"
                            onClick={() => {
                              setEditStatus(st.value);
                              // Auto enable WA notify for ready_for_pickup, disable for other statuses to prevent spam
                              setNotifyCustomerWa(st.value === 'ready_for_pickup');
                            }}
                            className={`p-2 sm:p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between relative ${
                              isSelected
                                ? `${st.activeColor} ring-1 ring-amber-500/30 shadow-sm scale-[1.01]`
                                : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700 hover:text-neutral-200'
                            }`}
                          >
                            <div className="flex items-center justify-between w-full">
                              <span className="flex items-center gap-1.5 font-bold text-xs">
                                <span className={`w-4 h-4 rounded-full text-[10px] flex items-center justify-center font-mono font-bold ${
                                  isSelected ? 'bg-current text-neutral-950' : 'bg-neutral-800 text-neutral-400'
                                }`}>
                                  {st.num}
                                </span>
                                <span>{st.label}</span>
                              </span>
                              <span className={`w-2 h-2 rounded-full ${isSelected ? st.dot : 'bg-neutral-800'}`} />
                            </div>
                            <span className="text-[10px] opacity-70 mt-1 pl-5.5 leading-tight">{st.desc}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* WhatsApp Notification Preference Toggle */}
                  <div className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    notifyCustomerWa
                      ? 'bg-emerald-500/10 border-emerald-500/30 ring-1 ring-emerald-500/15'
                      : 'bg-neutral-950 border-neutral-800'
                  }`}>
                    <label className="flex items-start sm:items-center gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={notifyCustomerWa}
                        onChange={(e) => setNotifyCustomerWa(e.target.checked)}
                        className="w-4 h-4 mt-0.5 sm:mt-0 rounded text-amber-500 focus:ring-amber-400 bg-neutral-900 border-neutral-700 cursor-pointer"
                      />
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-neutral-200">
                            Kirim Notifikasi WhatsApp Otomatis ke Pelanggan saat Disimpan
                          </span>
                          {editStatus === 'ready_for_pickup' && (
                            <span className="text-[10px] font-extrabold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                              UNIT SIAP DIAMBIL
                            </span>
                          )}
                        </div>
                        <span className="text-[11px] text-neutral-400 block mt-0.5">
                          {editStatus === 'ready_for_pickup' 
                            ? 'Otomatis diaktifkan agar pelanggan langsung tahu unitnya telah selesai & siap diambil.'
                            : 'Dinonaktifkan agar tidak spam chat WhatsApp ke pelanggan setiap kali ada perubahan status. Anda tetap bisa kirim manual kapan saja lewat tombol "Kirim WA".'}
                        </span>
                      </div>
                    </label>
                    <div className="shrink-0 self-end sm:self-center">
                      {notifyCustomerWa ? (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                          Kirim Otomatis (n8n/WA)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-neutral-900 text-neutral-400 border border-neutral-800">
                          Mode Senyap (Tanpa Spam)
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Technician Selector synced with real staff */}
                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-neutral-300 font-medium">Teknisi Penanggung Jawab</label>
                      {currentStaffUser && editTechnician !== currentStaffUser.name && (
                        <button
                          type="button"
                          onClick={() => setEditTechnician(currentStaffUser.name)}
                          className="text-[11px] text-amber-500 hover:underline cursor-pointer"
                        >
                          + Tugaskan ke Saya ({currentStaffUser.name})
                        </button>
                      )}
                    </div>
                    <select
                      value={editTechnician}
                      onChange={(e) => setEditTechnician(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="">-- Pilih Akun Staf / Teknisi --</option>
                      {availableTechnicians.map((t) => (
                        <option key={t.id} value={t.name}>{t.name} ({t.role})</option>
                      ))}
                    </select>
                  </div>

                  {/* Estimasi Waktu Selesai (Target Resmi Teknisi) */}
                  <div className="space-y-2 p-3 rounded-xl bg-neutral-950 border border-amber-500/30">
                    <div className="flex items-center justify-between">
                      <label className="text-amber-400 font-bold flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-amber-500" />
                        <span>Estimasi Waktu Selesai (Target Teknisi)</span>
                      </label>
                      <span className="text-[10px] text-neutral-400">Tampil resmi di pelacak customer</span>
                    </div>

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={editEstimatedCompletion}
                        onChange={(e) => setEditEstimatedCompletion(e.target.value)}
                        placeholder="Contoh: Jumat, 25 Sep 2026 atau 2-3 Hari Kerja"
                        className="flex-1 px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs font-semibold"
                      />
                      {editEstimatedCompletion && (
                        <button
                          type="button"
                          onClick={() => setEditEstimatedCompletion('')}
                          className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white text-[11px] transition-colors cursor-pointer"
                          title="Hapus / Reset Estimasi"
                        >
                          Reset
                        </button>
                      )}
                    </div>

                    {/* Quick Preset Buttons */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                      <span className="text-[10px] text-neutral-500 mr-0.5">Pilih Cepat:</span>
                      {[
                        'Hari Ini (Prioritas)',
                        'Besok Sore',
                        '2-3 Hari Kerja',
                        '3-5 Hari (Tunggu Sparepart)',
                        'Menunggu Persetujuan Biaya'
                      ].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setEditEstimatedCompletion(preset)}
                          className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 hover:border-amber-500/50 text-[10px] text-neutral-300 hover:text-amber-400 transition-colors cursor-pointer"
                        >
                          {preset}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Diagnosis & Solution */}
                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Hasil Diagnosa & Solusi / Tindakan Teknisi</label>
                    <textarea
                      rows={3}
                      value={editDiagnosis}
                      onChange={(e) => setEditDiagnosis(e.target.value)}
                      placeholder="Contoh: Reball chipset VGA, Install Windows 11 Pro 64-bit + Driver Resmi, Ganti pasta thermal Arctic MX-4. Catatan ini langsung tampil di halaman pelacak pelanggan."
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 resize-none text-xs"
                    />
                  </div>

                  {/* Replaced Components */}
                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Komponen / Sparepart Diganti <span className="text-neutral-500">(pisahkan koma)</span></label>
                    <input
                      type="text"
                      value={editReplacedComponents}
                      onChange={(e) => setEditReplacedComponents(e.target.value)}
                      placeholder="Contoh: IC PWM Controller, 2x MOSFET Nikos, Thermal Paste Arctic MX-4"
                      className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Add Progress Log Step */}
                  <div className="pt-2 border-t border-neutral-800 space-y-2">
                    <label className="block text-amber-500 font-bold">
                      + Catatan Log Progres Baru <span className="text-neutral-500 font-normal">(tampil di tracker pelanggan)</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Nama Teknisi"
                        value={newProgressTech}
                        onChange={(e) => setNewProgressTech(e.target.value)}
                        className="px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                      <input
                        type="text"
                        placeholder="Deskripsi langkah (misal: IC diganti & solder ulang)..."
                        value={newProgressNote}
                        onChange={(e) => setNewProgressNote(e.target.value)}
                        className="sm:col-span-2 px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB: DATA UNIT, PELANGGAN & AKSES ── */}
              {editModalTab === 'device' && (
                <div className="space-y-4">
                  {/* Data Pelanggan */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                    <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <User className="w-4 h-4 text-amber-500" />
                      <span>Data Pelanggan</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-neutral-400">Nama Pelanggan *</label>
                        <input
                          type="text"
                          value={editCustomerName}
                          onChange={(e) => setEditCustomerName(e.target.value)}
                          placeholder="Nama Pelanggan"
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-neutral-400">Nomor WhatsApp *</label>
                        <input
                          type="text"
                          value={editCustomerPhone}
                          onChange={(e) => setEditCustomerPhone(e.target.value)}
                          placeholder="08xxxxxxxxxx"
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="block text-neutral-400">Alamat Pelanggan</label>
                      <input
                        type="text"
                        value={editCustomerAddress}
                        onChange={(e) => setEditCustomerAddress(e.target.value)}
                        placeholder="Alamat / Area di Padang"
                        className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                      />
                    </div>
                  </div>

                  {/* Data Perangkat */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                    <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <Laptop className="w-4 h-4 text-amber-500" />
                      <span>Identitas Perangkat & Spesifikasi</span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="block text-neutral-400">Tipe Perangkat</label>
                        <select
                          value={editDeviceType}
                          onChange={(e) => setEditDeviceType(e.target.value as DeviceType)}
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                        >
                          <option value="laptop">Laptop / Notebook</option>
                          <option value="pc">PC Desktop / Tower</option>
                          <option value="custom_pc">Rakit PC Gaming</option>
                          <option value="other">Lainnya / AIO / Printer</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-neutral-400">Merk / Brand *</label>
                        <input
                          type="text"
                          value={editDeviceBrand}
                          onChange={(e) => setEditDeviceBrand(e.target.value)}
                          placeholder="Asus, Lenovo, Acer, Apple, HP..."
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-neutral-400">Seri / Model Lengkap *</label>
                        <input
                          type="text"
                          value={editDeviceModel}
                          onChange={(e) => setEditDeviceModel(e.target.value)}
                          placeholder="ROG Strix G15, ThinkPad X280, dll."
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="block text-neutral-400">Nomor Seri / Serial Number (SN)</label>
                        <input
                          type="text"
                          value={editDeviceSerial}
                          onChange={(e) => setEditDeviceSerial(e.target.value)}
                          placeholder="Contoh: SN-88291X / -"
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-neutral-400 flex items-center gap-1">
                          <Cpu className="w-3.5 h-3.5 text-amber-500" />
                          <span>Spesifikasi Hardware (Processor, RAM, SSD/HDD, GPU)</span>
                        </label>
                        <input
                          type="text"
                          value={editDeviceSpecs}
                          onChange={(e) => setEditDeviceSpecs(e.target.value)}
                          placeholder="Contoh: Core i5-1135G7, RAM 16GB, SSD 512GB, RTX 3050"
                          className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Keamanan & PIN Password */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                    <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <Key className="w-4 h-4 text-amber-500" />
                      <span>Keamanan Unit (PIN / Password Login Windows / Mac / BIOS)</span>
                    </h4>
                    <div className="space-y-1">
                      <label className="block text-neutral-400">PIN / Password Unit (Untuk QC Testing)</label>
                      <input
                        type="text"
                        value={editDevicePassword}
                        onChange={(e) => setEditDevicePassword(e.target.value)}
                        placeholder="Contoh: 123456 / luthfi2026 / (kosongkan jika tidak ada)"
                        className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                      />
                      <p className="text-[11px] text-neutral-500">
                        PIN ini digunakan teknisi untuk login saat stress test, cek layar, audio, keyboard, dan software setelah perbaikan.
                      </p>
                    </div>
                  </div>

                  {/* Kelengkapan Unit */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                    <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                      <Package className="w-4 h-4 text-amber-500" />
                      <span>Kelengkapan Unit yang Ditinggal Pelanggan</span>
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {['Unit Utama', 'Charger / Adaptor', 'Tas Laptop', 'Mouse / Aksesoris', 'Box / Dus', 'Kabel Power'].map((acc) => {
                        const isSelected = editAccessories.includes(acc);
                        return (
                          <button
                            type="button"
                            key={acc}
                            onClick={() => {
                              if (isSelected) {
                                setEditAccessories(editAccessories.filter(a => a !== acc));
                              } else {
                                setEditAccessories([...editAccessories, acc]);
                              }
                            }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                                : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:border-neutral-700'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {acc}
                          </button>
                        );
                      })}
                      {editAccessories.filter(a => !['Unit Utama', 'Charger / Adaptor', 'Tas Laptop', 'Mouse / Aksesoris', 'Box / Dus', 'Kabel Power'].includes(a)).map(customAcc => (
                        <span
                          key={customAcc}
                          className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center gap-1"
                        >
                          ✓ {customAcc}
                          <button
                            type="button"
                            onClick={() => setEditAccessories(editAccessories.filter(a => a !== customAcc))}
                            className="hover:text-red-400 ml-1 text-xs cursor-pointer font-bold"
                            title="Hapus"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 pt-1">
                      <input
                        type="text"
                        placeholder="+ Tambah aksesoris lain (contoh: Harddisk, Flashdisk, Stylus)"
                        value={editCustomAcc}
                        onChange={(e) => setEditCustomAcc(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            const clean = editCustomAcc.trim();
                            if (clean && !editAccessories.includes(clean)) {
                              setEditAccessories([...editAccessories, clean]);
                              setEditCustomAcc('');
                            }
                          }
                        }}
                        className="flex-1 px-3 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-xs text-white focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const clean = editCustomAcc.trim();
                          if (clean && !editAccessories.includes(clean)) {
                            setEditAccessories([...editAccessories, clean]);
                            setEditCustomAcc('');
                          }
                        }}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold cursor-pointer shrink-0"
                      >
                        + Tambah
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ── TAB 2: BIAYA & BAYAR ── */}
              {editModalTab === 'billing' && (
                <div className="space-y-4">
                  {/* 1. Itemized Spareparts & Components Manager */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                          <Layers className="w-4 h-4 text-amber-500" />
                          <span>Daftar Komponen & Suku Cadang (Sparepart Diganti / Dibeli)</span>
                        </h4>
                        <p className="text-[11px] text-neutral-400">
                          Rincikan setiap komponen yang dibeli & dipasang agar tercetak jelas pada nota servis & rincian pelanggan.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleAddRepairItem}
                        className="px-3 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-xs font-bold flex items-center gap-1 self-start sm:self-auto transition-all cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[3]" />
                        <span>+ Tambah Komponen</span>
                      </button>
                    </div>

                    {/* Table / List of items */}
                    {editRepairItems.length === 0 ? (
                      <div className="p-4 rounded-lg bg-neutral-900 border border-neutral-800/80 text-center space-y-2">
                        <p className="text-xs text-neutral-400 italic">
                          Belum ada komponen sparepart yang ditambahkan (servis murni jasa atau belum ada part).
                        </p>
                        <button
                          type="button"
                          onClick={handleAddRepairItem}
                          className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>+ Tambah Komponen Pertama</span>
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {editRepairItems.map((item, idx) => {
                          const qty = item.quantity && item.quantity > 1 ? item.quantity : 1;
                          const sub = (Number(item.cost) || 0) * qty;

                          return (
                            <div
                              key={item.id || idx}
                              className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
                                item.isPaid
                                  ? 'bg-neutral-900/90 border-emerald-500/30 ring-1 ring-emerald-500/10'
                                  : 'bg-neutral-900/90 border-neutral-800'
                              }`}
                            >
                              {/* Baris 1: Header Komponen, Kategori, & Hapus */}
                              <div className="flex items-center gap-2">
                                <span className="w-6 h-6 rounded-lg bg-neutral-800 text-amber-500 flex items-center justify-center font-mono font-bold text-xs shrink-0 border border-neutral-700">
                                  #{idx + 1}
                                </span>

                                {/* Nama Komponen / Sparepart */}
                                <div className="flex-1 min-w-0">
                                  <input
                                    type="text"
                                    placeholder="Nama Komponen (misal: Motherboard Foxconn H61, RAM DDR3 4GB, SSD 512GB)..."
                                    value={item.name}
                                    onChange={(e) => handleUpdateRepairItem(idx, 'name', e.target.value)}
                                    className="w-full px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-white text-xs font-semibold placeholder:text-neutral-600 focus:outline-none focus:border-amber-500"
                                  />
                                </div>

                                {/* Kategori */}
                                <div className="w-28 sm:w-32 shrink-0">
                                  <select
                                    value={item.category || 'sparepart'}
                                    onChange={(e) => handleUpdateRepairItem(idx, 'category', e.target.value as any)}
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-300 text-xs focus:outline-none focus:border-amber-500 cursor-pointer"
                                  >
                                    <option value="sparepart">⚙️ Sparepart</option>
                                    <option value="consumable">🧪 Bahan (Termaplastik/Pasta)</option>
                                    <option value="labor">🛠️ Jasa Khusus</option>
                                    <option value="software">💾 Software/OS</option>
                                  </select>
                                </div>

                                {/* Tombol Hapus */}
                                <button
                                  type="button"
                                  onClick={() => handleRemoveRepairItem(idx)}
                                  className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all shrink-0 cursor-pointer"
                                  title="Hapus Komponen"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              {/* Baris 2: Qty, Harga Satuan, Garansi, & Status Pembayaran */}
                              <div className="grid grid-cols-2 sm:grid-cols-12 gap-2.5 items-end pt-1 border-t border-neutral-800/60">
                                
                                {/* Qty */}
                                <div className="col-span-1 sm:col-span-2">
                                  <label className="text-[10px] text-neutral-400 font-medium block mb-1">Qty (Jumlah)</label>
                                  <input
                                    type="number"
                                    min="1"
                                    value={item.quantity || 1}
                                    onChange={(e) => handleUpdateRepairItem(idx, 'quantity', Math.max(1, parseInt(e.target.value) || 1))}
                                    className="w-full px-2 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-white text-xs text-center font-mono font-bold focus:outline-none focus:border-amber-500"
                                  />
                                </div>

                                {/* Harga Satuan */}
                                <div className="col-span-1 sm:col-span-3">
                                  <label className="text-[10px] text-neutral-400 font-medium block mb-1">Harga Satuan (Rp)</label>
                                  <RupiahInput
                                    value={item.cost}
                                    onChange={(val) => handleUpdateRepairItem(idx, 'cost', val)}
                                  />
                                </div>

                                {/* Garansi */}
                                <div className="col-span-2 sm:col-span-3">
                                  <label className="text-[10px] text-neutral-400 font-medium block mb-1">Masa Garansi</label>
                                  <input
                                    type="text"
                                    placeholder="misal: 2 Minggu Shopee"
                                    value={item.warranty || ''}
                                    onChange={(e) => handleUpdateRepairItem(idx, 'warranty', e.target.value)}
                                    className="w-full px-2.5 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-200 text-xs focus:outline-none focus:border-amber-500 placeholder:text-neutral-600"
                                  />
                                </div>

                                {/* Status Pembayaran Barang: Toggle Segmented */}
                                <div className="col-span-2 sm:col-span-4">
                                  <label className="text-[10px] text-neutral-400 font-medium block mb-1">Status Pembayaran Barang</label>
                                  <div className="grid grid-cols-2 gap-1 bg-neutral-950 p-1 rounded-lg border border-neutral-800">
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateRepairItem(idx, 'isPaid', false)}
                                      className={`px-2 py-1.5 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                                        !item.isPaid
                                          ? 'bg-amber-500 text-neutral-950 shadow-sm'
                                          : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                                      }`}
                                      title="Barang belum dibayar oleh customer (ditagihkan saat unit diambil)"
                                    >
                                      <Clock className="w-3 h-3 shrink-0" />
                                      <span>Belum Bayar</span>
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleUpdateRepairItem(idx, 'isPaid', true)}
                                      className={`px-2 py-1.5 rounded-md text-[11px] font-bold flex items-center justify-center gap-1 transition-all cursor-pointer ${
                                        item.isPaid
                                          ? 'bg-emerald-500 text-neutral-950 shadow-sm'
                                          : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-900'
                                      }`}
                                      title="Barang sudah dibayar customer / dibeli sendiri (TIDAK digabung ke tagihan sisa)"
                                    >
                                      <CheckCircle2 className="w-3 h-3 shrink-0" />
                                      <span>Sudah Bayar</span>
                                    </button>
                                  </div>
                                </div>

                              </div>

                              {/* Baris 3: Keterangan & Subtotal */}
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-1 px-1 text-[11px] gap-1 border-t border-neutral-800/40">
                                <div className="text-neutral-400">
                                  {item.isPaid ? (
                                    <span className="text-emerald-400 font-medium flex items-center gap-1">
                                      <Check className="w-3 h-3" />
                                      <span>Lunas / Beli Sendiri (Bebas tagihan saat unit diambil)</span>
                                    </span>
                                  ) : (
                                    <span className="text-amber-400 font-medium flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      <span>Ditalangi workshop (Akan ditagihkan saat pelunasan unit)</span>
                                    </span>
                                  )}
                                </div>
                                <div className="font-mono text-neutral-400 text-right">
                                  Subtotal: <strong className="text-amber-400 text-xs font-bold font-mono">Rp {sub.toLocaleString('id-ID')}</strong>
                                </div>
                              </div>

                            </div>
                          );
                        })}

                        {/* Subtotal Sparepart & Bahan info banner */}
                        {(() => {
                          const parts = editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart' || i.category === 'consumable');
                          const totalParts = parts.reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                          const paidParts = parts.filter(i => i.isPaid === true).reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                          const unpaidParts = Math.max(0, totalParts - paidParts);
                          return (
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center px-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-xs gap-2">
                              <span className="text-neutral-400 font-medium">Status Pembayaran Sparepart:</span>
                              <div className="flex items-center gap-3 flex-wrap">
                                <span className="text-emerald-400 font-medium">
                                  Sudah Dibayar: <strong className="font-mono font-bold text-white">Rp {paidParts.toLocaleString('id-ID')}</strong>
                                </span>
                                <span className="text-amber-400 font-medium">
                                  Belum Dibayar: <strong className="font-mono font-bold text-white">Rp {unpaidParts.toLocaleString('id-ID')}</strong>
                                </span>
                                <span className="text-neutral-400 font-medium border-l border-neutral-700 pl-3">
                                  Total Seluruh Part: <strong className="font-mono font-bold text-white">Rp {totalParts.toLocaleString('id-ID')}</strong>
                                </span>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </div>

                  {/* 2. Jasa Servis, Diskon & Kalkulasi Total */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-neutral-950 border border-neutral-800">
                    <div className="space-y-1">
                      <label className="block text-neutral-400 font-medium">Biaya Jasa Servis</label>
                      <RupiahInput 
                        value={editServiceFee} 
                        onChange={(val) => {
                          setEditServiceFee(val);
                          if (editCommissionAllocations.length > 0) {
                            const updated = editCommissionAllocations.map(a => {
                              const pct = typeof a.percentage === 'number' ? a.percentage : 0;
                              return {
                                ...a,
                                amount: Math.round((val * pct) / 100)
                              };
                            });
                            setEditCommissionAllocations(updated);
                            setEditTechnicianCommission(updated.reduce((sum, a) => sum + (Number(a.amount) || 0), 0));
                          } else {
                            if (editTechnicianCommission === 0 || editTechnicianCommission === Math.round(editServiceFee * 0.5)) {
                              setEditTechnicianCommission(Math.round(val * 0.5));
                            }
                          }
                        }} 
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-400 font-medium">Potongan / Diskon (Opsional)</label>
                      <RupiahInput 
                        value={editDiscount} 
                        onChange={(val) => setEditDiscount(val)} 
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-400 font-medium">Total Nilai Servis (Proyek)</label>
                      <div className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-amber-500 font-mono font-bold text-xs flex items-center relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-neutral-500 font-semibold text-xs">Rp</span>
                        </div>
                        {Math.max(0, (
                          (editRepairItems.length > 0
                            ? editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart').reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0)
                            : Number(editSparepartCost)) +
                          Number(editServiceFee) -
                          Number(editDiscount)
                        )).toLocaleString('id-ID')}
                      </div>
                    </div>
                  </div>

                  {/* 3. Pembayaran Uang Muka (DP) & Pelunasan */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-blue-500/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <h4 className="text-xs font-bold text-blue-400 flex items-center gap-1.5">
                          <DollarSign className="w-4 h-4 text-blue-400" />
                          <span>Status Uang Muka (DP) Jasa & Pelunasan</span>
                        </h4>
                        <p className="text-[11px] text-neutral-400">
                          Catat nominal DP / uang muka jasa yang dibayarkan customer. Barang yang sudah ditandai "Sudah Dibayar" di atas otomatis tidak digabung ke sisa tagihan.
                        </p>
                      </div>

                      {/* Quick Shortcut Buttons for DP */}
                      {(() => {
                        const allParts = editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart' || i.category === 'consumable');
                        const labor = Number(editServiceFee || 0);
                        const discount = Number(editDiscount || 0);
                        const effectiveLabor = Math.max(0, labor - discount);
                        const unpaidParts = allParts.filter(i => i.isPaid !== true).reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                        return (
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] text-neutral-500">Shortcut DP:</span>
                            <button
                              type="button"
                              onClick={() => {
                                setEditPaidAmount(effectiveLabor);
                                setEditPaymentStatus(unpaidParts === 0 ? 'paid' : 'down_payment');
                              }}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer"
                            >
                              Lunas Jasa
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditPaidAmount(75000);
                                setEditPaymentStatus('down_payment');
                              }}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-all cursor-pointer"
                            >
                              DP Rp 75.000
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditPaidAmount(0);
                                setEditPaymentStatus(unpaidParts === 0 && effectiveLabor === 0 ? 'paid' : 'unpaid');
                              }}
                              className="px-2 py-1 rounded-lg text-[10px] font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border border-neutral-700 transition-all cursor-pointer"
                            >
                              Reset DP (0)
                            </button>
                          </div>
                        );
                      })()}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label className="block text-[11px] text-neutral-300 font-semibold">
                          Nominal DP / Uang Muka Jasa Diterima (Rp)
                        </label>
                        <RupiahInput 
                          value={editPaidAmount} 
                          onChange={(val) => {
                            setEditPaidAmount(val);
                            const allParts = editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart' || i.category === 'consumable');
                            const unpaidParts = allParts.filter(i => i.isPaid !== true).reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                            const labor = Number(editServiceFee || 0);
                            const discount = Number(editDiscount || 0);
                            const remainingLabor = Math.max(0, labor - discount - val);
                            const totalRemaining = unpaidParts + remainingLabor;
                            if (totalRemaining === 0) {
                              setEditPaymentStatus('paid');
                            } else if (val > 0) {
                              setEditPaymentStatus('down_payment');
                            } else {
                              setEditPaymentStatus('unpaid');
                            }
                          }} 
                        />
                      </div>

                      {/* Realtime Sisa Tagihan Box */}
                      {(() => {
                        const allParts = editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart' || i.category === 'consumable');
                        const unpaidParts = allParts.filter(i => i.isPaid !== true).reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                        const paidParts = allParts.filter(i => i.isPaid === true).reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                        const labor = Number(editServiceFee || 0);
                        const discount = Number(editDiscount || 0);
                        const dpVal = Number(editPaidAmount || 0);
                        const remainingLabor = Math.max(0, labor - discount - dpVal);
                        const totalRemaining = unpaidParts + remainingLabor;
                        const totalCost = (allParts.length > 0 ? (unpaidParts + paidParts) : Number(editSparepartCost || 0)) + labor - discount;

                        return (
                          <div className={`p-3 rounded-xl border flex flex-col justify-between text-xs gap-1.5 ${
                            totalRemaining === 0 && totalCost > 0
                              ? 'bg-emerald-500/10 border-emerald-500/30'
                              : 'bg-neutral-900 border-neutral-800'
                          }`}>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] text-neutral-400">Sisa Jasa Servis:</span>
                              <span className="font-mono text-neutral-300 font-bold">
                                Rp {remainingLabor.toLocaleString('id-ID')}
                              </span>
                            </div>
                            {unpaidParts > 0 && (
                              <div className="flex items-center justify-between text-amber-400">
                                <span className="text-[10px]">Sparepart Belum Terbayar:</span>
                                <span className="font-mono font-bold">
                                  + Rp {unpaidParts.toLocaleString('id-ID')}
                                </span>
                              </div>
                            )}
                            <div className="pt-1 border-t border-neutral-700/60 flex items-center justify-between">
                              <div>
                                <span className="text-[10px] text-neutral-400 block font-semibold">Total Sisa yang Harus Dilunasi:</span>
                                <span className="text-[9px] text-neutral-500">
                                  {unpaidParts === 0 ? '(Tinggal sisa jasa saja)' : '(Sisa jasa + sparepart)'}
                                </span>
                              </div>
                              <span className={`font-mono font-black text-sm ${
                                totalRemaining === 0 && totalCost > 0 ? 'text-emerald-400' : 'text-amber-400'
                              }`}>
                                {totalRemaining === 0 && totalCost > 0 ? 'Rp 0 (LUNAS)' : `Rp ${totalRemaining.toLocaleString('id-ID')}`}
                              </span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Alokasi & Pembagian Komisi Jasa Servis */}
                  <div className="p-4 rounded-xl bg-neutral-950 border border-amber-500/30 space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-amber-500" />
                            <span>Alokasi & Pembagian Komisi Teknisi</span>
                          </h4>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold">
                            {editCommissionAllocations.length} Penerima
                          </span>
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          Bagi hasil jasa servis dari total <strong className="text-white font-mono">Rp {Number(editServiceFee).toLocaleString('id-ID')}</strong> (bisa pilih nama staf, peran, porsi %, atau nominal kustom)
                        </p>
                      </div>

                      {/* Shortcut Preset Buttons & Add Button */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] text-neutral-500">Preset:</span>
                        <button
                          type="button"
                          onClick={() => handleApplyCommissionPreset('50-50')}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 transition-all cursor-pointer"
                          title="50% Teknisi, 50% Kas Toko"
                        >
                          50% / 50%
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyCommissionPreset('60-40')}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 transition-all cursor-pointer"
                          title="60% Teknisi, 40% Kas Toko"
                        >
                          60% / 40%
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyCommissionPreset('40-60')}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-300 border border-neutral-700 transition-all cursor-pointer"
                          title="40% Teknisi, 60% Kas Toko"
                        >
                          40% / 60%
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApplyCommissionPreset('100-0')}
                          className="px-2 py-1 rounded-lg text-[10px] font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-400 border border-neutral-700 transition-all cursor-pointer"
                          title="100% Hak Teknisi"
                        >
                          100%
                        </button>
                        {editCommissionAllocations.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleApplyCommissionPreset('split-equal')}
                            className="px-2 py-1 rounded-lg text-[10px] font-bold bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 border border-blue-500/30 transition-all cursor-pointer"
                            title="Bagi rata porsi ke seluruh penerima komisi"
                          >
                            Bagi Rata
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleAddCommissionAllocation}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-500 hover:bg-amber-600 text-black flex items-center gap-1 transition-all cursor-pointer shadow-xs ml-auto sm:ml-1"
                        >
                          <Plus className="w-3 h-3" />
                          <span>Tambah Orang</span>
                        </button>
                      </div>
                    </div>

                    {/* Daftar Alokasi Komisi */}
                    <div className="space-y-2.5">
                      {editCommissionAllocations.length === 0 ? (
                        <div className="p-4 rounded-xl border border-dashed border-neutral-800 text-center space-y-2">
                          <p className="text-xs text-neutral-400">Belum ada alokasi komisi teknisi untuk tiket ini.</p>
                          <button
                            type="button"
                            onClick={handleAddCommissionAllocation}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 hover:bg-amber-500/30 transition cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Tambah Teknisi Penerima Komisi
                          </button>
                        </div>
                      ) : (
                        editCommissionAllocations.map((alloc, idx) => (
                          <div 
                            key={alloc.id || idx}
                            className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700/80 transition-all space-y-2.5"
                          >
                            {/* Row 1: Pilih Orang, Peran, dan Tombol Hapus */}
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                              {/* Teknisi Name Select */}
                              <div className="sm:col-span-6 space-y-1">
                                <label className="text-[10px] text-neutral-400 font-semibold flex items-center gap-1">
                                  <User className="w-3 h-3 text-amber-400" />
                                  <span>Nama Staf / Teknisi #{idx + 1}</span>
                                </label>
                                <select
                                  value={alloc.technicianName}
                                  onChange={(e) => handleUpdateCommissionAllocation(idx, 'technicianName', e.target.value)}
                                  className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-neutral-950 border border-neutral-800 text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
                                >
                                  {availableTechnicians.map(t => (
                                    <option key={t.id || t.name} value={t.name}>
                                      {t.name} ({t.role || 'Staf'})
                                    </option>
                                  ))}
                                  {/* Fallback jika nama teknisi ada di tiket tapi tidak terdaftar di availableTechnicians */}
                                  {alloc.technicianName && !availableTechnicians.some(t => t.name === alloc.technicianName) && (
                                    <option value={alloc.technicianName}>
                                      {alloc.technicianName}
                                    </option>
                                  )}
                                </select>
                              </div>

                              {/* Role / Peran */}
                              <div className="sm:col-span-5 space-y-1">
                                <label className="text-[10px] text-neutral-400 font-semibold flex items-center gap-1">
                                  <Wrench className="w-3 h-3 text-neutral-400" />
                                  <span>Tugas / Peran</span>
                                </label>
                                <input
                                  type="text"
                                  value={alloc.role || ''}
                                  onChange={(e) => handleUpdateCommissionAllocation(idx, 'role', e.target.value)}
                                  placeholder="Contoh: Teknisi Utama, Asisten, Analisa"
                                  list={`roles-list-${idx}`}
                                  className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-200 focus:outline-none focus:border-amber-500 placeholder-neutral-600"
                                />
                                <datalist id={`roles-list-${idx}`}>
                                  <option value="Teknisi Utama" />
                                  <option value="Asisten Servis" />
                                  <option value="Analisa Hardware" />
                                  <option value="Perbaikan Software" />
                                  <option value="Quality Control" />
                                </datalist>
                              </div>

                              {/* Remove Button */}
                              <div className="sm:col-span-1 flex justify-end items-end sm:pt-4">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveCommissionAllocation(idx)}
                                  className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
                                  title="Hapus penerima komisi ini"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Row 2: Persentase (%), Quick Chips, dan Nominal Rupiah */}
                            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1 border-t border-neutral-800/60 items-center">
                              {/* Percentage (%) Input & Quick Chips */}
                              <div className="sm:col-span-6 space-y-1">
                                <div className="flex items-center justify-between">
                                  <label className="text-[10px] text-neutral-400 font-semibold">
                                    Porsi Komisi (%)
                                  </label>
                                  <div className="flex items-center gap-1">
                                    {[50, 40, 30, 25, 20].map(pct => (
                                      <button
                                        key={pct}
                                        type="button"
                                        onClick={() => handleUpdateCommissionAllocation(idx, 'percentage', pct)}
                                        className={`px-1.5 py-0.5 rounded text-[9px] font-bold border transition cursor-pointer ${
                                          alloc.percentage === pct 
                                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40' 
                                            : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                                        }`}
                                      >
                                        {pct}%
                                      </button>
                                    ))}
                                  </div>
                                </div>
                                <div className="relative">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    value={alloc.percentage ?? ''}
                                    onChange={(e) => handleUpdateCommissionAllocation(idx, 'percentage', Number(e.target.value))}
                                    placeholder="0"
                                    className="w-full px-2.5 py-1.5 pr-7 text-xs font-mono font-bold rounded-lg bg-neutral-950 border border-neutral-800 text-amber-400 focus:outline-none focus:border-amber-500"
                                  />
                                  <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-500 text-xs font-bold pointer-events-none">
                                    %
                                  </span>
                                </div>
                              </div>

                              {/* Rupiah Amount Input */}
                              <div className="sm:col-span-6 space-y-1">
                                <label className="text-[10px] text-neutral-400 font-semibold block">
                                  Nominal Hak Komisi (Rp)
                                </label>
                                <RupiahInput
                                  value={alloc.amount || 0}
                                  onChange={(val) => handleUpdateCommissionAllocation(idx, 'amount', val)}
                                />
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Realtime Summary Card: Total Komisi & Laba Bersih Toko */}
                    {(() => {
                      const totalComm = editCommissionAllocations.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
                      const srvFee = Number(editServiceFee || 0);
                      const storeProfit = Math.max(0, srvFee - totalComm);
                      const totalPct = srvFee > 0 ? Math.round((totalComm / srvFee) * 100) : 0;
                      const storePct = srvFee > 0 ? Math.max(0, 100 - totalPct) : 0;
                      const isOver = totalComm > srvFee;

                      return (
                        <div className={`p-3 rounded-xl border space-y-2 text-xs ${
                          isOver 
                            ? 'bg-red-500/10 border-red-500/40' 
                            : 'bg-neutral-900 border-neutral-800'
                        }`}>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <div className="space-y-0.5">
                              <span className="text-[10px] text-neutral-400 block font-medium">
                                Total Komisi Dibagikan ({editCommissionAllocations.length} Orang):
                              </span>
                              <div className="flex items-baseline gap-1.5">
                                <span className={`font-mono font-black text-sm ${isOver ? 'text-red-400' : 'text-amber-400'}`}>
                                  Rp {totalComm.toLocaleString('id-ID')}
                                </span>
                                <span className="text-[10px] text-neutral-400 font-bold">
                                  ({totalPct}%)
                                </span>
                              </div>
                            </div>

                            <div className="space-y-0.5 sm:text-right">
                              <span className="text-[10px] text-neutral-400 block font-medium">
                                Sisa Laba Bersih Kas Toko (Workshop):
                              </span>
                              <div className="flex items-baseline sm:justify-end gap-1.5">
                                <span className="font-mono font-black text-sm text-emerald-400">
                                  Rp {storeProfit.toLocaleString('id-ID')}
                                </span>
                                <span className="text-[10px] text-neutral-400 font-bold">
                                  ({storePct}%)
                                </span>
                              </div>
                            </div>
                          </div>

                          {isOver && (
                            <div className="pt-2 border-t border-red-500/20 text-[11px] text-red-400 flex items-center gap-1 font-medium">
                              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                              <span>Perhatian: Total komisi melebihi biaya jasa servis (Selisih -Rp {(totalComm - srvFee).toLocaleString('id-ID')})</span>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>

                  {/* Quick Cashier Action: Terima Tunai di Meja Kasir */}
                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-emerald-500/10 via-emerald-500/5 to-neutral-900 border border-emerald-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
                    <div>
                      <div className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-emerald-400" />
                        <span>Kasir Meja Servis (Terima Tunai / Cash)</span>
                      </div>
                      <p className="text-[11px] text-neutral-400 mt-0.5">
                        Klik tombol ini jika pelanggan membayar langsung dengan uang fisik di meja kasir workshop.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const calculatedParts = editRepairItems.length > 0
                          ? editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart').reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0)
                          : Number(editSparepartCost);
                        const calculatedTotal = Math.max(0, calculatedParts + Number(editServiceFee) - Number(editDiscount));
                        setEditPaidAmount(calculatedTotal);
                        setEditPaymentStatus('paid');
                        setEditPaymentMethod('cash');
                      }}
                      className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs shrink-0 shadow-md flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                      <span>Terima Tunai di Kasir (LUNAS)</span>
                    </button>
                  </div>

                  {/* Payment & Warranty */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Status Pembayaran</label>
                      <select
                        value={editPaymentStatus}
                        onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                        className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="unpaid">Belum Dibayar (Unpaid)</option>
                        <option value="down_payment">Uang Muka / DP</option>
                        <option value="paid">LUNAS (Paid)</option>
                        <option value="refunded">Refund</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Metode Pembayaran</label>
                      <select
                        value={editPaymentMethod}
                        onChange={(e) => setEditPaymentMethod(e.target.value as PaymentMethod)}
                        className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      >
                        <option value="cash">💵 Tunai / Cash (Kasir)</option>
                        <option value="bank_transfer">🏦 Transfer Bank</option>
                        <option value="qris">📱 QRIS Toko</option>
                        <option value="online">⚡ Online Xendit</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Masa Garansi</label>
                      <input
                        type="text"
                        value={editWarranty}
                        onChange={(e) => setEditWarranty(e.target.value)}
                        placeholder="Contoh: 30 Hari Garansi LUTECH"
                        className="w-full px-3 py-2.5 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  {/* Quick payment summary card */}
                  {(() => {
                    const allParts = editRepairItems.filter(i => (i.category || 'sparepart') === 'sparepart');
                    const totalParts = allParts.length > 0
                      ? allParts.reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0)
                      : Number(editSparepartCost || 0);
                    const paidParts = allParts.filter(i => i.isPaid === true).reduce((sum, i) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
                    const unpaidParts = Math.max(0, totalParts - paidParts);
                    const labor = Number(editServiceFee || 0);
                    const discount = Number(editDiscount || 0);
                    const dpVal = Number(editPaidAmount || 0);
                    const remainingLabor = Math.max(0, labor - discount - dpVal);
                    const totalRemaining = unpaidParts + remainingLabor;
                    const calculatedTotal = Math.max(0, totalParts + labor - discount);
                    const totalPaid = paidParts + dpVal;

                    return (
                      <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-[11px] text-neutral-400">
                            Total Estimasi Servis: <strong className="text-white font-mono">Rp {calculatedTotal.toLocaleString('id-ID')}</strong>
                            {totalPaid > 0 && (
                              <span className="text-blue-400 ml-2">
                                (Terbayar: <strong className="font-mono">Rp {totalPaid.toLocaleString('id-ID')}</strong> [Part: {paidParts.toLocaleString('id-ID')}, DP: {dpVal.toLocaleString('id-ID')}])
                              </span>
                            )}
                          </div>
                          <div className="text-xl font-mono font-black text-amber-500 flex items-center gap-2">
                            <span>Sisa: Rp {totalRemaining.toLocaleString('id-ID')}</span>
                            {totalRemaining === 0 && calculatedTotal > 0 && (
                              <span className="text-xs text-emerald-400 font-sans font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                                LUNAS
                              </span>
                            )}
                            {unpaidParts === 0 && totalRemaining > 0 && (
                              <span className="text-[10px] text-neutral-400 font-sans font-normal">
                                (Sisa jasa servis saja)
                              </span>
                            )}
                          </div>
                        </div>
                        <div className={`px-3 py-1.5 rounded-full text-xs font-bold border self-start sm:self-auto ${
                          editPaymentStatus === 'paid' || totalRemaining === 0
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : editPaymentStatus === 'down_payment' || totalPaid > 0
                            ? 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                            : 'bg-orange-500/10 text-orange-400 border-orange-500/30'
                        }`}>
                          {editPaymentStatus === 'paid' || totalRemaining === 0 ? '● LUNAS' : totalPaid > 0 ? `◐ Terbayar Rp ${totalPaid.toLocaleString('id-ID')}` : '○ BELUM BAYAR'}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Customer Payment Proof Preview (if uploaded by customer) */}
                  {editingTicket.paymentProof && (
                    <div className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-neutral-200 flex items-center gap-1.5 text-xs">
                          <CreditCard className="w-3.5 h-3.5 text-amber-500" />
                          Bukti Transfer dari Pelanggan:
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                          editingTicket.paymentStatus === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/30 animate-pulse'
                        }`}>
                          {editingTicket.paymentStatus === 'paid' ? '✓ Sudah Lunas' : 'Menunggu Verifikasi'}
                        </span>
                      </div>

                      <div className="relative aspect-video max-h-48 w-full rounded-lg overflow-hidden border border-neutral-700 bg-neutral-900 group">
                        <img
                          src={editingTicket.paymentProof}
                          alt="Bukti Transfer Pelanggan"
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDownloadProof(editingTicket.paymentProof, editingTicket.id)}
                            className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-[10px] font-bold shadow-md transition-colors flex items-center gap-1 cursor-pointer"
                            title="Download Bukti Transfer ke Perangkat"
                          >
                            <Download className="w-3 h-3" />
                            <span>Download Bukti</span>
                          </button>
                          <a
                            href={editingTicket.paymentProof}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-black/80 hover:bg-black text-white text-[10px] font-medium shadow-md transition-colors"
                          >
                            Buka Penuh ↗
                          </a>
                        </div>
                      </div>

                      {editPaymentStatus !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => setEditPaymentStatus('paid')}
                          className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-900/30"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Verifikasi & Tandai LUNAS Sekarang
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* ── TAB 3: FOTO & VIDEO DOKUMENTASI ── */}
              {editModalTab === 'photos' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-200 flex items-center gap-1.5 text-xs">
                      <Camera className="w-3.5 h-3.5 text-amber-500" />
                      <Video className="w-3.5 h-3.5 text-amber-400" />
                      Dokumentasi Foto & Video (Awal → Progres → Hasil)
                    </span>
                    {isAnyUploading && (
                      <span className="text-[10px] text-amber-400 animate-pulse flex items-center gap-1 font-semibold">
                        <RefreshCw className="w-3 h-3 animate-spin" />
                        Sedang mengunggah media ke server...
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* 1. Before */}
                    <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-amber-500 uppercase block">1. Kondisi Awal</span>
                        {isVideoUrl(editBeforeImage) && (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-bold text-[9px] flex items-center gap-0.5">
                            <Video className="w-2.5 h-2.5" /> VIDEO
                          </span>
                        )}
                      </div>

                      {uploadSlots['before']?.loading ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-amber-500/50 bg-neutral-900 flex flex-col items-center justify-center p-3 text-center">
                          <RefreshCw className="w-5 h-5 text-amber-500 animate-spin mb-1.5" />
                          <span className="text-xs font-bold text-amber-400 font-mono">
                            {uploadSlots['before'].percent}%
                          </span>
                          <span className="text-[10px] text-neutral-300 mt-1 line-clamp-1 px-2">
                            {uploadSlots['before'].text || 'Mengunggah file...'}
                          </span>
                          <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden max-w-[85%]">
                            <div 
                              className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full transition-all duration-200" 
                              style={{ width: `${uploadSlots['before'].percent}%` }}
                            />
                          </div>
                        </div>
                      ) : editBeforeImage ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-700 bg-black flex items-center justify-center">
                          {parseMediaUrl(editBeforeImage).type !== 'image' ? (
                            <video src={parseMediaUrl(editBeforeImage).embedUrl} controls playsInline className="w-full h-full object-cover" />
                          ) : (
                            <img src={editBeforeImage} alt="Kondisi Awal" className="w-full h-full object-cover" />
                          )}
                          <button type="button" onClick={() => setEditBeforeImage('')} className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white z-10">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center p-3.5 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-900 cursor-pointer text-center transition-colors">
                          <div className="flex items-center gap-1.5 mb-1 text-neutral-400">
                            <Camera className="w-4 h-4" />
                            <Video className="w-4 h-4 text-amber-500" />
                          </div>
                          <span className="text-[10px] text-neutral-300 font-medium">Upload Foto / Video Awal</span>
                          <span className="text-[9px] text-neutral-500">Foto (JPG/PNG) atau Video MP4/MOV</span>
                          <input 
                            type="file" 
                            accept="image/*,video/mp4,video/webm,video/quicktime,video/*" 
                            className="hidden" 
                            disabled={uploadSlots['before']?.loading}
                            onChange={(e) => { 
                              const f = e.target.files?.[0]; 
                              if (f) handleSlotUpload('before', f); 
                              e.target.value = '';
                            }} 
                          />
                        </label>
                      )}
                      <input 
                        type="text" 
                        placeholder="Atau paste URL Foto / Video (YouTube, Drive, MP4)..." 
                        value={editBeforeImage} 
                        onChange={(e) => setEditBeforeImage(e.target.value)} 
                        className="w-full px-2 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300 focus:outline-none focus:border-amber-500" 
                      />
                    </div>

                    {/* 2. Progress */}
                    <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-blue-400 uppercase block">2. Progres Pengerjaan</span>
                        {isVideoUrl(editProgressImage) && (
                          <span className="px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 font-bold text-[9px] flex items-center gap-0.5">
                            <Video className="w-2.5 h-2.5" /> VIDEO
                          </span>
                        )}
                      </div>

                      {uploadSlots['progress']?.loading ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-blue-500/50 bg-neutral-900 flex flex-col items-center justify-center p-3 text-center">
                          <RefreshCw className="w-5 h-5 text-blue-400 animate-spin mb-1.5" />
                          <span className="text-xs font-bold text-blue-400 font-mono">
                            {uploadSlots['progress'].percent}%
                          </span>
                          <span className="text-[10px] text-neutral-300 mt-1 line-clamp-1 px-2">
                            {uploadSlots['progress'].text || 'Mengunggah file...'}
                          </span>
                          <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden max-w-[85%]">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full transition-all duration-200" 
                              style={{ width: `${uploadSlots['progress'].percent}%` }}
                            />
                          </div>
                        </div>
                      ) : editProgressImage ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-700 bg-black flex items-center justify-center">
                          {parseMediaUrl(editProgressImage).type !== 'image' ? (
                            <video src={parseMediaUrl(editProgressImage).embedUrl} controls playsInline className="w-full h-full object-cover" />
                          ) : (
                            <img src={editProgressImage} alt="Progres" className="w-full h-full object-cover" />
                          )}
                          <button type="button" onClick={() => setEditProgressImage('')} className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white z-10">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center p-3.5 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-900 cursor-pointer text-center transition-colors">
                          <div className="flex items-center gap-1.5 mb-1 text-neutral-400">
                            <Camera className="w-4 h-4" />
                            <Video className="w-4 h-4 text-blue-400" />
                          </div>
                          <span className="text-[10px] text-neutral-300 font-medium">Upload Foto / Video Progres</span>
                          <span className="text-[9px] text-neutral-500">Foto (JPG/PNG) atau Video MP4/MOV</span>
                          <input 
                            type="file" 
                            accept="image/*,video/mp4,video/webm,video/quicktime,video/*" 
                            className="hidden" 
                            disabled={uploadSlots['progress']?.loading}
                            onChange={(e) => { 
                              const f = e.target.files?.[0]; 
                              if (f) handleSlotUpload('progress', f); 
                              e.target.value = '';
                            }} 
                          />
                        </label>
                      )}
                      <input 
                        type="text" 
                        placeholder="Atau paste URL Foto / Video (YouTube, Drive, MP4)..." 
                        value={editProgressImage} 
                        onChange={(e) => setEditProgressImage(e.target.value)} 
                        className="w-full px-2 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300 focus:outline-none focus:border-amber-500" 
                      />
                    </div>

                    {/* 3. After */}
                    <div className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase block">3. Hasil Akhir</span>
                        {isVideoUrl(editAfterImage) && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[9px] flex items-center gap-0.5">
                            <Video className="w-2.5 h-2.5" /> VIDEO
                          </span>
                        )}
                      </div>

                      {uploadSlots['after']?.loading ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-emerald-500/50 bg-neutral-900 flex flex-col items-center justify-center p-3 text-center">
                          <RefreshCw className="w-5 h-5 text-emerald-400 animate-spin mb-1.5" />
                          <span className="text-xs font-bold text-emerald-400 font-mono">
                            {uploadSlots['after'].percent}%
                          </span>
                          <span className="text-[10px] text-neutral-300 mt-1 line-clamp-1 px-2">
                            {uploadSlots['after'].text || 'Mengunggah file...'}
                          </span>
                          <div className="w-full bg-neutral-800 h-1.5 rounded-full mt-2 overflow-hidden max-w-[85%]">
                            <div 
                              className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-200" 
                              style={{ width: `${uploadSlots['after'].percent}%` }}
                            />
                          </div>
                        </div>
                      ) : editAfterImage ? (
                        <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-700 bg-black flex items-center justify-center">
                          {parseMediaUrl(editAfterImage).type !== 'image' ? (
                            <video src={parseMediaUrl(editAfterImage).embedUrl} controls playsInline className="w-full h-full object-cover" />
                          ) : (
                            <img src={editAfterImage} alt="Hasil Akhir" className="w-full h-full object-cover" />
                          )}
                          <button type="button" onClick={() => setEditAfterImage('')} className="absolute top-1 right-1 p-1 rounded-md bg-neutral-900/80 text-red-400 hover:bg-red-500 hover:text-white z-10">
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center p-3.5 rounded-lg border border-dashed border-neutral-700 hover:border-amber-500 bg-neutral-900 cursor-pointer text-center transition-colors">
                          <div className="flex items-center gap-1.5 mb-1 text-neutral-400">
                            <Camera className="w-4 h-4" />
                            <Video className="w-4 h-4 text-emerald-400" />
                          </div>
                          <span className="text-[10px] text-neutral-300 font-medium">Upload Foto / Video Akhir</span>
                          <span className="text-[9px] text-neutral-500">Foto (JPG/PNG) atau Video MP4/MOV</span>
                          <input 
                            type="file" 
                            accept="image/*,video/mp4,video/webm,video/quicktime,video/*" 
                            className="hidden" 
                            disabled={uploadSlots['after']?.loading}
                            onChange={(e) => { 
                              const f = e.target.files?.[0]; 
                              if (f) handleSlotUpload('after', f); 
                              e.target.value = '';
                            }} 
                          />
                        </label>
                      )}
                      <input 
                        type="text" 
                        placeholder="Atau paste URL Foto / Video (YouTube, Drive, MP4)..." 
                        value={editAfterImage} 
                        onChange={(e) => setEditAfterImage(e.target.value)} 
                        className="w-full px-2 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-300 focus:outline-none focus:border-amber-500" 
                      />
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-t border-neutral-800 bg-neutral-950 shrink-0 gap-2">
              <button
                type="button"
                disabled={isAnyUploading || isSavingTicket}
                onClick={() => setEditingTicket(null)}
                className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 disabled:opacity-50 text-neutral-300 font-semibold text-xs transition-colors"
              >
                Batal
              </button>

              <div className="flex items-center gap-2">
                <label className="hidden sm:flex items-center gap-2 cursor-pointer select-none px-2.5 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-[11px] text-neutral-300 hover:border-neutral-700 transition-colors" title={notifyCustomerWa ? 'Pemberitahuan WhatsApp otomatis akan dikirim saat disimpan' : 'Pemberitahuan WhatsApp dinonaktifkan (mode senyap / kirim manual)'}>
                  <input
                    type="checkbox"
                    checked={notifyCustomerWa}
                    onChange={(e) => setNotifyCustomerWa(e.target.checked)}
                    className="w-3.5 h-3.5 rounded text-amber-500 focus:ring-amber-400 bg-neutral-950 border-neutral-700 cursor-pointer"
                  />
                  <span>
                    Auto WA {notifyCustomerWa ? '✓' : '(Mati)'}
                  </span>
                </label>
                <button
                  type="button"
                  disabled={isAnyUploading || isSavingTicket}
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
                  className="px-3 py-2.5 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 disabled:opacity-50 text-pink-400 border border-pink-500/30 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <Instagram className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Portofolio</span>
                </button>

                <button
                  type="button"
                  disabled={isAnyUploading || isSavingTicket}
                  onClick={() => sendWhatsAppUpdate(editingTicket)}
                  className="px-3 py-2.5 rounded-xl bg-emerald-600/10 hover:bg-emerald-600/20 disabled:opacity-50 text-emerald-400 border border-emerald-500/30 font-bold text-xs flex items-center gap-1.5 transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Kirim WA</span>
                </button>

                <button
                  type="button"
                  disabled={isAnyUploading || isSavingTicket}
                  onClick={handleSaveTicket}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-900/20 transition-all cursor-pointer"
                >
                  {isSavingTicket ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan ke Server...</span>
                    </>
                  ) : isAnyUploading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Mengunggah Media...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>Simpan Perubahan</span>
                    </>
                  )}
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
              
              {/* Workshop Queue & Estimation Status */}
              {(() => {
                const qInfo = calculateQueueInfo(viewingDetailTicket, tickets, safeCompany.dailyCapacity || 2);
                if (!qInfo.isActive) return null;
                return (
                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-amber-500 text-neutral-950 font-black flex flex-col items-center justify-center font-mono shrink-0 shadow-sm">
                        <span className="text-[9px] uppercase leading-none">Antrean</span>
                        <span className="text-lg leading-tight font-extrabold">#{qInfo.queueNumber}</span>
                      </div>
                      <div>
                        <div className="font-bold text-neutral-900 dark:text-white text-xs">
                          Urutan ke-{qInfo.queueNumber} dari {qInfo.totalActive} unit aktif di workshop
                        </div>
                        <div className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                          {qInfo.aheadCount === 0 ? 'Giliran pertama sedang/siap dikerjakan' : `Tersisa ${qInfo.aheadCount} unit laptop/PC di depan`}
                        </div>
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <div className="text-[10px] text-neutral-500">Estimasi Selesai (kapasitas {safeCompany.dailyCapacity || 2} unit/hari):</div>
                      <div className="text-xs font-bold text-neutral-900 dark:text-white">{qInfo.estimatedDateFormatted}</div>
                      <div className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">{qInfo.estimatedDaysText}</div>
                    </div>
                  </div>
                );
              })()}
              
              {/* Customer & Unit Grid */}
              {/* Customer & Unit Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Kolom 1: Informasi Pelanggan & Kasir */}
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Informasi Pelanggan</span>
                    <span className="text-[10px] text-neutral-500 font-mono">Dibuat: {viewingDetailTicket.createdAt}</span>
                  </div>
                  <p className="font-bold text-sm text-neutral-900 dark:text-white">{viewingDetailTicket.customerName}</p>
                  <p className="text-neutral-600 dark:text-neutral-400 flex items-center gap-1.5">
                    <span>WhatsApp: {viewingDetailTicket.customerPhone}</span>
                    <a
                      href={`https://wa.me/${formatWhatsAppNumber(viewingDetailTicket.customerPhone)}`}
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
                  <div className="pt-1 border-t border-neutral-200/60 dark:border-neutral-800/60 text-[11px] text-neutral-500 flex items-center justify-between">
                    <span>Petugas Kasir: <strong className="text-neutral-800 dark:text-neutral-200">{viewingDetailTicket.createdByName || 'Admin LUTECH'}</strong></span>
                    {viewingDetailTicket.city && <span className="text-neutral-400">Kota {viewingDetailTicket.city}</span>}
                  </div>
                </div>

                {/* Kolom 2: Identitas Perangkat */}
                <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Perangkat & Identitas</span>
                  <p className="font-bold text-sm text-neutral-900 dark:text-white">
                    {viewingDetailTicket.deviceBrand} {viewingDetailTicket.deviceModel || ''}
                  </p>
                  <div className="text-neutral-600 dark:text-neutral-400 flex items-center gap-2 flex-wrap">
                    <span>Tipe: <strong className="capitalize text-neutral-800 dark:text-neutral-200">{viewingDetailTicket.deviceType || 'Laptop'}</strong></span>
                    {viewingDetailTicket.deviceSerial && viewingDetailTicket.deviceSerial !== '-' && (
                      <span className="inline-flex items-center gap-1 bg-neutral-200 dark:bg-neutral-800 px-2 py-0.5 rounded text-[11px] font-mono">
                        SN: {viewingDetailTicket.deviceSerial}
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard.writeText(viewingDetailTicket.deviceSerial || '');
                            setCopiedSerial(true);
                            setTimeout(() => setCopiedSerial(false), 2000);
                          }}
                          className="text-neutral-500 hover:text-amber-500 ml-0.5 cursor-pointer"
                          title="Salin Nomor Seri"
                        >
                          {copiedSerial ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </span>
                    )}
                  </div>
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

              {/* Grid Spesifikasi, PIN Password & Kelengkapan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. PIN / Password Layar Kunci */}
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                      <Key className="w-3.5 h-3.5 text-amber-500" />
                      <span>PIN / Sandi Unit</span>
                    </span>
                    {viewingDetailTicket.devicePassword && (
                      <button
                        type="button"
                        onClick={() => setShowDetailPassword(!showDetailPassword)}
                        className="text-[10px] text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 flex items-center gap-1 cursor-pointer"
                      >
                        {showDetailPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                        <span>{showDetailPassword ? 'Sembunyikan' : 'Lihat'}</span>
                      </button>
                    )}
                  </div>
                  {viewingDetailTicket.devicePassword ? (
                    <div className="flex items-center justify-between bg-white dark:bg-neutral-900 px-3 py-2 rounded-xl border border-amber-500/40">
                      <span className="font-mono text-sm font-black tracking-wider text-neutral-950 dark:text-white">
                        {showDetailPassword ? viewingDetailTicket.devicePassword : '••••••••'}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(viewingDetailTicket.devicePassword || '');
                          setCopiedPass(true);
                          setTimeout(() => setCopiedPass(false), 2000);
                        }}
                        className="p-1 rounded-md text-amber-600 hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                        title="Salin PIN Sandi"
                      >
                        {copiedPass ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  ) : (
                    <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-dashed border-neutral-300 dark:border-neutral-800 text-center">
                      <span className="text-[11px] text-neutral-400 italic">Tidak ada sandi / Belum diinput</span>
                    </div>
                  )}
                  <p className="text-[10px] text-neutral-500 leading-tight">
                    Digunakan teknisi untuk pengujian sistem & QC layar/audio setelah perbaikan.
                  </p>
                </div>

                {/* 2. Kelengkapan Unit yang Ditinggal */}
                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                      <Package className="w-3.5 h-3.5 text-amber-500" />
                      <span>Kelengkapan Dititipkan</span>
                    </span>
                    <span className="text-[10px] font-mono text-neutral-500">
                      {viewingDetailTicket.accessories && viewingDetailTicket.accessories.length > 0 ? `${viewingDetailTicket.accessories.length} item` : 'Unit Saja'}
                    </span>
                  </div>
                  {viewingDetailTicket.accessories && viewingDetailTicket.accessories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {viewingDetailTicket.accessories.map((acc, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30"
                        >
                          ✓ {acc}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-dashed border-neutral-300 dark:border-neutral-800 text-center">
                      <span className="text-[11px] text-neutral-400 italic">Hanya Unit Utama (Tidak ada aksesoris)</span>
                    </div>
                  )}
                </div>

                {/* 3. Spesifikasi Unit */}
                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-amber-500" />
                    <span>Spesifikasi Hardware</span>
                  </span>
                  {viewingDetailTicket.deviceSpecs ? (
                    <p className="text-xs text-neutral-800 dark:text-neutral-200 font-medium leading-relaxed bg-white dark:bg-neutral-900 p-2.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                      {viewingDetailTicket.deviceSpecs}
                    </p>
                  ) : (
                    <div className="p-2 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-dashed border-neutral-300 dark:border-neutral-800 text-center">
                      <span className="text-[11px] text-neutral-400 italic">Spesifikasi hardware belum dirinci</span>
                    </div>
                  )}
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

              {/* Photos & Videos Documentation */}
              {(viewingDetailTicket.beforeImageUrl || viewingDetailTicket.progressImageUrl || viewingDetailTicket.afterImageUrl) && (
                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                    <Camera className="w-3.5 h-3.5 text-amber-500" />
                    <Video className="w-3.5 h-3.5 text-amber-400" />
                    <span>Dokumentasi Foto & Video Perbaikan</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {viewingDetailTicket.beforeImageUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-neutral-500 font-medium">1. Kondisi Awal Masuk</span>
                        {parseMediaUrl(viewingDetailTicket.beforeImageUrl).type !== 'image' ? (
                          <video
                            src={parseMediaUrl(viewingDetailTicket.beforeImageUrl).embedUrl}
                            controls
                            playsInline
                            className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800 bg-black"
                          />
                        ) : (
                          <img
                            src={viewingDetailTicket.beforeImageUrl}
                            alt="Sebelum servis"
                            className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800"
                          />
                        )}
                      </div>
                    )}
                    {viewingDetailTicket.progressImageUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-amber-600 dark:text-amber-400 font-medium">2. Proses Pengerjaan / Pengujian</span>
                        {parseMediaUrl(viewingDetailTicket.progressImageUrl).type !== 'image' ? (
                          <video
                            src={parseMediaUrl(viewingDetailTicket.progressImageUrl).embedUrl}
                            controls
                            playsInline
                            className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800 bg-black"
                          />
                        ) : (
                          <img
                            src={viewingDetailTicket.progressImageUrl}
                            alt="Proses servis"
                            className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800"
                          />
                        )}
                      </div>
                    )}
                    {viewingDetailTicket.afterImageUrl && (
                      <div className="space-y-1">
                        <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-medium">3. Hasil Akhir / Running Test</span>
                        {parseMediaUrl(viewingDetailTicket.afterImageUrl).type !== 'image' ? (
                          <video
                            src={parseMediaUrl(viewingDetailTicket.afterImageUrl).embedUrl}
                            controls
                            playsInline
                            className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800 bg-black"
                          />
                        ) : (
                          <img
                            src={viewingDetailTicket.afterImageUrl}
                            alt="Hasil servis"
                            className="w-full h-32 object-cover rounded-xl border border-neutral-200 dark:border-neutral-800"
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Pricing & Bill breakdown */}
              <div className="p-4 rounded-2xl bg-amber-500/5 dark:bg-amber-500/10 border border-amber-500/20 space-y-2.5">
                <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 uppercase tracking-wider">Rincian Biaya & Pembayaran</span>
                
                {/* Itemized Parts if available */}
                {Array.isArray(viewingDetailTicket.repairItems) && viewingDetailTicket.repairItems.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 space-y-1.5 mb-2">
                    <span className="text-[10px] font-bold text-neutral-500 dark:text-neutral-400 block uppercase">Daftar Komponen Digunakan:</span>
                    {viewingDetailTicket.repairItems.map((item, idx) => (
                      <div key={item.id || idx} className="flex justify-between items-center text-xs py-0.5 border-b border-neutral-200/50 dark:border-neutral-800/50 last:border-0">
                        <span className="text-neutral-800 dark:text-neutral-200 font-medium">
                          {idx + 1}. {item.name} {item.quantity && item.quantity > 1 ? `(${item.quantity}x)` : ''}
                          <span className="text-[10px] text-neutral-500 ml-1">[{item.category || 'sparepart'}]</span>
                          {item.isPaid ? (
                            <span className="text-[9px] text-emerald-600 dark:text-emerald-400 font-bold ml-1.5 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                              ✓ SUDAH DIBAYAR
                            </span>
                          ) : (
                            <span className="text-[9px] text-amber-600 dark:text-amber-400 font-bold ml-1.5 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                              BELUM DIBAYAR
                            </span>
                          )}
                        </span>
                        <span className="font-mono text-neutral-900 dark:text-neutral-100 font-bold">
                          Rp {((Number(item.cost) || 0) * (item.quantity || 1)).toLocaleString('id-ID')}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Total Sparepart:</span>
                    <span className="font-mono">Rp {(viewingDetailTicket.sparepartCost || viewingDetailTicket.partsFee || 0).toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                    <span>Biaya Jasa Servis:</span>
                    <span className="font-mono">Rp {(viewingDetailTicket.serviceFee || viewingDetailTicket.laborFee || 0).toLocaleString('id-ID')}</span>
                  </div>
                  {(Number(viewingDetailTicket.discount) || 0) > 0 && (
                    <div className="flex justify-between text-amber-600 dark:text-amber-400 font-semibold">
                      <span>Diskon:</span>
                      <span className="font-mono">- Rp {Number(viewingDetailTicket.discount).toLocaleString('id-ID')}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-amber-500/20 flex justify-between font-bold text-sm text-neutral-900 dark:text-white">
                    <span>Total Estimasi Tagihan:</span>
                    <span className="font-mono text-amber-600 dark:text-amber-400">
                      Rp {(viewingDetailTicket.totalFee || 0).toLocaleString('id-ID')}
                    </span>
                  </div>

                  <div className="flex justify-between text-neutral-700 dark:text-neutral-300 font-semibold pt-1">
                    <span>Sudah Dibayar (DP & Sparepart):</span>
                    <span className="font-mono text-blue-600 dark:text-blue-400 font-bold">
                      Rp {(viewingDetailTicket.paidAmount || (viewingDetailTicket.paymentStatus === 'paid' ? viewingDetailTicket.totalFee : 0) || 0).toLocaleString('id-ID')}
                    </span>
                  </div>

                  {(() => {
                    const total = Number(viewingDetailTicket.totalFee || 0);
                    const paid = Number(viewingDetailTicket.paidAmount || (viewingDetailTicket.paymentStatus === 'paid' ? total : 0) || 0);
                    const remaining = Math.max(0, total - paid);
                    const items = viewingDetailTicket.repairItems || [];
                    const unpaidParts = items.filter(it => it.isPaid !== true).length;
                    return (
                      <div className="flex justify-between items-center text-neutral-900 dark:text-white font-black text-sm pt-1 border-t border-dashed border-amber-500/30">
                        <div>
                          <span>Sisa yang Harus Dilunasi:</span>
                          {remaining > 0 && unpaidParts === 0 && (
                            <span className="text-[10px] text-neutral-400 font-normal block">
                              (Tinggal sisa jasa servis saja)
                            </span>
                          )}
                        </div>
                        <span className={`font-mono text-base ${remaining === 0 && total > 0 ? 'text-emerald-500' : 'text-amber-500'}`}>
                          {remaining === 0 && total > 0 ? 'Rp 0 (LUNAS)' : `Rp ${remaining.toLocaleString('id-ID')}`}
                        </span>
                      </div>
                    );
                  })()}

                  <div className="flex justify-between items-center pt-2">
                    <span className="text-neutral-500">Status Pembayaran:</span>
                    <span className={`font-bold px-2 py-0.5 rounded-md ${
                      viewingDetailTicket.paymentStatus === 'paid'
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-500/30'
                        : viewingDetailTicket.paymentStatus === 'pending_verification'
                        ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 border border-blue-500/30'
                        : viewingDetailTicket.paymentStatus === 'down_payment'
                        ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 border border-amber-500/30'
                        : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 border border-rose-500/30'
                    }`}>
                      {viewingDetailTicket.paymentStatus === 'paid' 
                        ? '● LUNAS' 
                        : viewingDetailTicket.paymentStatus === 'pending_verification' 
                        ? '⏳ MENUNGGU VERIFIKASI' 
                        : viewingDetailTicket.paymentStatus === 'down_payment' 
                        ? '◐ UANG MUKA (DP)' 
                        : '○ BELUM BAYAR'}
                    </span>
                  </div>
                  {viewingDetailTicket.paymentProof && (
                    <div className="pt-2 border-t border-amber-500/20">
                      <span className="text-neutral-500 block mb-1">Bukti Pembayaran:</span>
                      <div className="relative aspect-video rounded-lg overflow-hidden border border-neutral-800 group">
                        <img src={viewingDetailTicket.paymentProof} alt="Bukti Pembayaran" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                          <button
                            type="button"
                            onClick={() => handleDownloadProof(viewingDetailTicket.paymentProof, viewingDetailTicket.id)}
                            className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
                            title="Download Bukti Pembayaran ke Komputer / HP"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Download Gambar</span>
                          </button>
                          <a
                            href={viewingDetailTicket.paymentProof}
                            target="_blank"
                            rel="noreferrer"
                            className="px-3 py-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-sm shadow-md transition-colors"
                          >
                            Buka Penuh ↗
                          </a>
                        </div>
                      </div>
                      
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
              {viewingDetailTicket.progressLog && viewingDetailTicket.progressLog.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Log Riwayat Pengerjaan</span>
                  <div className="space-y-2">
                    {viewingDetailTicket.progressLog.map((log) => (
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
        directTransactions={directTransactions}
        companyInfo={safeCompany}
        currentStaffUser={currentStaffUser}
      />

      {/* Quick Cash & Non-Ticket Transaction Modal (Bahan Habis Pakai / Termaplastik / Jasa Kilat) */}
      <QuickCashTransactionModal
        isOpen={isQuickCashModalOpen}
        onClose={() => setIsQuickCashModalOpen(false)}
        onSave={handleSaveDirectTransaction}
        currentStaff={currentStaffUser}
        activeTickets={tickets.filter(t => !t.isDeleted && t.status !== 'completed')}
      />

        </div>
      </main>

      {/* Mobile Bottom Navigation Bar (Thumb-friendly for smartphone admin) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md border-t border-neutral-200 dark:border-neutral-800 shadow-[0_-4px_16px_rgba(0,0,0,0.08)] px-2 py-1.5 flex items-center justify-around">
        {/* 1. Dashboard */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('dashboard');
            setViewingDetailTicket(null);
            setEditingTicket(null);
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors cursor-pointer ${
            activeTab === 'dashboard'
              ? 'text-amber-500 font-bold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Dasbor</span>
        </button>

        {/* 2. Tiket Servis */}
        <button
          type="button"
          onClick={() => {
            setActiveTab('tickets');
            setViewingDetailTicket(null);
            setEditingTicket(null);
          }}
          className={`flex flex-col items-center justify-center flex-1 py-1 relative transition-colors cursor-pointer ${
            activeTab === 'tickets'
              ? 'text-amber-500 font-bold'
              : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
          }`}
        >
          <div className="relative">
            <Laptop className="w-5 h-5" />
            {pendingActionCount > 0 && (
              <span className="absolute -top-1 -right-2 px-1 min-w-[14px] h-[14px] bg-red-500 text-white text-[9px] font-black rounded-full flex items-center justify-center ring-2 ring-white dark:ring-neutral-900 animate-pulse">
                {pendingActionCount}
              </span>
            )}
          </div>
          <span className="text-[10px] mt-0.5">Tiket</span>
        </button>

        {/* 3. Floating Quick Intake (+) */}
        <div className="flex-1 flex justify-center -mt-5">
          <button
            type="button"
            onClick={() => setIsWalkInModalOpen(true)}
            className="w-12 h-12 rounded-full bg-amber-500 hover:bg-amber-400 active:scale-95 text-neutral-950 flex items-center justify-center shadow-lg shadow-amber-500/30 ring-4 ring-neutral-100 dark:ring-neutral-950 transition-all cursor-pointer"
            title="Intake Unit Baru"
          >
            <Plus className="w-6 h-6 stroke-[2.5]" />
          </button>
        </div>

        {/* 4. Kas / Transaksi */}
        {!isTechnician ? (
          <button
            type="button"
            onClick={() => {
              setActiveTab('payments');
              setViewingDetailTicket(null);
              setEditingTicket(null);
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors cursor-pointer ${
              activeTab === 'payments'
                ? 'text-amber-500 font-bold'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            <CreditCard className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Kas</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setActiveTab('portfolios');
              setViewingDetailTicket(null);
              setEditingTicket(null);
            }}
            className={`flex flex-col items-center justify-center flex-1 py-1 transition-colors cursor-pointer ${
              activeTab === 'portfolios'
                ? 'text-amber-500 font-bold'
                : 'text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200'
            }`}
          >
            <Instagram className="w-5 h-5" />
            <span className="text-[10px] mt-0.5">Reels</span>
          </button>
        )}

        {/* 5. Menu Drawer */}
        <button
          type="button"
          onClick={() => setMobileSidebarOpen(true)}
          className="flex flex-col items-center justify-center flex-1 py-1 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-200 transition-colors cursor-pointer"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Menu</span>
        </button>
      </nav>

    </div>
  );
};

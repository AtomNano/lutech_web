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
  User
} from 'lucide-react';
import { 
  ServiceTicket, 
  Technician, 
  TicketStatus, 
  CompanyInfo, 
  PaymentStatus,
  ServiceCategory,
  StaffUser
} from '../types';
import { StorageService } from '../services/storage';

import { initialCompanyInfo } from '../data/initialData';

interface AdminDashboardProps {
  tickets?: ServiceTicket[];
  technicians?: Technician[];
  companyInfo?: CompanyInfo;
  currentStaffUser?: StaffUser | null;
  onLogout?: () => void;
  onRefreshData?: () => void;
  onViewTicketDetail?: (ticketId: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  tickets = [],
  technicians = [],
  companyInfo = initialCompanyInfo,
  currentStaffUser = null,
  onLogout = () => {},
  onRefreshData = () => {},
  onViewTicketDetail = (_ticketId: string) => {},
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const [activeTab, setActiveTab] = useState<'tickets' | 'analytics' | 'technicians' | 'portfolio' | 'settings'>('tickets');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [technicianFilter, setTechnicianFilter] = useState<string>('all');
  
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

  // New Technician Modal
  const [isAddingTech, setIsAddingTech] = useState(false);
  const [newTechName, setNewTechName] = useState('');
  const [newTechRole, setNewTechRole] = useState('Teknisi Laptop & PC');
  const [newTechPhone, setNewTechPhone] = useState('08');
  const [newTechSpecialization, setNewTechSpecialization] = useState('Hardware Motherboard & Chipset');

  
  // Portfolio Admin
  const [portfolios, setPortfolios] = useState(() => StorageService.getPortfolios());
  const [isAddingPortfolio, setIsAddingPortfolio] = useState(false);
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  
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

  const resetPortfolioForm = () => {
    setPortTitle(''); setPortCategory('Service Motherboard'); setPortDeviceModel('');
    setPortCustomerInitials(''); setPortProblem(''); setPortSolution('');
    setPortComponents(''); setPortInstagramUrl(''); setPortMediaType('video');
    setPortMediaUrl(''); setPortThumbnailUrl('');
    setEditingPortfolioId(null);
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
    setEditingPortfolioId(p.id);
    setIsAddingPortfolio(true);
  };

  const handleSavePortfolio = () => {
    const componentsList = portComponents.split(',').map(s => s.trim()).filter(Boolean);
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
      mediaUrl: portMediaUrl,
      thumbnailUrl: portThumbnailUrl,
      tags: [portCategory.split(' ')[0].toLowerCase()]
    };
    if (editingPortfolioId) {
      StorageService.updatePortfolio(editingPortfolioId, newPort);
    } else {
      StorageService.addPortfolio(newPort as any);
    }
    setPortfolios(StorageService.getPortfolios());
    setIsAddingPortfolio(false);
    resetPortfolioForm();
  };

  const handleDeletePortfolio = (id: string) => {
    if (window.confirm('Yakin ingin menghapus portofolio ini?')) {
      StorageService.deletePortfolio(id);
      setPortfolios(StorageService.getPortfolios());
    }
  };

  // Company Settings
  const [tempCompanyInfo, setTempCompanyInfo] = useState<CompanyInfo>(safeCompany);
  const [isSavedCompany, setIsSavedCompany] = useState(false);

  useEffect(() => {
    if (companyInfo) {
      setTempCompanyInfo(companyInfo);
    }
  }, [companyInfo]);

  // Financial Calculations
  const totalRevenue = tickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.totalFee || 0), 0);

  const totalSparepartCost = tickets
    .filter(t => t.paymentStatus === 'paid')
    .reduce((sum, t) => sum + (t.sparepartCost || 0), 0);

  const netProfit = totalRevenue - totalSparepartCost;

  const activeServices = tickets.filter(t => t.status !== 'completed' && t.status !== 'cancelled').length;
  const completedServices = tickets.filter(t => t.status === 'completed').length;
  const readyPickup = tickets.filter(t => t.status === 'ready_for_pickup').length;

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

  const handleOpenEdit = (ticket: ServiceTicket) => {
    setEditingTicket(ticket);
    setEditStatus(ticket.status);
    setEditTechnician(ticket.assignedTechnician || '');
    setEditDiagnosis(ticket.diagnosis || '');
    setEditSparepartCost(ticket.sparepartCost || 0);
    setEditServiceFee(ticket.serviceFee || 0);
    setEditWarranty(ticket.warranty || '30 Hari Garansi Resmi LUTECH');
    setEditPaymentStatus(ticket.paymentStatus);
    setNewProgressNote('');
    setNewProgressTech(ticket.assignedTechnician || 'Tim Teknisi LUTECH');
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

    StorageService.updateTicket(editingTicket.id, {
      status: editStatus,
      assignedTechnician: editTechnician,
      diagnosis: editDiagnosis,
      sparepartCost: Number(editSparepartCost),
      serviceFee: Number(editServiceFee),
      totalFee: total,
      warranty: editWarranty,
      paymentStatus: editPaymentStatus,
      paidAmount: editPaymentStatus === 'paid' ? total : 0,
      progressLog: updatedLogs,
      completedDate: editStatus === 'completed' ? new Date().toISOString().replace('T', ' ').slice(0, 10) : editingTicket.completedDate
    });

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

  const handleSaveCompanySettings = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveCompanyInfo(tempCompanyInfo);
    setIsSavedCompany(true);
    setTimeout(() => setIsSavedCompany(false), 2500);
    onRefreshData();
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
    <div className="py-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      
      {/* Top Banner & Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-6 rounded-3xl bg-neutral-900 border border-neutral-800 shadow-xl">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
              Management Portal
            </span>
            {currentStaffUser && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-neutral-800 text-neutral-300 border border-neutral-700 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                {currentStaffUser.roleLabel}
              </span>
            )}
            <span className="text-xs text-neutral-500">LUTECH Padang IT Service System</span>
          </div>
          <h1 className="font-heading font-extrabold text-2xl sm:text-3xl text-white">
            Dashboard Manajemen & Pembukuan Servis
          </h1>
          <p className="text-xs sm:text-sm text-neutral-400 max-w-2xl">
            Kelola alur pengerjaan unit masuk, penugasan teknisi, laporan keuangan, dan notifikasi otomatis WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-neutral-800">
          {currentStaffUser && (
            <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-neutral-950 border border-neutral-800 text-left">
              <img 
                src={currentStaffUser.avatarUrl} 
                alt={currentStaffUser.name} 
                className="w-8 h-8 rounded-xl object-cover border border-neutral-700 shrink-0" 
              />
              <div className="min-w-0 pr-1">
                <p className="text-xs font-bold text-white truncate">{currentStaffUser.name}</p>
                <p className="text-[10px] text-neutral-400 font-mono truncate">@{currentStaffUser.username}</p>
              </div>
              <button
                onClick={onLogout}
                title="Keluar / Logout Akun"
                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 transition-colors ml-1"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              onClick={exportToCSV}
              className="px-3.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-2 border border-neutral-700 shadow-sm transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-500" />
              <span>Ekspor CSV</span>
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-2 border border-neutral-700 shadow-sm transition-colors"
            >
              <Printer className="w-4 h-4 text-amber-500" />
              <span>Cetak Laporan</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Total Omset */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Total Omset Lunas</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-500 font-mono">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
          <div className="flex items-center gap-1 text-[11px] text-slate-400">
            <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
            <span>Laba Bersih: <strong className="text-slate-200 font-mono">Rp {netProfit.toLocaleString('id-ID')}</strong></span>
          </div>
        </div>

        {/* Active Repairs */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Servis Dalam Pengerjaan</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-500 font-mono">
            {activeServices} <span className="text-xs text-slate-400 font-normal">Unit</span>
          </p>
          <p className="text-[11px] text-slate-400">
            {readyPickup} unit siap diambil customer
          </p>
        </div>

        {/* Completed Services */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Unit Sukses Selesai</span>
            <div className="w-8 h-8 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-amber-500">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-500 font-mono">
            {completedServices} <span className="text-xs text-slate-400 font-normal">Unit</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Tingkat kepuasan customer 99.4%
          </p>
        </div>

        {/* Active Technicians */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium">Teknisi Bertugas</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="font-heading font-extrabold text-xl sm:text-2xl text-amber-400 font-mono">
            {technicians.length} <span className="text-xs text-slate-400 font-normal">Orang</span>
          </p>
          <p className="text-[11px] text-slate-400">
            Standar SOP pengerjaan video Instagram
          </p>
        </div>

      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <button
          onClick={() => setActiveTab('tickets')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'tickets'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Laptop className="w-4 h-4" />
          <span>Daftar Tiket & Servis ({tickets.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'analytics'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analitik & Keuangan</span>
        </button>

        <button
          onClick={() => setActiveTab('technicians')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'technicians'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Manajemen Teknisi ({technicians.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('portfolio')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'portfolio'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Instagram className="w-4 h-4" />
          <span>Konten Portofolio</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all ${
            activeTab === 'settings'
              ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-900/20'
              : 'bg-slate-900 text-slate-300 hover:text-white border border-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>Pengaturan Bisnis & QRIS</span>
        </button>
      </div>

      {/* Tab 1: Tickets Table & Management */}
      {activeTab === 'tickets' && (
        <div className="space-y-6">
          
          {/* Controls Bar */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            
            {/* Search Input */}
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari ID tiket, nama customer, no WA, atau tipe laptop..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Status Filter */}
            <div className="sm:col-span-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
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
                className="w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="all">Semua Teknisi</option>
                {technicians.map((t) => (
                  <option key={t.id} value={t.name}>{t.name}</option>
                ))}
              </select>
            </div>

          </div>

          {/* Tickets Table */}
          <div className="rounded-2xl bg-slate-900 border border-slate-800 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950/80 border-b border-slate-800 text-slate-400 uppercase font-semibold">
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
                <tbody className="divide-y divide-slate-800/60">
                  {filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-slate-500">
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
                        <tr key={ticket.id} className="hover:bg-slate-800/40 transition-colors">
                          
                          {/* ID & Date */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-mono font-bold text-amber-500">{ticket.id}</div>
                            <span className="text-[10px] text-slate-500">{ticket.createdAt}</span>
                          </td>

                          {/* Customer */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <div className="font-bold text-white">{ticket.customerName}</div>
                            <div className="flex items-center gap-1 text-[11px] text-slate-400">
                              <Phone className="w-3 h-3 text-amber-500" />
                              <span>{ticket.customerPhone}</span>
                            </div>
                          </td>

                          {/* Device & Issue */}
                          <td className="py-3.5 px-4 max-w-xs">
                            <div className="font-semibold text-slate-200 truncate">
                              {ticket.deviceBrand} {ticket.deviceModel}
                            </div>
                            <p className="text-[11px] text-slate-400 truncate">{ticket.issueDescription}</p>
                          </td>

                          {/* Technician */}
                          <td className="py-3.5 px-4 whitespace-nowrap">
                            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-[11px] text-slate-300">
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
                            <div className="font-mono font-bold text-slate-200">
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

                              {/* WhatsApp Notify */}
                              <button
                                onClick={() => sendWhatsAppUpdate(ticket)}
                                title="Kirim Update WA ke Customer"
                                className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 hover:bg-amber-500/20 border border-amber-500/30 transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                              </button>

                              {/* View Tracker */}
                              <button
                                onClick={() => onViewTicketDetail(ticket.id)}
                                title="Lihat Halaman Pelanggan"
                                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700 transition-colors"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>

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

      {/* Tab 2: Analytics & Finance */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Financial Summary */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4">
              <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-amber-500" />
                <span>Rincian Pembukuan Kas</span>
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-400">Total Pendapatan Kotor (Gross):</span>
                  <span className="font-mono font-bold text-amber-500">Rp {totalRevenue.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <span className="text-slate-400">Total Belanja Sparepart/Modal:</span>
                  <span className="font-mono font-bold text-neutral-400">- Rp {totalSparepartCost.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30">
                  <span className="font-semibold text-white">Laba Bersih Teknisi/Owner:</span>
                  <span className="font-mono font-extrabold text-base text-amber-400">Rp {netProfit.toLocaleString('id-ID')}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                <span className="font-bold text-amber-500">Catatan Keuangan:</span>
                <p>Data dikalkulasi secara otomatis dari setiap tiket servis yang berstatus Lunas.</p>
              </div>
            </div>

            {/* Service Volume Breakdown */}
            <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 space-y-4 lg:col-span-2">
              <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-500" />
                <span>Distribusi Kategori Servis</span>
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Laptop', count: tickets.filter(t => t.category === 'laptop').length, color: 'text-amber-500' },
                  { label: 'PC Desktop', count: tickets.filter(t => t.category === 'pc_desktop').length, color: 'text-amber-500' },
                  { label: 'Rakit PC Gaming', count: tickets.filter(t => t.category === 'pc_assembly').length, color: 'text-neutral-300' },
                  { label: 'Konsultasi IT', count: tickets.filter(t => t.category === 'consultation').length, color: 'text-amber-400' },
                ].map((item, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-1">
                    <span className="text-[11px] text-slate-400">{item.label}</span>
                    <p className={`font-heading font-extrabold text-2xl ${item.color} font-mono`}>
                      {item.count}
                    </p>
                    <span className="text-[10px] text-slate-500">Perangkat</span>
                  </div>
                ))}
              </div>

              {/* Status Pipeline Tracker */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <span className="text-xs font-semibold text-white">Pipeline Status Keseluruhan</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2 rounded-lg bg-slate-900 flex justify-between">
                    <span className="text-amber-400">Pending:</span>
                    <span className="font-mono font-bold text-white">{tickets.filter(t => t.status === 'pending').length}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 flex justify-between">
                    <span className="text-amber-500">Pengerjaan:</span>
                    <span className="font-mono font-bold text-white">{tickets.filter(t => t.status === 'repairing').length}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 flex justify-between">
                    <span className="text-neutral-400">Siap Ambil:</span>
                    <span className="font-mono font-bold text-white">{readyPickup}</span>
                  </div>
                  <div className="p-2 rounded-lg bg-slate-900 flex justify-between">
                    <span className="text-amber-500">Selesai:</span>
                    <span className="font-mono font-bold text-white">{completedServices}</span>
                  </div>
                </div>
              </div>

            </div>

          </div>

        </div>
      )}

      {/* Tab 3: Technicians Management */}
      {activeTab === 'technicians' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-bold text-xl text-white">Daftar Teknisi & Spesialisasi</h3>
            <button
              onClick={() => setIsAddingTech(true)}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-900/20"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Teknisi Baru</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {technicians.map((tech) => (
              <div key={tech.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-4">
                <div className="flex items-center gap-3">
                  <img
                    src={tech.avatarUrl}
                    alt={tech.name}
                    className="w-12 h-12 rounded-xl object-cover border border-amber-500/30"
                  />
                  <div>
                    <h4 className="font-heading font-bold text-white text-base">{tech.name}</h4>
                    <p className="text-xs text-amber-500">{tech.role}</p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-400">
                    <span>Tugas Aktif Saat Ini:</span>
                    <span className="font-mono font-bold text-amber-400">{tech.activeTasksCount} Unit</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Total Servis Berhasil:</span>
                    <span className="font-mono font-bold text-amber-500">{tech.completedTasksCount} Unit</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Kontak WhatsApp:</span>
                    <span className="text-slate-200">{tech.phone}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-slate-400">Spesialisasi:</span>
                  <div className="flex flex-wrap gap-1">
                    {tech.specialization.map((spec, i) => (
                      <span key={i} className="text-[10px] bg-slate-950 text-slate-300 px-2 py-0.5 rounded-md border border-slate-800">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Add Technician Modal */}
          {isAddingTech && (
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <h4 className="font-heading font-bold text-white text-base">Tambah Teknisi Lutek Padang</h4>
                  <button onClick={() => setIsAddingTech(false)} className="text-slate-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddTechnician} className="space-y-3 text-xs">
                  <div className="space-y-1">
                    <label className="block text-slate-300 font-medium">Nama Teknisi</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Rian Pratama"
                      value={newTechName}
                      onChange={(e) => setNewTechName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-medium">Jabatan / Role</label>
                    <input
                      type="text"
                      required
                      value={newTechRole}
                      onChange={(e) => setNewTechRole(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-medium">Nomor WhatsApp</label>
                    <input
                      type="text"
                      required
                      value={newTechPhone}
                      onChange={(e) => setNewTechPhone(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-slate-300 font-medium">Keahlian Utama</label>
                    <input
                      type="text"
                      required
                      value={newTechSpecialization}
                      onChange={(e) => setNewTechSpecialization(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="pt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingTech(false)}
                      className="w-1/2 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      className="w-1/2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-500 text-slate-950 font-bold"
                    >
                      Simpan Teknisi
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Tab 3: Portfolio & Instagram Reels */}
      {activeTab === 'portfolio' && (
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

          {/* Portfolio Items List */}
          {portfolios.length === 0 ? (
            <div className="p-12 rounded-2xl bg-neutral-900 border border-neutral-800 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto border border-amber-500/20">
                <Instagram className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-white text-base">Belum Ada Konten Portofolio</h4>
                <p className="text-xs text-neutral-400 max-w-md mx-auto">
                  Semua data dummy telah dikosongkan. Klik tombol di bawah untuk mulai menginput portofolio servis asli workshop Anda.
                </p>
              </div>
              <button
                onClick={() => {
                  resetPortfolioForm();
                  setIsAddingPortfolio(true);
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Input Portofolio Pertama</span>
              </button>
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
            <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
              <div className="w-full max-w-xl bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden p-6 space-y-4 my-6">
                <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
                  <h4 className="font-heading font-bold text-white text-base">
                    {editingPortfolioId ? 'Edit Konten Portofolio' : 'Tambah Portofolio / Dokumentasi Baru'}
                  </h4>
                  <button onClick={() => { setIsAddingPortfolio(false); resetPortfolioForm(); }} className="text-neutral-400 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Judul Konten / Kasus</label>
                      <input
                        type="text"
                        placeholder="Contoh: Asus ROG Mati Total Kena Air"
                        value={portTitle}
                        onChange={(e) => setPortTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Kategori Servis</label>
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
                      <label className="block text-neutral-300 font-medium">Model / Tipe Perangkat</label>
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
                    <label className="block text-neutral-300 font-medium">Deskripsi Kerusakan / Problem</label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: Unit short circuit di jalur power vCore 19V akibat tumpahan kopi..."
                      value={portProblem}
                      onChange={(e) => setPortProblem(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Solusi & Tindakan Teknisi</label>
                    <textarea
                      rows={2}
                      placeholder="Contoh: Re-soldering IC controller PWM + ganti dual MOSFET + stress test Furmark 2 jam stabil..."
                      value={portSolution}
                      onChange={(e) => setPortSolution(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-neutral-300 font-medium">Komponen Diganti (Pisahkan koma)</label>
                    <input
                      type="text"
                      placeholder="Contoh: MOSFET Nikos, IC PWM Controller, Thermal Pad Gelid"
                      value={portComponents}
                      onChange={(e) => setPortComponents(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">URL Foto / Thumbnail Gambar</label>
                      <input
                        type="url"
                        placeholder="https://..."
                        value={portThumbnailUrl}
                        onChange={(e) => setPortThumbnailUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-neutral-300 font-medium">Link Instagram Reels / Video Post</label>
                      <input
                        type="url"
                        placeholder="https://instagram.com/reel/..."
                        value={portInstagramUrl}
                        onChange={(e) => setPortInstagramUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="pt-3 flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setIsAddingPortfolio(false); resetPortfolioForm(); }}
                      className="w-1/2 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 font-semibold"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSavePortfolio}
                      disabled={!portTitle.trim() || !portDeviceModel.trim()}
                      className="w-1/2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-black font-bold"
                    >
                      {editingPortfolioId ? 'Simpan Perubahan' : 'Simpan Portofolio'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      )}

      {/* Tab 4: Settings & QRIS */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl mx-auto space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl space-y-6">
            <div className="space-y-1 border-b border-slate-800 pb-4">
              <h3 className="font-heading font-bold text-xl text-white">Profil Toko, Rekening & QRIS</h3>
              <p className="text-xs text-slate-400">Pengaturan ini akan ditampilkan di nota pembayaran dan WhatsApp invoice pelanggan.</p>
            </div>

            <form onSubmit={handleSaveCompanySettings} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block text-slate-300 font-medium">Nama Brand / Perusahaan</label>
                <input
                  type="text"
                  value={tempCompanyInfo.name}
                  onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-300 font-medium">Alamat Workshop / Toko</label>
                <input
                  type="text"
                  value={tempCompanyInfo.address}
                  onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-300 font-medium">No WhatsApp CS</label>
                  <input
                    type="text"
                    value={tempCompanyInfo.whatsappNumber}
                    onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, whatsappNumber: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-slate-300 font-medium">Username Instagram</label>
                  <input
                    type="text"
                    value={tempCompanyInfo.instagramHandle}
                    onChange={(e) => setTempCompanyInfo({ ...tempCompanyInfo, instagramHandle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-800 space-y-3">
                <span className="font-bold text-amber-500">Informasi Bank Transfer:</span>
                
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-slate-400">Bank</label>
                    <input
                      type="text"
                      value={tempCompanyInfo.bankAccount.bankName}
                      onChange={(e) => setTempCompanyInfo({
                        ...tempCompanyInfo,
                        bankAccount: { ...tempCompanyInfo.bankAccount, bankName: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                    />
                  </div>

                  <div className="space-y-1 col-span-2">
                    <label className="block text-slate-400">Nomor Rekening</label>
                    <input
                      type="text"
                      value={tempCompanyInfo.bankAccount.accountNumber}
                      onChange={(e) => setTempCompanyInfo({
                        ...tempCompanyInfo,
                        bankAccount: { ...tempCompanyInfo.bankAccount, accountNumber: e.target.value }
                      })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400">Atas Nama Rekening</label>
                  <input
                    type="text"
                    value={tempCompanyInfo.bankAccount.accountHolder}
                    onChange={(e) => setTempCompanyInfo({
                      ...tempCompanyInfo,
                      bankAccount: { ...tempCompanyInfo.bankAccount, accountHolder: e.target.value }
                    })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg"
              >
                <Save className="w-4 h-4" />
                <span>{isSavedCompany ? 'Tersimpan dengan Sukses!' : 'Simpan Pengaturan'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Quick Edit Ticket Modal */}
      {editingTicket && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950">
              <div>
                <h3 className="font-heading font-bold text-white text-base">
                  Update Pengerjaan Tiket: {editingTicket.id}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {editingTicket.customerName} • {editingTicket.deviceBrand} {editingTicket.deviceModel}
                </p>
              </div>
              <button
                onClick={() => setEditingTicket(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto text-xs">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Status Selection */}
                <div className="space-y-1">
                  <label className="block text-slate-300 font-medium">Status Pengerjaan</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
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
                  <label className="block text-slate-300 font-medium">Teknisi Penanggung Jawab</label>
                  <select
                    value={editTechnician}
                    onChange={(e) => setEditTechnician(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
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
                <label className="block text-slate-300 font-medium">Hasil Diagnosa & Analisa Teknisi</label>
                <textarea
                  rows={2}
                  value={editDiagnosis}
                  onChange={(e) => setEditDiagnosis(e.target.value)}
                  placeholder="Contoh: Terjadi short pada jalur power 3V/5V motherboard karena korosi..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Financial Costs */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-950 border border-slate-800">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-medium">Biaya Sparepart (Rp)</label>
                  <input
                    type="number"
                    value={editSparepartCost}
                    onChange={(e) => setEditSparepartCost(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-medium">Biaya Jasa Servis (Rp)</label>
                  <input
                    type="number"
                    value={editServiceFee}
                    onChange={(e) => setEditServiceFee(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-white font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-medium">Total Tagihan (Rp)</label>
                  <div className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-amber-500 font-mono font-bold text-xs flex items-center">
                    {(Number(editSparepartCost) + Number(editServiceFee)).toLocaleString('id-ID')}
                  </div>
                </div>
              </div>

              {/* Payment & Warranty */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-slate-300 font-medium">Status Pembayaran</label>
                  <select
                    value={editPaymentStatus}
                    onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="unpaid">Belum Dibayar (Unpaid)</option>
                    <option value="down_payment">Uang Muka / DP</option>
                    <option value="paid">LUNAS (Paid)</option>
                    <option value="refunded">Refund</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-300 font-medium">Masa Garansi</label>
                  <input
                    type="text"
                    value={editWarranty}
                    onChange={(e) => setEditWarranty(e.target.value)}
                    placeholder="Contoh: 30 Hari Garansi Lutek"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Add Progress Log Step */}
              <div className="pt-2 border-t border-slate-800 space-y-2">
                <label className="block text-amber-500 font-bold">
                  Tambah Catatan Log Progres Baru (Akan tampil di tracker pelanggan):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Nama Teknisi"
                    value={newProgressTech}
                    onChange={(e) => setNewProgressTech(e.target.value)}
                    className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                  <input
                    type="text"
                    placeholder="Deskripsi langkah pengerjaan (misal: Komponen IC diganti & solder ulang)..."
                    value={newProgressNote}
                    onChange={(e) => setNewProgressNote(e.target.value)}
                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white"
                  />
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-slate-800 bg-slate-950">
              <button
                type="button"
                onClick={() => setEditingTicket(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs"
              >
                Batal
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => sendWhatsAppUpdate(editingTicket)}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Kirim WA</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveTicket}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-500 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-md shadow-amber-900/20"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

import React, { useState } from 'react';
import { 
  X, 
  Laptop, 
  User, 
  Phone, 
  MapPin, 
  Wrench, 
  ShieldCheck, 
  DollarSign, 
  CheckCircle2, 
  Printer, 
  MessageCircle,
  PlusCircle,
  Key,
  Package,
  Share2,
  Check,
  Copy,
  ListOrdered,
  Cpu
} from 'lucide-react';
import { ServiceTicket, Technician, CompanyInfo, DeviceType, ServiceCategory, StaffUser } from '../../types';
import { StorageService } from '../../services/storage';
import { sendTicketNotificationEmail } from '../../services/mail';
import { RupiahInput } from './RupiahInput';
import { formatWhatsAppNumber } from '../../utils/phone';
import { calculateQueueInfo } from '../../utils/queue';

interface WalkInTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  technicians?: { id: string; name: string; role?: string }[];
  companyInfo?: CompanyInfo;
  currentStaffUser?: StaffUser | null;
  isAdminAuthenticated?: boolean;
  onRequireLogin?: () => void;
  onSuccess: (newTicket: ServiceTicket) => void;
}

export const WalkInTicketModal: React.FC<WalkInTicketModalProps> = ({
  isOpen,
  onClose,
  technicians = [],
  companyInfo,
  currentStaffUser = null,
  isAdminAuthenticated = false,
  onRequireLogin,
  onSuccess,
}) => {
  // Sync with live registered staff users in the system
  const staffList = StorageService.getStaffUsers();
  const techList: { id: string; name: string; role?: string }[] = (technicians && technicians.length > 0)
    ? technicians
    : (staffList.length > 0
        ? staffList.map(s => ({ id: s.id, name: s.name, role: s.roleLabel || (s.role === 'owner' ? 'Owner' : 'Teknisi') }))
        : [{ id: 'admin', name: 'Admin LUTECH', role: 'Teknisi Utama' }]);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('Kota Padang');
  
  const [deviceType, setDeviceType] = useState<DeviceType>('laptop');
  const [deviceBrand, setDeviceBrand] = useState('Asus');
  const [deviceModel, setDeviceModel] = useState('');
  const [deviceSerial, setDeviceSerial] = useState('');
  const [deviceSpecs, setDeviceSpecs] = useState('');
  const [devicePassword, setDevicePassword] = useState('');
  
  const [includedAccessories, setIncludedAccessories] = useState<string[]>(['Unit Utama', 'Charger / Adaptor']);
  const [customAccInput, setCustomAccInput] = useState('');
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>('mati_total');
  const [problemDescription, setProblemDescription] = useState('');
  
  const initialTech = currentStaffUser?.role === 'technician'
    ? currentStaffUser.name
    : (currentStaffUser?.name || techList[0]?.name || 'Admin LUTECH');

  const [assignedTechnician, setAssignedTechnician] = useState<string>(initialTech);
  const [estimatedCompletion, setEstimatedCompletion] = useState<string>('1-2 Hari Kerja');
  const [estimatedCost, setEstimatedCost] = useState<number>(150000);
  const [downPayment, setDownPayment] = useState<number>(0);
  const [technicianNotes, setTechnicianNotes] = useState('');

  const [createdTicket, setCreatedTicket] = useState<ServiceTicket | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedShareLink, setCopiedShareLink] = useState(false);

  const handleCopyShareLink = () => {
    const origin = window.location.origin || 'https://lutech.luthfiserver.site';
    const link = `${origin}/?form=walkin`;
    navigator.clipboard.writeText(link).then(() => {
      setCopiedShareLink(true);
      setTimeout(() => setCopiedShareLink(false), 2500);
    });
  };

  // Auto-sync assigned technician whenever modal opens or techList changes
  React.useEffect(() => {
    if (isOpen) {
      if (currentStaffUser?.role === 'technician') {
        setAssignedTechnician(currentStaffUser.name);
      } else if (!assignedTechnician || !techList.some(t => t.name === assignedTechnician)) {
        setAssignedTechnician(currentStaffUser?.name || techList[0]?.name || 'Admin LUTECH');
      }
    }
  }, [isOpen, techList, currentStaffUser]);

  if (!isOpen) return null;

  // Security Guard: Prevent public clients from accessing cashier POS and creating fake receipts
  if (!isAdminAuthenticated && !currentStaffUser) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-3xl p-6 text-center space-y-4 shadow-2xl">
          <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-500 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <div>
            <h3 className="font-heading font-black text-lg text-white">Akses Khusus Kasir & Teknisi</h3>
            <p className="text-xs text-neutral-400 mt-1.5 leading-relaxed">
              Formulir penerimaan unit dan cetak nota fisik resmi hanya dapat diakses oleh staf LUTECH Padang yang telah masuk ke sistem.
            </p>
          </div>
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                if (onRequireLogin) onRequireLogin();
              }}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-all shadow-md cursor-pointer"
            >
              Masuk ke Akun Staf / Admin
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-750 text-neutral-400 hover:text-white text-xs transition-colors cursor-pointer"
            >
              Tutup & Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleToggleAccessory = (acc: string) => {
    if (includedAccessories.includes(acc)) {
      setIncludedAccessories(includedAccessories.filter(a => a !== acc));
    } else {
      setIncludedAccessories([...includedAccessories, acc]);
    }
  };

  const handleAddCustomAccessory = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = customAccInput.trim();
    if (clean && !includedAccessories.includes(clean)) {
      setIncludedAccessories([...includedAccessories, clean]);
      setCustomAccInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !deviceModel.trim()) return;

    const fullIssueDesc = `${problemDescription.trim()}${
      devicePassword ? ` | [PIN/Password Unit: ${devicePassword}]` : ''
    }${
      includedAccessories.length > 0 ? ` | [Kelengkapan: ${includedAccessories.join(', ')}]` : ''
    }`;

    const newTicketData: Partial<ServiceTicket> = {
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerAddress: customerAddress.trim() || 'Kota Padang',
      city: 'Padang',
      deviceType,
      deviceBrand: deviceBrand.trim(),
      deviceModel: deviceModel.trim(),
      deviceSerial: deviceSerial.trim() || '-',
      devicePassword: devicePassword.trim(),
      accessories: includedAccessories,
      deviceSpecs: deviceSpecs.trim(),
      serviceCategory,
      category: deviceType === 'pc' ? 'pc_desktop' : deviceType === 'custom_pc' ? 'pc_assembly' : 'laptop',
      problemDescription: fullIssueDesc,
      issueDescription: fullIssueDesc,
      symptoms: [serviceCategory.replace(/_/g, ' ')],
      deliveryType: 'dropoff',
      status: 'diagnosing',
      technicianName: assignedTechnician,
      assignedTechnician,
      diagnosis: 'Unit diterima di workshop LUTECH, sedang dalam antrian inspeksi teknisi.',
      diagnosedProblem: 'Unit diterima di workshop LUTECH, sedang dalam antrian inspeksi teknisi.',
      serviceFee: estimatedCost,
      sparepartCost: 0,
      laborFee: estimatedCost,
      partsFee: 0,
      technicianCommission: Math.round(estimatedCost * 0.5),
      totalFee: estimatedCost,
      paidAmount: downPayment,
      paymentStatus: downPayment >= estimatedCost && estimatedCost > 0 ? 'paid' : downPayment > 0 ? 'down_payment' : 'unpaid',
      warranty: '30 Hari Garansi Resmi LUTECH',
      estimatedCompletion: estimatedCompletion.trim() || '1-2 Hari Kerja',
      technicianNotes: technicianNotes.trim() || 'Diterima langsung dari pelanggan di workshop.',
      createdById: currentStaffUser?.id || 'staff-owner-admin',
      createdByName: currentStaffUser?.name || 'Admin LUTECH',
    };

    const created = StorageService.createTicket(newTicketData);
    sendTicketNotificationEmail(created, companyInfo);

    setCreatedTicket(created);
    onSuccess(created);
  };

  const sendWhatsAppReceipt = (ticket: ServiceTicket) => {
    const origin = window.location.origin || 'https://lutech.luthfiserver.site';
    const trackingUrl = `${origin}/?track=${encodeURIComponent(ticket.id)}`;
    const allT = StorageService.getTickets();
    const qInfo = calculateQueueInfo(ticket, allT, companyInfo?.dailyCapacity || 2);

    const queueStr = qInfo.isActive
      ? `Giliran Ke-${qInfo.queueNumber} (${qInfo.aheadCount === 0 ? 'Siap diproses / giliran pertama' : `Tersisa ${qInfo.aheadCount} unit di depan`})`
      : 'Giliran pertama (Siap diproses)';
    const estStr = qInfo.isActive && qInfo.estimatedDateFormatted
      ? `${qInfo.estimatedDateFormatted} (kapasitas ~${companyInfo?.dailyCapacity || 2} unit/hari)`
      : 'Menunggu Diagnosa Teknisi (~2 unit/hari)';

    const totalFee = Number(ticket.totalFee || 0);
    const paidAmount = Number(ticket.paidAmount || 0);
    const unpaid = Math.max(0, totalFee - paidAmount);
    let costText = '• Menunggu Hasil Pengecekan & Konfirmasi Teknisi';
    if (totalFee > 0) {
      costText = `• Estimasi Total: Rp ${totalFee.toLocaleString('id-ID')}` +
        (paidAmount > 0 
          ? `\n• Uang Muka (DP): Rp ${paidAmount.toLocaleString('id-ID')}\n• Sisa Pembayaran: Rp ${unpaid.toLocaleString('id-ID')}` 
          : '');
    }

    const kelengkapan = ticket.accessories && ticket.accessories.length > 0
      ? (Array.isArray(ticket.accessories) ? ticket.accessories.join(', ') : ticket.accessories)
      : 'Unit Utama';

    const text = encodeURIComponent(
      `*LUTECH PADANG — TANDA TERIMA SERVIS*\n` +
      `──────────────────────────\n\n` +
      `Halo Kak *${ticket.customerName}*, terima kasih telah mempercayakan perbaikan unit Anda kepada LUTECH Padang! 🙏\n\n` +
      `Unit Anda telah resmi kami terima di workshop dengan rincian berikut:\n\n` +
      `📋 *DETAIL UNIT & KELUHAN*\n` +
      `• *No. Tiket:* *${ticket.id}*\n` +
      `• *Perangkat:* ${ticket.deviceBrand} ${ticket.deviceModel || ''}\n` +
      (ticket.deviceSerial && ticket.deviceSerial !== '-' ? `• *Serial Number (SN):* ${ticket.deviceSerial}\n` : '') +
      (ticket.deviceSpecs ? `• *Spesifikasi:* ${ticket.deviceSpecs}\n` : '') +
      `• *Keluhan:* ${ticket.problemDescription || '-'}\n` +
      `• *Kelengkapan:* ${kelengkapan}\n\n` +
      `⏱️ *STATUS ANTREAN & ESTIMASI*\n` +
      `• *Antrean:* ${queueStr}\n` +
      `• *Estimasi:* ${estStr}\n` +
      `• *Teknisi:* ${ticket.assignedTechnician || 'Tim Teknisi LUTECH'}\n` +
      `• *Petugas Kasir:* ${ticket.createdByName || currentStaffUser?.name || 'Admin LUTECH'}\n\n` +
      `💰 *ESTIMASI BIAYA*\n` +
      `${costText}\n\n` +
      `──────────────────────────\n` +
      `🔍 *Pantau Progres Servis Real-Time:*\n` +
      `Kakak dapat memantau foto kondisi komponen, perkembangan pengerjaan, dan nota servis kapan saja di link berikut:\n` +
      `👉 ${trackingUrl}\n\n` +
      `📍 *Workshop LUTECH Padang:*\n` +
      `Jl. Jayapura No. F19, Ulak Karang Sel., Padang Utara\n` +
      `📞 WhatsApp Workshop: 0858-0578-6626\n\n` +
      `_Unit akan segera kami periksa secara menyeluruh. Tim teknisi kami akan segera mengabari Kakak begitu diagnosa selesai._ 😊`
    );
    const cleanPhone = formatWhatsAppNumber(ticket.customerPhone);
    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
      <div className="w-full max-w-2xl bg-neutral-900 border border-neutral-800 rounded-3xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
        
        {/* Header */}
        <div className="flex items-start sm:items-center justify-between border-b border-neutral-800 p-5 sm:p-6 bg-neutral-950/60 shrink-0 gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-500 border border-amber-500/30">
                POS Intake Form • Khusus Staf Kasir Workshop
              </span>
            </div>
            <h3 className="font-heading font-extrabold text-base sm:text-xl text-white flex items-center gap-2">
              <PlusCircle className="w-5 h-5 text-amber-500 shrink-0" />
              <span>Input Tiket Servis (Pelanggan Datang)</span>
            </h3>
            <p className="text-[11px] sm:text-xs text-neutral-400">
              Formulir penerimaan unit langsung di meja service LUTECH Padang oleh teknisi / kasir.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-colors cursor-pointer"
            title="Tutup"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success Confirmation Card */}
        {createdTicket ? (() => {
          const createdQueueInfo = calculateQueueInfo(createdTicket, StorageService.getTickets(), companyInfo?.dailyCapacity || 2);
          return (
          <div className="p-6 sm:p-8 space-y-4 text-center overflow-y-auto overscroll-contain flex-1">
            <div className="p-6 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 space-y-4 text-center">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1">
                <h4 className="font-heading font-bold text-white text-lg">Tiket Servis Berhasil Diterbitkan!</h4>
                <p className="text-xs text-neutral-300">
                  Nomor Tiket: <strong className="font-mono text-amber-400 text-base">{createdTicket.id}</strong>
                </p>
                <p className="text-[11px] text-neutral-400">
                  Data unit telah masuk ke antrean teknisi ({createdTicket.assignedTechnician}).
                </p>
              </div>

              {createdQueueInfo.isActive && (
                <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between text-left text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-lg bg-amber-500 text-neutral-950 font-black flex flex-col items-center justify-center font-mono">
                      <span className="text-[9px] uppercase leading-none">Antrean</span>
                      <span className="text-base leading-none">#{createdQueueInfo.queueNumber}</span>
                    </div>
                    <div>
                      <div className="text-neutral-200 font-bold">
                        Urutan ke-{createdQueueInfo.queueNumber} dari {createdQueueInfo.totalActive} unit aktif
                      </div>
                      <div className="text-[11px] text-amber-400">
                        {createdQueueInfo.aheadCount === 0 ? 'Giliran pertama langsung dikerjakan' : `Tersisa ${createdQueueInfo.aheadCount} laptop/PC di depan`}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-neutral-400">Target Selesai:</div>
                    <div className="text-xs font-bold text-emerald-400 font-mono">
                      {createdTicket.estimatedCompletion || '1-2 Hari Kerja'}
                    </div>
                    <div className="text-[10px] text-neutral-500">Target Teknisi</div>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => sendWhatsAppReceipt(createdTicket)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Kirim Resi ke WhatsApp Pelanggan</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const origin = window.location.origin || 'https://lutech.luthfiserver.site';
                    const url = `${origin}/?track=${encodeURIComponent(createdTicket.id)}`;
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                      navigator.clipboard.writeText(url);
                    }
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2500);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 border transition-all cursor-pointer ${
                    copiedLink
                      ? 'bg-amber-500 text-neutral-950 border-amber-400 font-extrabold'
                      : 'bg-neutral-800 hover:bg-neutral-700 text-amber-400 border-neutral-700'
                  }`}
                >
                  {copiedLink ? (
                    <>
                      <Check className="w-4 h-4 text-neutral-950" />
                      <span>Link Lacak Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4 text-amber-400" />
                      <span>Salin Link Lacak</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => window.open(`/invoice/${encodeURIComponent(createdTicket.id)}`, '_blank')}
                  className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center gap-2 border border-neutral-700 transition-colors cursor-pointer"
                >
                  <Printer className="w-4 h-4 text-amber-400" />
                  <span>Cetak Nota Penerimaan</span>
                </button>
              </div>

              <div className="pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-neutral-400 hover:text-neutral-200 underline"
                >
                  Tutup Jendela Ini
                </button>
              </div>
            </div>
          </div>
          );
        })() : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs p-5 sm:p-6 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
            
            {/* Bagian 1: Data Pelanggan */}
            <div className="space-y-3 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
              <h4 className="font-semibold text-neutral-200 flex items-center gap-1.5 text-xs">
                <User className="w-4 h-4 text-amber-500" />
                <span>1. Identitas Pelanggan</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-400">Nama Lengkap Pelanggan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Rahmat Hidayat"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Nomor WhatsApp Aktif *</label>
                  <input
                    type="tel"
                    required
                    placeholder="0812-xxxx-xxxx"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-neutral-400">Alamat / Wilayah (Padang)</label>
                <input
                  type="text"
                  placeholder="Contoh: Jl. Khatib Sulaiman / Ulak Karang"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Bagian 2: Data Perangkat */}
            <div className="space-y-3 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
              <h4 className="font-semibold text-neutral-200 flex items-center gap-1.5 text-xs">
                <Laptop className="w-4 h-4 text-amber-500" />
                <span>2. Spesifikasi Unit & Kelengkapan</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-400">Tipe Perangkat</label>
                  <select
                    value={deviceType}
                    onChange={(e) => setDeviceType(e.target.value as DeviceType)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="laptop">Laptop / Notebook</option>
                    <option value="pc">PC Desktop / Tower</option>
                    <option value="custom_pc">Rakit PC Gaming</option>
                    <option value="aio">All-In-One (AIO)</option>
                    <option value="macbook">MacBook / iMac</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Merk / Brand</label>
                  <input
                    type="text"
                    required
                    placeholder="Asus, Lenovo, Acer, HP, Dell, Apple"
                    value={deviceBrand}
                    onChange={(e) => setDeviceBrand(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Seri / Model Lengkap *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: ROG Strix G15 / Ideapad 3"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-400">Nomor Seri / Serial Number (SN)</label>
                  <input
                    type="text"
                    placeholder="Contoh: SN-88291X / Cek di bawah casing"
                    value={deviceSerial}
                    onChange={(e) => setDeviceSerial(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400 flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-amber-500" />
                    <span>Spesifikasi Unit (Processor, RAM, Storage)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Core i5-1135G7, RAM 16GB, SSD 512GB NVMe"
                    value={deviceSpecs}
                    onChange={(e) => setDeviceSpecs(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-400 flex items-center gap-1">
                    <Key className="w-3 h-3 text-amber-500" />
                    <span>PIN / Password Windows/Mac (Untuk QC Testing)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Jika ada sandi (misal: 123456 / Tidak ada)"
                    value={devicePassword}
                    onChange={(e) => setDevicePassword(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 font-mono text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400 flex items-center gap-1">
                    <Package className="w-3 h-3 text-amber-500" />
                    <span>Kelengkapan yang Ditinggal:</span>
                  </label>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {['Unit Utama', 'Charger / Adaptor', 'Tas Laptop', 'Mouse / Aksesoris', 'Box / Dus', 'Kabel Power'].map((acc) => (
                      <button
                        type="button"
                        key={acc}
                        onClick={() => handleToggleAccessory(acc)}
                        className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                          includedAccessories.includes(acc)
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                            : 'bg-neutral-900 text-neutral-400 border border-neutral-800'
                        }`}
                      >
                        {includedAccessories.includes(acc) ? '✓ ' : '+ '}
                        {acc}
                      </button>
                    ))}
                    {includedAccessories.filter(a => !['Unit Utama', 'Charger / Adaptor', 'Tas Laptop', 'Mouse / Aksesoris', 'Box / Dus', 'Kabel Power'].includes(a)).map(customAcc => (
                      <span
                        key={customAcc}
                        className="px-2 py-1 rounded-lg text-[10px] font-semibold bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center gap-1"
                      >
                        ✓ {customAcc}
                        <button
                          type="button"
                          onClick={() => handleToggleAccessory(customAcc)}
                          className="hover:text-red-400 ml-1 text-xs cursor-pointer font-bold"
                          title="Hapus"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5 pt-1.5">
                    <input
                      type="text"
                      placeholder="+ Kelengkapan lain (contoh: Dongle, Stylus, Flashdisk)"
                      value={customAccInput}
                      onChange={(e) => setCustomAccInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomAccessory();
                        }
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 text-[11px] text-white focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddCustomAccessory()}
                      className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-750 text-neutral-200 text-[11px] font-semibold cursor-pointer shrink-0"
                    >
                      + Tambah
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Bagian 3: Kerusakan & Diagnosa Awal */}
            <div className="space-y-3 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
              <h4 className="font-semibold text-neutral-200 flex items-center gap-1.5 text-xs">
                <Wrench className="w-4 h-4 text-amber-500" />
                <span>3. Keluhan & Kategori Kerusakan</span>
              </h4>

              <div className="space-y-1">
                <label className="block text-neutral-400">Kategori Masalah</label>
                <select
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value as ServiceCategory)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="mati_total">Mati Total / No Power / Kena Air</option>
                  <option value="no_display">Mesin Nyala Tapi Layar Blank Hitam</option>
                  <option value="bluescreen">Blue Screen / Sering Mati Mendadak / Hang</option>
                  <option value="overheating">Overheating / Kipas Bising / Butuh Thermal Paste</option>
                  <option value="layar_lcd">Ganti Layar LCD / Garis / Pecah</option>
                  <option value="keyboard_touchpad">Keyboard Eror / Mengetik Sendiri / Trackpad</option>
                  <option value="engsel_casing">Engsel Patah / Body Retak / Restorasi</option>
                  <option value="upgrade_ssd_ram">Upgrade SSD NVMe / Tambah RAM / Rakit PC</option>
                  <option value="software_os">Instal Ulang Windows / Recovery Data / Driver</option>
                  <option value="lainnya">Lainnya / Konsultasi Pengecekan</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-neutral-400">Rincian Keluhan Pelanggan *</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Ceritakan kronologi kerusakan dari pelanggan..."
                  value={problemDescription}
                  onChange={(e) => setProblemDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>
            </div>

            {/* Bagian 4: Penugasan Teknisi & Biaya */}
            <div className="space-y-3 p-4 rounded-2xl bg-neutral-950 border border-neutral-800">
              <h4 className="font-semibold text-neutral-200 flex items-center gap-1.5 text-xs">
                <DollarSign className="w-4 h-4 text-amber-500" />
                <span>4. Penugasan & Estimasi Biaya</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-400">Teknisi Penanggung Jawab</label>
                  <select
                    value={assignedTechnician}
                    onChange={(e) => setAssignedTechnician(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500"
                  >
                    {techList.map((t) => (
                      <option key={t.id} value={t.name}>{t.name} {t.role ? `(${t.role})` : ''}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Target Estimasi Selesai</label>
                  <input
                    type="text"
                    value={estimatedCompletion}
                    onChange={(e) => setEstimatedCompletion(e.target.value)}
                    placeholder="Contoh: 1-2 Hari Kerja / Besok Sore"
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs font-semibold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Estimasi Biaya Awal (Rp)</label>
                  <RupiahInput
                    value={estimatedCost}
                    onChange={setEstimatedCost}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-400">Uang Muka / DP (Rp)</label>
                  <RupiahInput
                    value={downPayment}
                    onChange={setDownPayment}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-emerald-400 font-mono focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={onClose}
                className="w-1/3 py-3 rounded-2xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                className="w-2/3 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-extrabold flex items-center justify-center gap-2 shadow-xl shadow-amber-900/20 transition-all"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Terbitkan Tiket & Cetak Resi</span>
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

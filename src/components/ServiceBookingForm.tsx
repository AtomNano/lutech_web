import React, { useState, useEffect } from 'react';
import { 
  Laptop, 
  Monitor, 
  Cpu, 
  Wrench, 
  CheckCircle2, 
  Phone, 
  User, 
  MapPin, 
  AlertTriangle, 
  Share2, 
  ArrowRight, 
  Copy, 
  Sparkles,
  X,
  Clock,
  ShieldCheck,
  Send,
  Receipt,
  Key,
  Package
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CompanyInfo, DeliveryType, DeviceType, ServiceCategory, ServiceTicket } from '../types';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';

interface ServiceBookingFormProps {
  isOpen?: boolean;
  onClose?: () => void;
  onTicketCreated?: (_ticket: ServiceTicket) => void;
  onBookingSuccess?: (_ticket: ServiceTicket) => void;
  initialCategory?: ServiceCategory;
  prefilledCategory?: ServiceCategory;
  prefilledData?: {
    deviceType?: DeviceType;
    deviceBrand?: string;
    description?: string;
    serviceTitle?: string;
    serviceCategory?: ServiceCategory;
    symptoms?: string[];
  };
  companyInfo?: CompanyInfo;
  onOpenAiConsultant?: () => void;
}

const COMMON_SYMPTOMS = [
  'Mati total / tidak ada respon',
  'Lampu charger nyala tapi layar gelap (Blank)',
  'Layar pecah / retak / bergaris',
  'Engsel patah / casing terangkat',
  'Suhu sangat panas / kipas meraung kencang',
  'Sering blue screen (BSOD) / restart sendiri',
  'Keyboard beberapa tombol tidak jalan',
  'Kena tumpahan air / cairan (Water Damage)',
  'Kapasitas penyimpanan / RAM penuh lambat',
  'Mau rakit PC baru dari awal',
  'Lainnya (Wajib tulis detail di kolom Deskripsi)'
];

export const ServiceBookingForm: React.FC<ServiceBookingFormProps> = ({
  isOpen = true,
  onClose,
  onTicketCreated,
  onBookingSuccess,
  initialCategory = 'mati_total',
  prefilledCategory,
  prefilledData,
  companyInfo = initialCompanyInfo,
  onOpenAiConsultant: _onOpenAiConsultant,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [deviceType, setDeviceType] = useState<DeviceType>('laptop');
  const [deviceBrand, setDeviceBrand] = useState('');
  const [deviceModel, setDeviceModel] = useState('');
  const [deviceSerial, setDeviceSerial] = useState('');
  const [devicePassword, setDevicePassword] = useState('');
  const [deviceSpecs, setDeviceSpecs] = useState('');
  const [accessories, setAccessories] = useState<string[]>(['Unit Utama', 'Charger / Adaptor']);
  const [customAccInput, setCustomAccInput] = useState('');
  const [serviceCategory, setServiceCategory] = useState<ServiceCategory>(prefilledCategory || initialCategory);
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [customSymptom, setCustomSymptom] = useState('');
  const [problemDescription, setProblemDescription] = useState('');
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('dropoff');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState<ServiceTicket | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (prefilledCategory) {
      setServiceCategory(prefilledCategory);
    }
  }, [prefilledCategory]);

  useEffect(() => {
    if (prefilledData) {
      if (prefilledData.deviceType) setDeviceType(prefilledData.deviceType);
      if (prefilledData.deviceBrand) setDeviceBrand(prefilledData.deviceBrand);
      if (prefilledData.description) setProblemDescription(prefilledData.description);
      if (prefilledData.serviceCategory) setServiceCategory(prefilledData.serviceCategory);
      if (prefilledData.symptoms && prefilledData.symptoms.length > 0) {
        setSymptoms(prefilledData.symptoms);
      }
    }
  }, [prefilledData]);

  if (!isOpen) return null;

  const toggleSymptom = (item: string) => {
    if (symptoms.includes(item)) {
      setSymptoms(symptoms.filter(s => s !== item));
    } else {
      setSymptoms([...symptoms, item]);
    }
  };

  const handleSubmitOk = (newTicket: ServiceTicket) => {
    if (onTicketCreated) onTicketCreated(newTicket);
    if (onBookingSuccess) onBookingSuccess(newTicket);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Prevent abuse: limit active tickets per customer
    const existingTickets = StorageService.getTickets();
    const activeCustomerTickets = existingTickets.filter(t => 
      t.customerPhone === customerPhone.trim() && 
      ['pending', 'diagnosing', 'waiting_approval'].includes(t.status) &&
      !t.isDeleted
    );

    if (activeCustomerTickets.length >= 2) {
      alert(`Maaf, Anda tidak dapat membuat tiket baru karena masih memiliki ${activeCustomerTickets.length} tiket servis yang sedang aktif/dalam antrean. Harap tunggu hingga servis sebelumnya selesai.`);
      return;
    }

    if (!customerName.trim() || !customerPhone.trim() || !deviceBrand.trim() || !problemDescription.trim()) {
      alert('Mohon lengkapi Nama, No. WhatsApp, Tipe/Merk Perangkat, dan Deskripsi Kendala.');
      return;
    }
    
    const hasLainnya = symptoms.includes('Lainnya (Wajib tulis detail di kolom Deskripsi)');
    if (hasLainnya && customSymptom.trim().length < 5) {
      alert('Anda memilih kendala "Lainnya". Mohon isi detail keluhan pada kolom teks spesifik yang muncul (minimal 5 karakter).');
      return;
    }

    setIsSubmitting(true);
    
    const finalSymptoms = symptoms.map(s => 
      s === 'Lainnya (Wajib tulis detail di kolom Deskripsi)' ? `Lainnya: ${customSymptom.trim()}` : s
    );


    try {
      const newTicket = StorageService.createTicket({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim() || 'Kota Padang',
        city: 'Kota Padang',
        deviceType,
        deviceBrand: deviceBrand.trim(),
        deviceModel: deviceModel.trim() || deviceBrand.trim(),
        deviceSerial: deviceSerial.trim() || undefined,
        devicePassword: devicePassword.trim() || undefined,
        accessories: accessories.length > 0 ? accessories : ['Unit Utama'],
        deviceSpecs: deviceSpecs.trim() || undefined,
        serviceCategory,
        problemDescription: problemDescription.trim(),
        symptoms: finalSymptoms,
        deliveryType,
        status: 'pending',
        statusNotes: 'Tiket berhasil dibuat online. Menunggu penerimaan unit di workshop LUTECH Padang.',
        technicianName: 'Tim Teknisi LUTECH Padang',
        repairItems: [],
        laborFee: 0,
        partsFee: 0,
        discount: 0,
        totalFee: 0,
        paidAmount: 0,
        paymentStatus: 'unpaid',
        media: [],
        estimatedCompletion: 'Menunggu konfirmasi diagnosa',
        technicianNotes: 'Didaftarkan melalui form website LUTECH Padang.'
      });

      // Send background notification to technician (Email & WhatsApp Webhook)
      fetch('/api/notify-new-ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: newTicket.id,
          customerName: newTicket.customerName,
          customerPhone: newTicket.customerPhone,
          customerAddress: newTicket.customerAddress,
          deviceBrand: newTicket.deviceBrand,
          deviceType: newTicket.deviceType,
          problemDescription: newTicket.problemDescription,
          symptoms: newTicket.symptoms,
          deliveryType: newTicket.deliveryType,
          technicianEmail: safeCompany.technicianEmail || 'luthfi2264a@gmail.com',
          enableEmail: safeCompany.enableEmailNotification !== false,
          webhookUrl: safeCompany.whatsappWebhookUrl,
          webhookToken: safeCompany.whatsappWebhookToken
        })
      }).catch((notifErr) => {
        console.warn('Background notification dispatch warning:', notifErr);
      });

      // trigger confetti celebration
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });

      setCreatedTicket(newTicket);
      handleSubmitOk(newTicket);
    } catch (err) {
      console.error('Failed to create ticket', err);
      alert('Terjadi kesalahan saat membuat tiket servis.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyTicketId = () => {
    if (createdTicket) {
      navigator.clipboard.writeText(createdTicket.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const getWhatsAppShareUrl = () => {
    if (!createdTicket) return '#';
    const msg = `Halo Tim LUTECH Padang! 👋\nSaya sudah membuat tiket booking servis di website:\n\n*No. Tiket:* ${createdTicket.id}\n*Nama:* ${createdTicket.customerName}\n*Perangkat:* ${createdTicket.deviceBrand}\n*Kendala:* ${createdTicket.problemDescription}\n*Metode:* ${createdTicket.deliveryType === 'dropoff' ? 'Antar ke Workshop (Ulak Karang)' : createdTicket.deliveryType === 'pickup' ? 'Request Jemput Kurir Padang' : 'Kunjungan On-Site'}\n\nMohon dicek ya min. Terima kasih!`;
    return `https://wa.me/${safeCompany.whatsapp}?text=${encodeURIComponent(msg)}`;
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#141414] border border-neutral-200 dark:border-[#2B2B2B] rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
        
        {/* Header Modal */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-neutral-200 dark:border-[#2B2B2B] bg-neutral-50/80 dark:bg-[#0D0D0D] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#FFC107]/10 border border-amber-300 dark:border-[#FFC107]/30 flex items-center justify-center shrink-0 shadow-sm">
              <Wrench className="w-5 h-5 text-amber-600 dark:text-[#FFC107]" />
            </div>
            <div>
              <h2 className="font-heading font-black text-base sm:text-lg text-neutral-950 dark:text-white">
                {createdTicket ? 'Tiket Servis Berhasil Dibuat!' : 'Form Booking Servis PC & Laptop'}
              </h2>
              <p className="text-[11px] sm:text-xs text-neutral-600 dark:text-neutral-400 font-medium">
                {createdTicket ? 'Simpan nomor tiket untuk cek progres pengerjaan' : 'LUTECH Service & Solution • Solusi Terpercaya PC & Laptop'}
              </p>
            </div>
          </div>
          <button
            id="close-booking-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-[#2B2B2B] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Success View */}
        {createdTicket ? (
          <div className="p-5 sm:p-8 space-y-6 text-center overflow-y-auto overscroll-contain flex-1">
            
            <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-[#FFC107]/15 border border-amber-300 dark:border-[#FFC107]/40 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8 text-amber-600 dark:text-[#FFC107]" />
            </div>

            <div className="space-y-2">
              <h3 className="font-heading font-black text-2xl text-neutral-950 dark:text-white">
                Pendaftaran Servis Sukses!
              </h3>
              <p className="text-sm text-neutral-600 dark:text-neutral-300 max-w-md mx-auto">
                Halo <strong className="text-amber-700 dark:text-[#FFC107]">{createdTicket.customerName}</strong>, perangkat <strong className="text-neutral-950 dark:text-white">{createdTicket.deviceBrand}</strong> Anda telah terdaftar di sistem LUTECH Padang.
              </p>
            </div>

            {/* Ticket Card */}
            <div className="p-5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-amber-300 dark:border-[#FFC107]/40 max-w-md mx-auto space-y-3 text-left shadow-sm">
              <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400 border-b border-neutral-200 dark:border-[#2B2B2B] pb-2">
                <span>Nomor Tiket Anda:</span>
                <span className="text-amber-700 dark:text-[#FFC107] font-bold">Status: Antrean Diagnosa</span>
              </div>
              
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-black text-xl sm:text-2xl text-amber-600 dark:text-[#FFC107] tracking-wider">
                  {createdTicket.id}
                </span>
                <button
                  id="copy-ticket-btn"
                  onClick={copyTicketId}
                  className="px-3 py-1.5 rounded-lg bg-neutral-200 hover:bg-neutral-300 dark:bg-[#2B2B2B] dark:hover:bg-[#3B3B3B] text-xs font-bold text-neutral-800 dark:text-white flex items-center gap-1.5 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Tersalin!' : 'Salin'}</span>
                </button>
              </div>

              <div className="text-xs text-neutral-700 dark:text-neutral-300 space-y-1 pt-1">
                <p>📍 Lokasi: {createdTicket.customerAddress}</p>
                <p>⚙️ Kendala: {createdTicket.problemDescription}</p>
              </div>
            </div>

            {/* Notification Badges */}
            <div className="max-w-md mx-auto p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/30 rounded-xl text-left text-xs space-y-1 shadow-sm">
              <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-400">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>Notifikasi Otomatis Terkirim ke Teknisi</span>
              </div>
              <p className="text-neutral-600 dark:text-neutral-300 text-[11px]">
                Sistem LUTECH telah mengirimkan ringkasan tiket ke email teknisi (<span className="text-amber-700 dark:text-amber-300 font-semibold">{safeCompany.technicianEmail || 'luthfi2264a@gmail.com'}</span>). Anda juga dapat langsung konfirmasi via tombol WhatsApp di bawah.
              </p>
            </div>

            {/* WhatsApp CTA */}
            <div className="space-y-3 max-w-md mx-auto pt-2">
              <a
                id="share-whatsapp-btn"
                href={getWhatsAppShareUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all"
              >
                <Send className="w-4 h-4 text-neutral-950" />
                <span>Kirim Notifikasi ke WhatsApp LUTECH Padang</span>
              </a>

              <button
                id="done-booking-btn"
                onClick={onClose}
                className="w-full py-3 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-[#2B2B2B] dark:hover:bg-[#3A3A3A] text-neutral-700 dark:text-neutral-200 font-bold text-sm border border-neutral-300 dark:border-transparent transition-colors"
              >
                Tutup & Lacak Status Nanti
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-[#1A1A1A] border border-amber-300/60 dark:border-[#FFC107]/30 text-xs text-neutral-700 dark:text-neutral-200 text-left flex items-start gap-2.5 shadow-sm">
              <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-[#FFC107] shrink-0 mt-0.5" />
              <span>
                <strong className="text-amber-700 dark:text-[#FFC107]">Komitmen LUTECH:</strong> Kami memberikan jaminan <em>Bergaransi, Cepat, Profesional & Terpercaya</em>. Setiap progres servis dapat Anda pantau via menu <em>Lacak Tiket</em>!
              </span>
            </div>

          </div>
        ) : (
          /* Input Form */
          <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
            
            {/* Prefilled Service Alert Banner */}
            {prefilledData?.serviceTitle && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-amber-600 dark:text-[#FFC107] font-bold">
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Layanan Dipilih: {prefilledData.serviceTitle}</span>
                </div>
                <span className="text-[11px] text-neutral-600 dark:text-neutral-400 font-medium bg-amber-500/15 px-2.5 py-1 rounded-md shrink-0">
                  Form Terisi Otomatis
                </span>
              </div>
            )}

            {/* Customer Information */}
            <div className="space-y-3">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-[#FFC107] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC107]" />
                <span>1. Data Pelanggan</span>
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Nama Lengkap *</label>
                  <input
                    id="booking-name-input"
                    type="text"
                    required
                    placeholder="Contoh: Budi Santoso"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Nomor WhatsApp Aktif *</label>
                  <input
                    id="booking-phone-input"
                    type="tel"
                    required
                    placeholder="Contoh: 0812-3456-7890"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Alamat / Area di Kota Padang</label>
                <input
                  id="booking-address-input"
                  type="text"
                  placeholder="Contoh: Jl. Khatib Sulaiman / Ulak Karang / Kuranji, Padang"
                  value={customerAddress}
                  onChange={(e) => setCustomerAddress(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
                />
              </div>
            </div>

            {/* Device Info */}
            <div className="space-y-3 pt-2 border-t border-neutral-200 dark:border-[#2B2B2B]">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-[#FFC107] flex items-center gap-1.5">
                <Laptop className="w-3.5 h-3.5 text-amber-600 dark:text-[#FFC107]" />
                <span>2. Identitas Perangkat</span>
              </h3>

              {/* Device Type Radio Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'laptop', label: 'Laptop', icon: Laptop },
                  { id: 'pc', label: 'PC Desktop', icon: Monitor },
                  { id: 'custom_pc', label: 'Rakit PC', icon: Cpu },
                  { id: 'other', label: 'Lainnya', icon: Wrench },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = deviceType === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setDeviceType(item.id as DeviceType)}
                      className={`p-2.5 rounded-xl border text-center flex flex-col items-center gap-1 transition-all ${
                        isSelected 
                          ? 'bg-amber-100 dark:bg-[#FFC107]/15 border-amber-500 text-amber-950 dark:text-[#FFC107] font-semibold shadow-sm' 
                          : 'bg-neutral-50 dark:bg-[#0D0D0D] border-neutral-300 dark:border-[#2B2B2B] text-neutral-600 dark:text-neutral-400 hover:border-amber-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-xs font-bold">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Merk / Brand *</label>
                  <input
                    id="booking-brand-input"
                    type="text"
                    required
                    placeholder="Asus, Lenovo, Acer, Apple, HP..."
                    value={deviceBrand}
                    onChange={(e) => setDeviceBrand(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Seri / Model Lengkap</label>
                  <input
                    id="booking-model-input"
                    type="text"
                    placeholder="Contoh: ROG Strix G15 / Ideapad 3"
                    value={deviceModel}
                    onChange={(e) => setDeviceModel(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1">Kategori Permintaan Servis</label>
                  <select
                    id="booking-category-select"
                    value={serviceCategory}
                    onChange={(e) => setServiceCategory(e.target.value as ServiceCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none shadow-sm"
                  >
                    <option value="mati_total">Diagnosa & Perbaikan (Mati Total / Short IC)</option>
                    <option value="install_os">Install & Upgrade (OS & Software)</option>
                    <option value="thermal_maintenance">Cleaning & Perawatan (Deep Clean Fan & Thermal)</option>
                    <option value="upgrade">Upgrade Performa (SSD NVMe / Tambah RAM)</option>
                    <option value="ganti_lcd">Ganti Layar LCD / Garis / Pecah</option>
                    <option value="engsel_body">Engsel Patah / Casing Retak</option>
                    <option value="rakit_pc">Rakit PC Gaming / Render Custom</option>
                    <option value="konsultasi">Konsultasi IT & Jaringan Kantor</option>
                    <option value="lainnya">Lainnya / Belum Tahu Pasti</option>
                  </select>
                </div>
              </div>

              {/* Spesifikasi Unit & PIN Layar Kunci (Opsional) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1 flex items-center gap-1">
                    <Cpu className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>Spesifikasi Unit (Opsional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Core i5, RAM 16GB, SSD 512GB"
                    value={deviceSpecs}
                    onChange={(e) => setDeviceSpecs(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-xs focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold mb-1 flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                    <span>PIN / Password Windows/Mac (Opsional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Sandi login untuk pengujian QC oleh teknisi"
                    value={devicePassword}
                    onChange={(e) => setDevicePassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-xs focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm font-mono"
                  />
                </div>
              </div>

              {/* Kelengkapan yang Dibawa / Diserahkan */}
              <div className="space-y-1.5 pt-1">
                <label className="block text-xs text-neutral-700 dark:text-neutral-300 font-semibold flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  <span>Kelengkapan yang Dibawa / Diserahkan:</span>
                </label>
                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {['Unit Utama', 'Charger / Adaptor', 'Tas Laptop', 'Mouse / Dongle', 'Box / Dus'].map((acc) => {
                    const isChecked = accessories.includes(acc);
                    return (
                      <button
                        type="button"
                        key={acc}
                        onClick={() => {
                          if (isChecked) {
                            setAccessories(accessories.filter(a => a !== acc));
                          } else {
                            setAccessories([...accessories, acc]);
                          }
                        }}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                          isChecked
                            ? 'bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40 shadow-xs'
                            : 'bg-neutral-100 dark:bg-[#1A1A1A] text-neutral-600 dark:text-neutral-400 border border-neutral-300 dark:border-neutral-800'
                        }`}
                      >
                        {isChecked ? '✓ ' : '+ '}
                        {acc}
                      </button>
                    );
                  })}
                  {accessories.filter(a => !['Unit Utama', 'Charger / Adaptor', 'Tas Laptop', 'Mouse / Dongle', 'Box / Dus'].includes(a)).map(customAcc => (
                    <span
                      key={customAcc}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40 flex items-center gap-1"
                    >
                      ✓ {customAcc}
                      <button
                        type="button"
                        onClick={() => setAccessories(accessories.filter(a => a !== customAcc))}
                        className="hover:text-red-500 ml-1 text-xs cursor-pointer font-bold"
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
                    placeholder="+ Aksesoris lain (contoh: Stylus, Harddisk Eksternal)"
                    value={customAccInput}
                    onChange={(e) => setCustomAccInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        const clean = customAccInput.trim();
                        if (clean && !accessories.includes(clean)) {
                          setAccessories([...accessories, clean]);
                          setCustomAccInput('');
                        }
                      }
                    }}
                    className="flex-1 px-3 py-1.5 rounded-lg bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const clean = customAccInput.trim();
                      if (clean && !accessories.includes(clean)) {
                        setAccessories([...accessories, clean]);
                        setCustomAccInput('');
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    + Tambah
                  </button>
                </div>
              </div>
            </div>

            {/* Symptoms Checklist */}
            <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-[#2B2B2B]">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-[#FFC107]">
                3. Checklist Gejala yang Dirasakan
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COMMON_SYMPTOMS.map((symptom) => {
                  const checked = symptoms.includes(symptom);
                  return (
                    <button
                      key={symptom}
                      type="button"
                      onClick={() => toggleSymptom(symptom)}
                      className={`text-left px-3 py-2 rounded-xl text-xs border transition-colors flex items-center gap-2 ${
                        checked 
                          ? 'bg-amber-100 dark:bg-[#FFC107]/15 border-amber-500 text-amber-950 dark:text-[#FFC107] font-semibold shadow-sm' 
                          : 'bg-neutral-50 dark:bg-[#0D0D0D] border-neutral-300 dark:border-[#2B2B2B] text-neutral-600 dark:text-neutral-400 hover:border-amber-400'
                      }`}
                    >
                      <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                        checked ? 'bg-amber-500 border-amber-500 text-neutral-950' : 'border-neutral-400 dark:border-neutral-700'
                      }`}>
                        {checked && <CheckCircle2 className="w-3 h-3 text-neutral-950" />}
                      </div>
                      <span className="line-clamp-1 font-medium">{symptom}</span>
                    </button>
                  );
                })}
              </div>
              {symptoms.includes('Lainnya (Wajib tulis detail di kolom Deskripsi)') && (
                <div className="mt-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-xs font-semibold text-amber-800 dark:text-amber-500 mb-2">Detail Keluhan Lainnya (Wajib Diisi)</label>
                  <input
                    type="text"
                    value={customSymptom}
                    onChange={(e) => setCustomSymptom(e.target.value)}
                    placeholder="Contoh: Bunyi bip 3 kali saat dinyalakan..."
                    className="w-full px-3 py-2 rounded-lg bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-sm focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none"
                  />
                </div>
              )}
            </div>

            {/* Problem Details */}
            <div className="space-y-1 pt-2 border-t border-neutral-200 dark:border-[#2B2B2B]">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-[#FFC107]">
                4. Deskripsi Kronologi / Kendala Detail *
              </label>
              <textarea
                id="booking-description-input"
                required
                rows={3}
                placeholder="Ceritakan kronologinya (misal: terkena tumpahan air, tiba-tiba mati saat render, suhu sangat panas, atau layar bergaris)..."
                value={problemDescription}
                onChange={(e) => setProblemDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-neutral-50 dark:bg-[#0D0D0D] border border-neutral-300 dark:border-[#2B2B2B] text-neutral-900 dark:text-white text-sm focus:border-amber-500 focus:outline-none placeholder-neutral-400 dark:placeholder-neutral-500 shadow-sm"
              />
            </div>

            {/* Delivery Option */}
            <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-[#2B2B2B]">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-[#FFC107]">
                5. Cara Penyerahan Unit
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[
                  { 
                    id: 'dropoff', 
                    title: 'Antar Langsung', 
                    desc: 'Ke Workshop LUTECH di Ulak Karang Sel., Padang Utara' 
                  },
                  { 
                    id: 'pickup', 
                    title: 'Jemput Kurir LUTECH', 
                    desc: 'Kurir kami jemput ke alamat Anda di Kota Padang' 
                  },
                  { 
                    id: 'onsite', 
                    title: 'Kunjungan On-Site', 
                    desc: 'Teknisi datang ke kantor / rumah Anda' 
                  },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setDeliveryType(opt.id as DeliveryType)}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      deliveryType === opt.id 
                        ? 'bg-amber-100 dark:bg-[#FFC107]/15 border-amber-500 text-amber-950 dark:text-[#FFC107] font-semibold shadow-sm' 
                        : 'bg-neutral-50 dark:bg-[#0D0D0D] border-neutral-300 dark:border-[#2B2B2B] text-neutral-600 dark:text-neutral-400 hover:border-amber-400'
                    }`}
                  >
                    <p className="font-bold text-xs text-neutral-950 dark:text-white">{opt.title}</p>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4 border-t border-neutral-200 dark:border-[#2B2B2B] flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-[#2B2B2B] dark:hover:bg-[#3A3A3A] text-neutral-700 dark:text-neutral-300 text-xs font-bold border border-neutral-300 dark:border-transparent transition-colors"
              >
                Batal
              </button>

              <button
                type="submit"
                id="submit-booking-btn"
                disabled={isSubmitting}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-md shadow-amber-500/25 flex items-center gap-2 active:scale-95 transition-all disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Memproses Tiket...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-neutral-950" />
                    <span>Daftarkan & Dapatkan Nomor Tiket</span>
                  </>
                )}
              </button>
            </div>

          </form>
        )}

      </div>
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { 
  X, 
  DollarSign, 
  Receipt, 
  Printer, 
  CheckCircle2, 
  Tag, 
  User, 
  CreditCard, 
  Calendar, 
  FileText, 
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { DirectTransaction, StaffUser, ServiceTicket } from '../../types';
import { RupiahInput } from './RupiahInput';
import { printElement } from '../../utils/printHelper';

interface QuickCashTransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tx: DirectTransaction) => Promise<void> | void;
  currentStaff: StaffUser | null;
  activeTickets?: ServiceTicket[];
}

export const QuickCashTransactionModal: React.FC<QuickCashTransactionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  currentStaff,
  activeTickets = []
}) => {
  const [title, setTitle] = useState('Termaplastik yang kepakai');
  const [category, setCategory] = useState<'consumable' | 'quick_service' | 'accessory' | 'parts_direct' | 'other'>('consumable');
  const [amount, setAmount] = useState<number>(20000);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'qris' | 'bank_transfer'>('cash');
  const [customerName, setCustomerName] = useState('Pelanggan Walk-in');
  const [customerPhone, setCustomerPhone] = useState('');
  const [relatedTicketId, setRelatedTicketId] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastSavedTx, setLastSavedTx] = useState<DirectTransaction | null>(null);

  const receiptRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const quickItemPresets = [
    { label: 'Termaplastik', title: 'Termaplastik yang kepakai', amount: 20000, cat: 'consumable' as const },
    { label: 'Thermal Paste', title: 'Thermal Paste High-Performance', amount: 25000, cat: 'consumable' as const },
    { label: 'Thermal Pad', title: 'Thermal Pad Pendingin VRM/VRAM', amount: 30000, cat: 'consumable' as const },
    { label: 'Lem LCD / Frame', title: 'Lem Perekat Frame LCD BCD', amount: 15000, cat: 'consumable' as const },
    { label: 'Jasa Kilat Meja', title: 'Jasa Pengecekan / Penanganan Kilat', amount: 25000, cat: 'quick_service' as const },
    { label: 'Baut / Kaki Laptop', title: 'Set Baut Laptop & Karet Kaki', amount: 10000, cat: 'accessory' as const },
    { label: 'Pembersihan Debu', title: 'Pembersihan Debu Fan Kilat Meja', amount: 20000, cat: 'quick_service' as const },
  ];

  const quickNominals = [10000, 15000, 20000, 25000, 30000, 50000, 75000, 100000];

  const handlePresetSelect = (preset: typeof quickItemPresets[0]) => {
    setTitle(preset.title);
    setAmount(preset.amount);
    setCategory(preset.cat);
  };

  const handleSubmit = async (printReceipt = false) => {
    if (!title.trim()) {
      alert('Mohon isi keterangan atau nama item transaksi.');
      return;
    }
    if (amount <= 0) {
      alert('Nominal uang transaksi harus lebih dari Rp 0.');
      return;
    }

    setIsSubmitting(true);
    const newTx: DirectTransaction = {
      id: `TRX-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      type: 'income',
      category,
      title: title.trim(),
      amount,
      paymentMethod,
      customerName: customerName.trim() || 'Pelanggan Walk-in',
      customerPhone: customerPhone.trim() || undefined,
      relatedTicketId: relatedTicketId.trim() || undefined,
      receivedByName: currentStaff?.name || 'Kasir LUTECH',
      receivedById: currentStaff?.id,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString()
    };

    try {
      await onSave(newTx);
      setLastSavedTx(newTx);

      if (printReceipt) {
        setTimeout(() => {
          if (receiptRef.current) {
            printElement(receiptRef.current, `Struk Kasir - ${newTx.id}`);
          }
          onClose();
        }, 200);
      } else {
        onClose();
      }
    } catch (err: any) {
      console.error('Error saving direct transaction:', err);
      alert('Gagal menyimpan transaksi. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-xs overflow-y-auto animate-fade-in">
      <div className="relative w-full max-w-xl bg-neutral-900 border border-amber-500/30 rounded-2xl shadow-2xl overflow-hidden my-auto">
        
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-neutral-800 bg-neutral-950/80">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
              <DollarSign className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm sm:text-base text-white flex items-center gap-2">
                <span>Catat Kas Masuk & Kasir Langsung</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold">
                  Non-Tiket / Cepat
                </span>
              </h3>
              <p className="text-[11px] text-neutral-400">
                Catat pembayaran bahan habis pakai (termaplastik/pasta) atau jasa kilat meja tanpa form tiket rumit
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Quick Preset Buttons */}
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-neutral-400 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>Pilihan Cepat Sering Dipakai:</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {quickItemPresets.map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handlePresetSelect(p)}
                  className={`px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition cursor-pointer flex items-center gap-1 ${
                    title === p.title
                      ? 'bg-amber-500 text-black border-amber-500 font-bold shadow-xs'
                      : 'bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border-neutral-800'
                  }`}
                >
                  <span>{p.label}</span>
                  <span className={`text-[9px] ${title === p.title ? 'text-neutral-900' : 'text-amber-500'}`}>
                    (Rp {p.amount.toLocaleString('id-ID')})
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Item Name / Title */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-amber-400" />
              <span>Nama Barang / Jasa Kilat <span className="text-red-400">*</span></span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Termaplastik yang kepakai, Repaste Thermal, dll."
              className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-950 border border-neutral-800 text-white font-medium focus:outline-none focus:border-amber-500 placeholder-neutral-600"
            />
          </div>

          {/* Nominal Bayar (Rp) & Quick Chips */}
          <div className="space-y-2 p-3.5 rounded-xl bg-neutral-950 border border-neutral-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                <span>Nominal Pembayaran Diterima (Rp) <span className="text-red-400">*</span></span>
              </label>
              <span className="text-[10px] text-neutral-500 font-mono">Masuk Kas Meja</span>
            </div>

            <RupiahInput
              value={amount}
              onChange={(val) => setAmount(val)}
            />

            <div className="flex items-center gap-1 flex-wrap pt-1">
              <span className="text-[10px] text-neutral-500 mr-1">Shortcut:</span>
              {quickNominals.map((nom) => (
                <button
                  key={nom}
                  type="button"
                  onClick={() => setAmount(nom)}
                  className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-md border transition cursor-pointer ${
                    amount === nom
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                  }`}
                >
                  {nom >= 1000 ? `${nom / 1000}rb` : nom}
                </button>
              ))}
            </div>
          </div>

          {/* Kategori & Metode Pembayaran */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Kategori */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-blue-400" />
                <span>Kategori Transaksi</span>
              </label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-950 border border-neutral-800 text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="consumable">Bahan Habis Pakai (Termaplastik / Pasta)</option>
                <option value="quick_service">Jasa Kilat Meja Kasir</option>
                <option value="accessory">Aksesoris / Sparepart Eceran</option>
                <option value="other">Pemasukan Kas Toko Lainnya</option>
              </select>
            </div>

            {/* Metode Pembayaran */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                <span>Metode Pembayaran</span>
              </label>
              <select
                value={paymentMethod}
                onChange={(e: any) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-950 border border-neutral-800 text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="cash">💵 Tunai (Cash di Meja)</option>
                <option value="qris">📱 QRIS / E-Wallet</option>
                <option value="bank_transfer">🏦 Transfer Bank</option>
              </select>
            </div>
          </div>

          {/* Pelanggan & Kaitan Tiket (Opsional) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-neutral-400" />
                <span>Nama Pelanggan (Opsional)</span>
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Pelanggan Walk-in"
                className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-950 border border-neutral-800 text-white font-medium focus:outline-none focus:border-amber-500 placeholder-neutral-600"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-neutral-300 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-neutral-400" />
                <span>Kaitkan No. Tiket (Opsional)</span>
              </label>
              <select
                value={relatedTicketId}
                onChange={(e) => setRelatedTicketId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-neutral-950 border border-neutral-800 text-white font-medium focus:outline-none focus:border-amber-500 cursor-pointer"
              >
                <option value="">-- Tanpa Tiket (Non-Tiket Murni) --</option>
                {activeTickets.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.id} - {t.customerName} ({t.deviceBrand})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Catatan Tambahan */}
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-neutral-400">
              Catatan / Detail Tambahan (Opsional)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Pemakaian termaplastik 1 lembar pada heatsink VGA"
              className="w-full px-3 py-1.5 text-xs rounded-xl bg-neutral-950 border border-neutral-800 text-neutral-300 focus:outline-none focus:border-amber-500 placeholder-neutral-600"
            />
          </div>

          {/* Staf Penerima Info */}
          <div className="p-3 rounded-xl bg-neutral-950/60 border border-neutral-800 flex items-center justify-between text-xs">
            <span className="text-[11px] text-neutral-400">Petugas Kasir Penerima:</span>
            <span className="font-semibold text-amber-400 flex items-center gap-1">
              <User className="w-3.5 h-3.5" />
              <span>{currentStaff?.name || 'Kasir LUTECH'}</span>
            </span>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-neutral-800 bg-neutral-950/80 flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <div className="text-[11px] text-neutral-500 hidden sm:block">
            * Transaksi ini langsung masuk ke kas toko & riwayat pembayaran.
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 transition cursor-pointer"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(true)}
              disabled={isSubmitting}
              className="px-3.5 py-2 text-xs font-bold rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-400 border border-amber-500/30 transition cursor-pointer flex items-center gap-1.5"
              title="Simpan transaksi dan langsung buka jendela print struk thermal"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Simpan & Cetak Struk</span>
            </button>

            <button
              type="button"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-amber-500 hover:bg-amber-600 text-black transition cursor-pointer flex items-center gap-1.5 shadow-md font-heading"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'Menyimpan...' : 'Simpan Kas Masuk'}</span>
            </button>
          </div>
        </div>

      </div>

      {/* Hidden Thermal Receipt Print Template */}
      <div className="hidden">
        <div 
          ref={receiptRef} 
          style={{ 
            width: '80mm', 
            padding: '16px', 
            fontFamily: 'monospace', 
            color: '#000', 
            background: '#fff', 
            fontSize: '11px',
            lineHeight: '1.4'
          }}
        >
          <div style={{ textAlign: 'center', marginBottom: '12px' }}>
            <h2 style={{ fontSize: '15px', fontWeight: 'bold', margin: '0 0 2px 0' }}>LUTECH LAPTOP PADANG</h2>
            <p style={{ fontSize: '9px', margin: 0 }}>Jl. Hamka No. 42 / Padang</p>
            <p style={{ fontSize: '9px', margin: 0 }}>WA: 0858-0578-6626</p>
            <div style={{ borderBottom: '1px dashed #000', margin: '8px 0' }}></div>
            <p style={{ fontSize: '11px', fontWeight: 'bold', margin: '0' }}>BUKTI PEMBAYARAN KASIR</p>
          </div>

          <div style={{ fontSize: '10px', marginBottom: '8px' }}>
            <div>No. Ref: {lastSavedTx?.id || 'TRX-SAMPLE'}</div>
            <div>Waktu: {new Date().toLocaleString('id-ID')}</div>
            <div>Kasir: {lastSavedTx?.receivedByName || currentStaff?.name || 'Kasir LUTECH'}</div>
            <div>Customer: {lastSavedTx?.customerName || customerName}</div>
            {lastSavedTx?.relatedTicketId && <div>No. Tiket: {lastSavedTx.relatedTicketId}</div>}
          </div>

          <div style={{ borderBottom: '1px dashed #000', margin: '6px 0' }}></div>

          <table style={{ width: '100%', fontSize: '11px' }}>
            <tbody>
              <tr>
                <td style={{ verticalAlign: 'top' }}>{lastSavedTx?.title || title}</td>
                <td style={{ textAlign: 'right', verticalAlign: 'top', whiteSpace: 'nowrap' }}>
                  Rp {(lastSavedTx?.amount || amount).toLocaleString('id-ID')}
                </td>
              </tr>
            </tbody>
          </table>

          <div style={{ borderBottom: '1px dashed #000', margin: '6px 0' }}></div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'bold', fontSize: '12px', margin: '4px 0' }}>
            <span>TOTAL DIBAYAR:</span>
            <span>Rp {(lastSavedTx?.amount || amount).toLocaleString('id-ID')}</span>
          </div>
          <div style={{ fontSize: '10px', display: 'flex', justifyContent: 'space-between' }}>
            <span>Metode:</span>
            <span style={{ textTransform: 'uppercase' }}>{(lastSavedTx?.paymentMethod || paymentMethod)}</span>
          </div>

          <div style={{ borderBottom: '1px dashed #000', margin: '8px 0' }}></div>
          <div style={{ textAlign: 'center', fontSize: '9px', marginTop: '8px' }}>
            <p style={{ margin: '2px 0' }}>Terima kasih telah mempercayai LUTECH!</p>
            <p style={{ margin: '2px 0' }}>Simpan struk ini sebagai bukti pembayaran sah.</p>
          </div>
        </div>
      </div>

    </div>
  );
};

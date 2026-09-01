import React, { useState } from 'react';
import { 
  QrCode, 
  X, 
  CheckCircle2, 
  Copy, 
  Download, 
  CreditCard, 
  Building2, 
  ShieldCheck, 
  UploadCloud, 
  Sparkles,
  ArrowRight,
  Clock
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CompanyInfo, ServiceTicket } from '../types';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';

interface QrisPaymentModalProps {
  ticket: ServiceTicket | null;
  companyInfo?: CompanyInfo;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (updatedTicket: ServiceTicket) => void;
}

export const QrisPaymentModal: React.FC<QrisPaymentModalProps> = ({
  ticket,
  companyInfo = initialCompanyInfo,
  isOpen,
  onClose,
  onPaymentSuccess,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const bank = safeCompany.bankAccount || initialCompanyInfo.bankAccount;
  const [paymentTab, setPaymentTab] = useState<'qris' | 'transfer'>('qris');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen || !ticket) return null;

  const unpaidAmount = Math.max(0, ticket.totalFee - (ticket.paidAmount || 0));

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const updated = StorageService.updateTicket(ticket.id, {
        paymentStatus: 'paid',
        paidAmount: ticket.totalFee,
        paymentMethod: paymentTab === 'qris' ? 'qris' : 'bank_transfer',
        paymentDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
        status: ticket.status === 'ready_for_pickup' ? 'ready_for_pickup' : ticket.status
      });

      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });

      setIsProcessing(false);
      setIsSuccess(true);
      if (updated) {
        onPaymentSuccess(updated);
      }
    }, 1200);
  };

  const copyAccountNumber = () => {
    navigator.clipboard.writeText(bank.accountNumber.replace(/\s/g, ''));
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <QrCode className="w-5 h-5 text-amber-500" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-base text-white">Payment Gateway QRIS & Bank</h3>
              <p className="text-[11px] text-slate-400">Lutek Padang Official Service Bill</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          /* Payment Success Confirmation */
          <div className="p-8 text-center space-y-6">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/40 flex items-center justify-center mx-auto animate-in zoom-in-50 duration-300">
              <CheckCircle2 className="w-8 h-8 text-amber-500" />
            </div>

            <div className="space-y-1">
              <h3 className="font-heading font-extrabold text-2xl text-white">Pembayaran Berhasil!</h3>
              <p className="text-xs text-slate-300">
                Terima kasih, tagihan servis untuk tiket <strong className="text-amber-500">{ticket.id}</strong> telah lunas.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-neutral-800 text-xs space-y-2 text-left">
              <div className="flex justify-between text-slate-400">
                <span>Total Dibayar:</span>
                <span className="font-mono text-amber-500 font-bold">{formatRupiah(ticket.totalFee)}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Metode:</span>
                <span className="uppercase text-slate-200 font-semibold">{paymentTab}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Status Servis:</span>
                <span className="text-neutral-300">{ticket.status}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors shadow-lg"
            >
              Selesai & Tutup
            </button>
          </div>
        ) : (
          /* Payment Flow */
          <div className="p-6 space-y-5">
            
            {/* Amount Summary */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400 font-mono">Tiket: {ticket.id}</span>
                <h4 className="text-xs font-semibold text-white mt-0.5">{ticket.deviceBrand}</h4>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block">Total Tagihan:</span>
                <span className="font-mono font-extrabold text-amber-500 text-lg sm:text-xl">
                  {formatRupiah(unpaidAmount)}
                </span>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
              <button
                type="button"
                onClick={() => setPaymentTab('qris')}
                className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  paymentTab === 'qris'
                    ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>QRIS (Scan All Pay)</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentTab('transfer')}
                className={`py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
                  paymentTab === 'transfer'
                    ? 'bg-amber-500 text-slate-950 shadow-md font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Transfer Bank Nagari / BCA</span>
              </button>
            </div>

            {/* Tab 1: QRIS Display */}
            {paymentTab === 'qris' && (
              <div className="space-y-4 text-center">
                
                {/* Visual QRIS Code Box */}
                <div className="p-5 rounded-2xl bg-white text-slate-950 inline-block mx-auto shadow-xl">
                  <div className="text-[10px] font-bold tracking-widest uppercase mb-1 text-slate-800">
                    QRIS • LUTEK PADANG
                  </div>
                  <div className="w-48 h-48 sm:w-56 sm:h-56 mx-auto bg-slate-100 rounded-lg p-2 flex items-center justify-center relative border border-slate-300">
                    <img 
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=00020101021226580016ID.CO.QRIS.WWW01189360099800000881250215ID102008812100303UMI51440014ID.GO.PADANG0215LTK${ticket.id.replace(/\D/g,'')}520458125303360540${unpaidAmount}5802ID5912LUTEK_PADANG6006PADANG630489AB`} 
                      alt="QRIS Lutek Padang" 
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <p className="text-[10px] font-bold text-slate-700 mt-2">
                    NMID: ID1020088121003 • LUTEK DIGITAL
                  </p>
                </div>

                {/* Supported Wallets text */}
                <div className="text-[11px] text-slate-400">
                  <p>Mendukung: <strong>BCA Mobile, Bank Nagari, GoPay, OVO, DANA, ShopeePay, Livin Mandiri, BRImo, BNI Mobile</strong></p>
                </div>
              </div>
            )}

            {/* Tab 2: Bank Transfer Details */}
            {paymentTab === 'transfer' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Nama Bank:</span>
                    <span className="font-bold text-white">{bank.bankName}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Atas Nama (A/N):</span>
                    <span className="font-semibold text-slate-200">{bank.accountHolder}</span>
                  </div>
                  <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block">Nomor Rekening:</span>
                      <span className="font-mono font-bold text-amber-500 text-base tracking-wider">
                        {bank.accountNumber}
                      </span>
                    </div>
                    <button
                      onClick={copyAccountNumber}
                      className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1 font-semibold transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedBank ? 'Disalin!' : 'Salin No. Rek'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 space-y-1">
                  <p>1. Transfer sesuai nominal tepat: <strong className="text-white">{formatRupiah(unpaidAmount)}</strong></p>
                  <p>2. Cantumkan berita transfer: <strong className="text-amber-500">{ticket.id}</strong></p>
                  <p>3. Konfirmasi pembayaran melalui tombol di bawah atau kirim bukti ke WhatsApp.</p>
                </div>
              </div>
            )}

            {/* Simulated instant confirmation action button */}
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <button
                type="button"
                onClick={handleSimulatePayment}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-900/20 active:scale-95 transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Memverifikasi Pembayaran...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Saya Sudah Bayar (Konfirmasi Pelunasan)</span>
                  </>
                )}
              </button>

              <p className="text-[10px] text-slate-400 text-center">
                🛡️ Transaksi aman & status pembayaran tiket Anda akan otomatis terupdate lunas di sistem Lutek Padang.
              </p>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

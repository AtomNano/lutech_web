import React, { useState } from 'react';
import { 
  QrCode, 
  CreditCard, 
  CheckCircle2, 
  Copy, 
  Upload, 
  X, 
  Download, 
  ShieldCheck, 
  FileText, 
  AlertCircle,
  Building2,
  Sparkles
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CompanyInfo, PaymentMethod, ServiceTicket } from '../types';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';

interface PaymentModalProps {
  ticket: ServiceTicket | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: (updatedTicket: ServiceTicket) => void;
  companyInfo?: CompanyInfo;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  ticket,
  isOpen,
  onClose,
  onPaymentSuccess,
  companyInfo = initialCompanyInfo,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const bank = safeCompany.bankAccount || initialCompanyInfo.bankAccount;
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('qris');
  const [copiedBank, setCopiedBank] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  if (!isOpen || !ticket) return null;

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(bank.accountNumber.replace(/\s+/g, ''));
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  const handleConfirmPayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      const updated = StorageService.updateTicket(ticket.id, {
        paymentStatus: 'paid',
        paymentMethod: selectedMethod,
        paidAmount: ticket.totalFee,
        paymentProof: proofImage || 'https://images.unsplash.com/photo-1556742049-0a67e557201b?q=80&w=400&auto=format&fit=crop',
        paymentDate: new Date().toISOString().replace('T', ' ').slice(0, 16),
        status: ticket.status === 'pending' || ticket.status === 'diagnosing' ? ticket.status : 'ready_for_pickup'
      });

      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });

      setIsProcessing(false);
      setPaymentSuccess(true);
      if (updated) {
        onPaymentSuccess(updated);
      }
    }, 1200);
  };

  const handleSimulateProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProofImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-6">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <QrCode className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-white text-base">
                {paymentSuccess ? 'Pembayaran Berhasil Diverifikasi' : 'Payment Gateway & QRIS Lutek Padang'}
              </h3>
              <p className="text-[11px] text-slate-400">Tiket: {ticket.id} • {ticket.deviceBrand}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paymentSuccess ? (
          /* Success View */
          <div className="p-6 sm:p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-500">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="font-heading font-extrabold text-2xl text-white">Pembayaran Sukses!</h4>
              <p className="text-xs text-slate-300">
                Terima kasih, pembayaran sebesar <strong className="text-amber-500">Rp {ticket.totalFee.toLocaleString('id-ID')}</strong> telah terkonfirmasi lunas di sistem kami.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-left space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Metode Pembayaran:</span>
                <span className="font-semibold text-white uppercase">{selectedMethod === 'qris' ? 'QRIS Instant' : 'Transfer Bank'}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Perangkat:</span>
                <span className="text-white">{ticket.deviceBrand}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Garansi Servis:</span>
                <span className="text-amber-500 font-semibold">Aktif 30 - 90 Hari</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => window.print()}
                className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download / Cetak Nota Pembayaran Lunas</span>
              </button>

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs"
              >
                Selesai & Tutup
              </button>
            </div>
          </div>
        ) : (
          /* Payment Processing View */
          <div className="p-6 space-y-5">
            
            {/* Amount Banner */}
            <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-slate-400">Total Tagihan Servis:</span>
                <p className="font-heading font-extrabold text-2xl text-neutral-300 font-mono">
                  Rp {ticket.totalFee.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="text-right text-[11px] text-slate-400">
                <span>Garansi Termasuk</span>
                <p className="text-amber-500 font-semibold">30 - 90 Hari</p>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedMethod('qris')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  selectedMethod === 'qris'
                    ? 'bg-amber-500/10 border border-amber-500 text-amber-500 shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>QRIS Instant (Semua Bank/E-Wallet)</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMethod('bank_transfer')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  selectedMethod === 'bank_transfer'
                    ? 'bg-neutral-800 border-neutral-700 text-neutral-300 shadow-sm'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <span>Transfer Bank Nagari / BCA</span>
              </button>
            </div>

            {/* Method Content */}
            {selectedMethod === 'qris' ? (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center space-y-3">
                <p className="text-xs text-slate-300 font-medium">
                  Scan QRIS menggunakan BCA Mobile, Mandiri, BRImo, BNI, GoPay, OVO, DANA, atau ShopeePay
                </p>

                {/* QR Display */}
                <div className="p-4 bg-white rounded-xl inline-block shadow-lg mx-auto">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=00020101021226590014ID.LINKAJA.WWW011893600918000000000002150822849077110303UME51440014ID.CO.QRIS.WWW0215ID10200388910000303UME520458125303360540${ticket.totalFee}5802ID5912LUTEK_PADANG6006PADANG62070703A016304`}
                    alt="QRIS Lutek Padang"
                    className="w-44 h-44 object-contain mx-auto"
                  />
                  <div className="mt-2 text-slate-900 font-mono font-bold text-[10px] tracking-wider uppercase">
                    NMID: ID1020038891000 • LUTEK PADANG
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Setelah melakukan scan & bayar, klik tombol <strong>"Konfirmasi Pembayaran"</strong> di bawah.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 text-xs">
                <div className="space-y-1">
                  <span className="text-slate-400">Nama Bank:</span>
                  <p className="font-semibold text-white">{bank.bankName}</p>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div>
                    <span className="text-[10px] text-slate-400">Nomor Rekening:</span>
                    <p className="font-mono font-bold text-sm text-amber-500">{bank.accountNumber}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="px-2.5 py-1.5 rounded-md bg-slate-800 text-slate-300 hover:text-white font-semibold text-[11px] flex items-center gap-1"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedBank ? 'Tersalin' : 'Salin Rek'}</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-slate-400">Atas Nama:</span>
                  <p className="font-semibold text-white">{bank.accountHolder}</p>
                </div>
              </div>
            )}

            {/* Optional Proof Upload */}
            <div className="p-3.5 rounded-xl bg-slate-950 border border-dashed border-slate-800 space-y-2 text-xs">
              <label className="block text-slate-300 font-medium">
                Upload Bukti Transfer / Screenshot (Opsional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleSimulateProofUpload}
                className="w-full text-slate-400 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
              />
              {proofImage && (
                <div className="flex items-center gap-2 text-amber-500 text-[11px]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Foto bukti siap dikirimkan</span>
                </div>
              )}
            </div>

            {/* Confirmation CTA */}
            <div className="pt-2">
              <button
                type="button"
                id="submit-confirm-payment-btn"
                disabled={isProcessing}
                onClick={handleConfirmPayment}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm shadow-lg shadow-amber-900/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50"
              >
                {isProcessing ? (
                  <span>Memverifikasi Pembayaran...</span>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Saya Sudah Bayar (Konfirmasi Lunas)</span>
                  </>
                )}
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

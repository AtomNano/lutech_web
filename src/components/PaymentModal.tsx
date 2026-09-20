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
  const [selectedMethod, setSelectedMethod] = useState<'qris' | 'bank_transfer' | 'online'>('qris');
  const [copiedBank, setCopiedBank] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen || !ticket) return null;

  const handleDownloadQris = async () => {
    setIsDownloading(true);
    setDownloadSuccess(false);

    try {
      const qrisSrc = safeCompany.qrisImageUrl || `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=00020101021226590014ID.LINKAJA.WWW011893600918000000000002150822849077110303UME51440014ID.CO.QRIS.WWW0215ID10200388910000303UME520458125303360540${ticket.totalFee}5802ID5912LUTECH_PADANG6006PADANG62070703A016304`;
      
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();
      img.crossOrigin = 'anonymous';

      await new Promise((resolve) => {
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = qrisSrc;
      });

      if (ctx && img.width) {
        const cardWidth = 600;
        const cardHeight = 780;
        canvas.width = cardWidth;
        canvas.height = cardHeight;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, cardWidth, cardHeight);

        ctx.fillStyle = '#0F0F0F';
        ctx.fillRect(0, 0, cardWidth, 80);

        ctx.fillStyle = '#FFC107';
        ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('QRIS • PEMBAYARAN DIGITAL', cardWidth / 2, 38);

        ctx.fillStyle = '#D4D4D8';
        ctx.font = '13px system-ui, -apple-system, sans-serif';
        ctx.fillText(safeCompany.name || 'LUTECH SERVICE PADANG', cardWidth / 2, 62);

        ctx.fillStyle = '#F4F4F5';
        ctx.fillRect(20, 95, cardWidth - 40, 48);
        ctx.fillStyle = '#18181B';
        ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`NMID: ${safeCompany.qrisNmid || 'ID1020038891000'}`, 35, 124);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#3F3F46';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(`NO. TIKET: ${ticket.id}`, cardWidth - 35, 124);

        const qrSize = 400;
        const qrX = (cardWidth - qrSize) / 2;
        const qrY = 160;
        ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

        ctx.fillStyle = '#FAFAFA';
        ctx.fillRect(20, 580, cardWidth - 40, 115);
        ctx.strokeStyle = '#E4E4E7';
        ctx.lineWidth = 1;
        ctx.strokeRect(20, 580, cardWidth - 40, 115);

        ctx.fillStyle = '#52525B';
        ctx.font = '13px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`Pelanggan: ${ticket.customerName}`, 40, 610);
        ctx.fillText(`Perangkat: ${ticket.deviceBrand} ${ticket.deviceModel || ''}`, 40, 635);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#71717A';
        ctx.font = '13px system-ui, -apple-system, sans-serif';
        ctx.fillText('Total Tagihan:', cardWidth - 40, 610);
        ctx.fillStyle = '#D97706';
        ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
        ctx.fillText(`Rp ${ticket.totalFee.toLocaleString('id-ID')}`, cardWidth - 40, 640);

        ctx.fillStyle = '#71717A';
        ctx.font = '11px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Dapat discan di BCA Mobile, GoPay, OVO, DANA, ShopeePay, Livin Mandiri, BRImo', cardWidth / 2, 678);

        ctx.fillStyle = '#A1A1AA';
        ctx.font = '11px system-ui, -apple-system, sans-serif';
        ctx.fillText('LUTECH PADANG • Pusat Servis Gadget, Laptop & Elektronik Terpercaya', cardWidth / 2, 740);

        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = `QRIS-LUTECH-${ticket.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const link = document.createElement('a');
        link.href = qrisSrc;
        link.download = `QRIS-LUTECH-${ticket.id}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (e) {
      console.error('Failed to download QRIS in PaymentModal:', e);
      const qrisSrc = safeCompany.qrisImageUrl || `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=00020101021226590014ID.LINKAJA.WWW011893600918000000000002150822849077110303UME51440014ID.CO.QRIS.WWW0215ID10200388910000303UME520458125303360540${ticket.totalFee}5802ID5912LUTECH_PADANG6006PADANG62070703A016304`;
      const link = document.createElement('a');
      link.href = qrisSrc;
      link.download = `QRIS-LUTECH-${ticket.id}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(bank.accountNumber.replace(/\s+/g, ''));
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2000);
  };

  
  const handleXenditPayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/xendit/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticket.id,
          amount: ticket.totalFee,
          customerName: ticket.customerName
        })
      });
      const data = await res.json();
      if (data.success && data.invoiceUrl) {
         window.location.href = data.invoiceUrl;
      } else {
         alert("Gagal memproses pembayaran otomatis: " + (data.error || "Coba lagi nanti."));
         setIsProcessing(false);
      }
    } catch (e) {
      console.error(e);
      alert("Terjadi kesalahan jaringan.");
      setIsProcessing(false);
    }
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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
      <div className="relative w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/50 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center shrink-0">
              <QrCode className="w-4 h-4 text-amber-600 dark:text-amber-500" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-neutral-950 dark:text-white text-sm sm:text-base">
                {paymentSuccess ? 'Pembayaran Berhasil Diverifikasi' : 'Payment Gateway & QRIS LUTECH Padang'}
              </h3>
              <p className="text-[10px] sm:text-[11px] text-neutral-500 dark:text-neutral-400">Tiket: {ticket.id} • {ticket.deviceBrand}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {paymentSuccess ? (
          /* Success View */
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto overscroll-contain flex-1">
            <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center mx-auto text-amber-600 dark:text-amber-500">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div className="space-y-1">
              <h4 className="font-heading font-extrabold text-2xl text-neutral-950 dark:text-white">Pembayaran Sukses!</h4>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                Terima kasih, pembayaran sebesar <strong className="text-amber-700 dark:text-amber-500">Rp {ticket.totalFee.toLocaleString('id-ID')}</strong> telah terkonfirmasi lunas di sistem kami.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-left space-y-2 text-xs">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Metode Pembayaran:</span>
                <span className="font-semibold text-neutral-900 dark:text-white uppercase">{selectedMethod === 'qris' ? 'QRIS Instant' : 'Transfer Bank'}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Perangkat:</span>
                <span className="text-neutral-900 dark:text-white font-medium">{ticket.deviceBrand}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Garansi Servis:</span>
                <span className="text-amber-700 dark:text-amber-500 font-semibold">Aktif 30 - 90 Hari</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank')}
                className="w-full py-3 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 border border-neutral-300 dark:border-neutral-700 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download / Cetak Nota Pembayaran Lunas</span>
              </button>

              <button
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-md shadow-amber-500/20"
              >
                Selesai & Tutup
              </button>
            </div>

          </div>
        ) : (
          /* Payment Processing View */
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
            
            {/* Amount Banner */}
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between shadow-sm">
              <div>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400">Total Tagihan Servis:</span>
                <p className="font-heading font-extrabold text-2xl text-neutral-950 dark:text-neutral-300 font-mono">
                  Rp {ticket.totalFee.toLocaleString('id-ID')}
                </p>
              </div>
              <div className="text-right text-[11px] text-neutral-500 dark:text-neutral-400">
                <span>Garansi Termasuk</span>
                <p className="text-amber-700 dark:text-amber-500 font-semibold">30 - 90 Hari</p>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setSelectedMethod('qris')}
                className={`py-2.5 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-all ${
                  selectedMethod === 'qris'
                    ? 'bg-amber-50 dark:bg-amber-500/10 border-2 border-amber-500 text-amber-700 dark:text-amber-500 shadow-sm font-bold'
                    : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-amber-400'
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
                    ? 'bg-neutral-200 dark:bg-neutral-800 border-2 border-neutral-400 dark:border-neutral-700 text-neutral-900 dark:text-neutral-300 shadow-sm font-bold'
                    : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                }`}
              >
                <Building2 className="w-4 h-4" />
              </button>
                <span>Transfer Bank Nagari / BCA</span>

              <button
                type="button"
                onClick={() => setSelectedMethod('online')}
                className={`py-2.5 px-4 rounded-xl flex flex-col items-center gap-1.5 transition-all ${
                  selectedMethod === 'online'
                    ? 'bg-blue-600 text-white shadow-md'
                    : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-blue-400 hover:text-blue-500'
                }`}
              >
                <Sparkles className="w-5 h-5" />
                <span className="text-[11px] font-bold">Xendit (Otomatis)</span>
              </button>
            </div>


            {/* Method Content */}

            {selectedMethod === 'online' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-300 text-sm">Pembayaran Otomatis via Xendit</h4>
                  <p className="text-[11px] text-blue-700 dark:text-blue-400 max-w-xs mx-auto">
                    Anda akan diarahkan ke halaman pembayaran Xendit. Tersedia metode Virtual Account, E-Wallet, dan Kartu Kredit.
                  </p>
                </div>
              </div>
            )}

            {selectedMethod === 'qris' ? (
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-center space-y-3 shadow-sm">
                <p className="text-xs text-neutral-700 dark:text-neutral-300 font-medium">
                  Scan QRIS menggunakan BCA Mobile, Mandiri, BRImo, BNI, GoPay, OVO, DANA, atau ShopeePay
                </p>

                {/* QR Display */}
                <div className="p-4 bg-white rounded-xl inline-block shadow-md mx-auto overflow-hidden border border-neutral-200 dark:border-neutral-700">
                  <img
                    src={safeCompany.qrisImageUrl || `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=00020101021226590014ID.LINKAJA.WWW011893600918000000000002150822849077110303UME51440014ID.CO.QRIS.WWW0215ID10200388910000303UME520458125303360540${ticket.totalFee}5802ID5912LUTECH_PADANG6006PADANG62070703A016304`}
                    alt="QRIS LUTECH Padang"
                    className="w-44 h-44 object-contain mx-auto"
                  />
                  <div className="mt-2 text-neutral-900 font-mono font-bold text-[10px] tracking-wider uppercase">
                    NMID: {safeCompany.qrisNmid || 'ID1020038891000'} • LUTECH PADANG
                  </div>
                </div>

                {/* Download QRIS Button */}
                <div className="pt-1 max-w-xs mx-auto">
                  <button
                    type="button"
                    onClick={handleDownloadQris}
                    disabled={isDownloading}
                    className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-98 cursor-pointer disabled:opacity-50"
                  >
                    {isDownloading ? (
                      <span>Menyiapkan Gambar...</span>
                    ) : downloadSuccess ? (
                      <span>Gambar QRIS Berhasil Diunduh!</span>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Download Gambar QRIS</span>
                      </>
                    )}
                  </button>
                </div>

                <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                  Setelah melakukan scan & bayar, klik tombol <strong>"Konfirmasi Pembayaran"</strong> di bawah.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3 text-xs shadow-sm">
                <div className="space-y-1">
                  <span className="text-neutral-500 dark:text-neutral-400">Nama Bank:</span>
                  <p className="font-semibold text-neutral-950 dark:text-white">{bank.bankName}</p>
                </div>

                <div className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800">
                  <div>
                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Nomor Rekening:</span>
                    <p className="font-mono font-bold text-sm text-amber-600 dark:text-amber-500">{bank.accountNumber}</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="px-2.5 py-1.5 rounded-md bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-300 font-semibold text-[11px] flex items-center gap-1 transition-colors"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copiedBank ? 'Tersalin' : 'Salin Rek'}</span>
                  </button>
                </div>

                <div className="space-y-1">
                  <span className="text-neutral-500 dark:text-neutral-400">Atas Nama:</span>
                  <p className="font-semibold text-neutral-950 dark:text-white">{bank.accountHolder}</p>
                </div>
              </div>
            )}

            {/* Optional Proof Upload */}
            <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 space-y-2 text-xs">
              <label className="block text-neutral-700 dark:text-neutral-300 font-medium">
                Upload Bukti Transfer / Screenshot (WAJIB)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleSimulateProofUpload}
                className="w-full text-neutral-600 dark:text-neutral-400 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-neutral-200 file:text-neutral-800 dark:file:bg-neutral-800 dark:file:text-neutral-200 hover:file:bg-neutral-300 dark:hover:file:bg-neutral-700"
              />
              {proofImage && (
                <div className="flex items-center gap-2 text-amber-600 dark:text-amber-500 text-[11px]">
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
                disabled={isProcessing || !proofImage}
                onClick={handleConfirmPayment}
                className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-sm shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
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

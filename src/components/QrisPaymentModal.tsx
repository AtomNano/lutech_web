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
  Clock,
  Check,
  Smartphone,
  DollarSign,
  MessageCircle,
  AlertCircle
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
  const [paymentTab, setPaymentTab] = useState<'qris' | 'transfer' | 'online' | 'cash'>(
    safeCompany.enableQris ? 'qris' : 'transfer'
  );
  const [proofImage, setProofImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isOpen || !ticket) return null;

  const unpaidAmount = Math.max(0, ticket.totalFee - (ticket.paidAmount || 0));

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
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

  const handleXenditPayment = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch('/api/xendit/invoice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticketId: ticket.id,
          amount: unpaidAmount,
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

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    const methodStr = paymentTab === 'qris' ? 'QRIS Manual Workshop' : `Transfer Bank (${bank.bankName || 'Manual'})`;

    setTimeout(async () => {
      const updated = StorageService.updateTicket(ticket.id, {
        paymentStatus: 'pending_verification',
        paymentProof: proofImage || undefined,
        paymentMethod: paymentTab === 'qris' ? 'qris' : 'bank_transfer',
        paymentDate: new Date().toISOString().replace('T', ' ').slice(0, 16)
      });

      // Dispatch automated notification to Super Admin WhatsApp
      try {
        await fetch('/api/notify-payment-proof', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ticketId: ticket.id,
            customerName: ticket.customerName,
            customerPhone: ticket.customerPhone,
            deviceBrand: ticket.deviceBrand,
            amount: unpaidAmount,
            paymentMethod: methodStr,
            hasProofImage: !!proofImage
          })
        });
      } catch (e) {
        console.warn('Payment proof notification error:', e);
      }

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

  const handleDownloadQris = async () => {
    setIsDownloading(true);
    setDownloadSuccess(false);

    try {
      const qrisSrc = safeCompany.qrisImageUrl || `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=00020101021226580016ID.CO.QRIS.WWW01189360099800000881250215ID102008812100303UMI51440014ID.GO.PADANG0215LTK${ticket.id.replace(/\D/g,'')}520458125303360540${unpaidAmount}5802ID5912LUTECH_PADANG6006PADANG630489AB`;
      
      // Render clean high-res QRIS voucher card on canvas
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

        // Clean white background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, cardWidth, cardHeight);

        // Header Bar
        ctx.fillStyle = '#0F0F0F';
        ctx.fillRect(0, 0, cardWidth, 80);

        ctx.fillStyle = '#FFC107';
        ctx.font = 'bold 22px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('QRIS • PEMBAYARAN DIGITAL', cardWidth / 2, 38);

        ctx.fillStyle = '#D4D4D8';
        ctx.font = '13px system-ui, -apple-system, sans-serif';
        ctx.fillText(safeCompany.name || 'LUTECH SERVICE PADANG', cardWidth / 2, 62);

        // Merchant and Ticket Sub-bar
        ctx.fillStyle = '#F4F4F5';
        ctx.fillRect(20, 95, cardWidth - 40, 48);
        ctx.fillStyle = '#18181B';
        ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`NMID: ${safeCompany.qrisNmid || 'ID1020088121003'}`, 35, 124);
        ctx.textAlign = 'right';
        ctx.fillStyle = '#3F3F46';
        ctx.font = 'bold 14px monospace';
        ctx.fillText(`NO. TIKET: ${ticket.id}`, cardWidth - 35, 124);

        // Draw QR Image
        const qrSize = 400;
        const qrX = (cardWidth - qrSize) / 2;
        const qrY = 160;
        ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

        // Bill details summary box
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
        ctx.fillText(formatRupiah(unpaidAmount), cardWidth - 40, 640);

        ctx.fillStyle = '#71717A';
        ctx.font = '11px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Dapat discan di BCA Mobile, GoPay, OVO, DANA, ShopeePay, Livin Mandiri, BRImo', cardWidth / 2, 678);

        // Footer Note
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
        // Fallback direct download
        if (qrisSrc.startsWith('data:')) {
          const link = document.createElement('a');
          link.href = qrisSrc;
          link.download = `QRIS-LUTECH-${ticket.id}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        } else {
          const response = await fetch(qrisSrc);
          const blob = await response.blob();
          const blobUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = blobUrl;
          link.download = `QRIS-LUTECH-${ticket.id}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(blobUrl);
        }
      }

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 4000);
    } catch (e) {
      console.error('Failed to download QRIS image:', e);
      // Fallback: open image in new window or prompt
      const qrisSrc = safeCompany.qrisImageUrl || `https://api.qrserver.com/v1/create-qr-code/?size=500x500&data=00020101021226580016ID.CO.QRIS.WWW01189360099800000881250215ID102008812100303UMI51440014ID.GO.PADANG0215LTK${ticket.id.replace(/\D/g,'')}520458125303360540${unpaidAmount}5802ID5912LUTECH_PADANG6006PADANG630489AB`;
      const link = document.createElement('a');
      link.href = qrisSrc;
      link.download = `QRIS-LUTECH-${ticket.id}.png`;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
      <div className="relative w-full max-w-lg bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-950/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/30 flex items-center justify-center shrink-0">
              <QrCode className="w-5 h-5 text-amber-600 dark:text-amber-500" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-sm sm:text-base text-neutral-950 dark:text-white">Payment Gateway QRIS & Bank</h3>
              <p className="text-[10px] sm:text-[11px] text-neutral-600 dark:text-neutral-400">LUTECH Padang Official Service Bill</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isSuccess ? (
          /* Payment Success Confirmation */
          <div className="p-6 sm:p-8 text-center space-y-6 overflow-y-auto overscroll-contain flex-1">
            <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/40 flex items-center justify-center mx-auto animate-in zoom-in-50 duration-300">
              <CheckCircle2 className="w-8 h-8 text-amber-600 dark:text-amber-500" />
            </div>

            <div className="space-y-1">
              <h3 className="font-heading font-extrabold text-2xl text-neutral-950 dark:text-white">Pembayaran Berhasil!</h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-300">
                Terima kasih, tagihan servis untuk tiket <strong className="text-amber-700 dark:text-amber-500">{ticket.id}</strong> telah lunas.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-xs space-y-2 text-left">
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Total Dibayar:</span>
                <span className="font-mono text-amber-700 dark:text-amber-500 font-bold">{formatRupiah(ticket.totalFee)}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Metode:</span>
                <span className="uppercase text-neutral-900 dark:text-neutral-200 font-semibold">{paymentTab}</span>
              </div>
              <div className="flex justify-between text-neutral-600 dark:text-neutral-400">
                <span>Status Servis:</span>
                <span className="text-neutral-900 dark:text-neutral-300 font-medium">{ticket.status}</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs transition-colors shadow-md shadow-amber-500/20"
            >
              Selesai & Tutup
            </button>
          </div>
        ) : (
          /* Payment Flow */
          <div className="p-5 sm:p-6 space-y-5 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
            
            {/* Amount Summary */}
            <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 flex items-center justify-between shadow-sm">
              <div>
                <span className="text-[11px] text-neutral-500 dark:text-neutral-400 font-mono">Tiket: {ticket.id}</span>
                <h4 className="text-xs font-semibold text-neutral-950 dark:text-white mt-0.5">{ticket.deviceBrand}</h4>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block">Total Tagihan:</span>
                <span className="font-mono font-extrabold text-amber-600 dark:text-amber-500 text-lg sm:text-xl">
                  {formatRupiah(unpaidAmount)}
                </span>
              </div>
            </div>

            {/* Method Tabs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
              <button
                type="button"
                onClick={() => setPaymentTab('transfer')}
                className={`py-2 px-1 text-[10px] sm:text-xs font-semibold rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                  paymentTab === 'transfer'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <Building2 className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Transfer Bank</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentTab('cash')}
                className={`py-2 px-1 text-[10px] sm:text-xs font-semibold rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                  paymentTab === 'cash'
                    ? 'bg-emerald-500 text-neutral-950 shadow-md font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                }`}
              >
                <DollarSign className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Tunai (Kasir)</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentTab('qris')}
                className={`py-2 px-1 text-[10px] sm:text-xs font-semibold rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                  paymentTab === 'qris'
                    ? 'bg-amber-500 text-neutral-950 shadow-md font-bold'
                    : safeCompany.enableQris
                    ? 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                    : 'text-neutral-400 dark:text-neutral-600 hover:text-neutral-700 dark:hover:text-neutral-400'
                }`}
              >
                <QrCode className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{safeCompany.enableQris ? 'QRIS Toko' : 'QRIS (Beku)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentTab('online')}
                className={`py-2 px-1 text-[10px] sm:text-xs font-semibold rounded-lg flex flex-col sm:flex-row items-center justify-center gap-1 transition-all ${
                  paymentTab === 'online'
                    ? 'bg-blue-600 text-white shadow-md font-bold'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">Xendit (Otomatis)</span>
              </button>
            </div>

            {/* Tab 1: QRIS Display */}
            {paymentTab === 'qris' && (
              safeCompany.enableQris ? (
                <div className="space-y-4 text-center">
                  {/* Visual QRIS Code Box */}
                  <div className="p-5 rounded-2xl bg-white text-neutral-950 inline-block mx-auto shadow-md border border-neutral-200 dark:border-neutral-700">
                    <div className="text-[10px] font-bold tracking-widest uppercase mb-1 text-neutral-800">
                      QRIS • LUTECH PADANG
                    </div>
                    <div className="w-48 h-48 sm:w-56 sm:h-56 mx-auto bg-neutral-50 rounded-lg p-2 flex items-center justify-center relative border border-neutral-300 overflow-hidden shadow-xs">
                      <img 
                        src={safeCompany.qrisImageUrl || `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=00020101021226580016ID.CO.QRIS.WWW01189360099800000881250215ID102008812100303UMI51440014ID.GO.PADANG0215LTK${ticket.id.replace(/\D/g,'')}520458125303360540${unpaidAmount}5802ID5912LUTECH_PADANG6006PADANG630489AB`} 
                        alt="QRIS LUTECH Padang" 
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <p className="text-[10px] font-bold text-neutral-700 mt-2">
                      NMID: {safeCompany.qrisNmid || 'ID1020088121003'} • LUTECH DIGITAL
                    </p>
                  </div>

                  {/* Download QRIS Action Section */}
                  <div className="space-y-2 max-w-sm mx-auto">
                    <button
                      type="button"
                      onClick={handleDownloadQris}
                      disabled={isDownloading}
                      className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
                    >
                      {isDownloading ? (
                        <>
                          <Clock className="w-4 h-4 animate-spin" />
                          <span>Menyiapkan Gambar QRIS...</span>
                        </>
                      ) : downloadSuccess ? (
                        <>
                          <Check className="w-4 h-4 text-neutral-950" />
                          <span>Gambar QRIS Berhasil Diunduh!</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Download Gambar QRIS (Hemat / Tanpa Screenshot)</span>
                        </>
                      )}
                    </button>

                    <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-700 dark:text-neutral-300 flex items-center justify-center gap-2 shadow-sm">
                      <Smartphone className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0" />
                      <span>Download QR &gt; Buka M-Banking / e-Wallet &gt; Scan dari Galeri Foto</span>
                    </div>
                  </div>

                  {/* Supported Wallets text */}
                  <div className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    <p>Mendukung: <strong>BCA Mobile, Bank Nagari, GoPay, OVO, DANA, ShopeePay, Livin Mandiri, BRImo, BNI Mobile</strong></p>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-2xl bg-amber-50 dark:bg-neutral-950 border border-amber-300 dark:border-neutral-800 text-center space-y-4 max-w-md mx-auto">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center mx-auto">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 inline-block">
                      Status: Dibekukan Sementara
                    </span>
                    <h4 className="font-heading font-black text-sm text-neutral-950 dark:text-white">
                      Pembayaran QRIS Sedang Dinonaktifkan
                    </h4>
                    <p className="text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed">
                      Untuk kemudahan pencatatan kasir, metode QRIS sedang ditutup sementara. Silakan lakukan pembayaran secara <strong>Tunai (Cash)</strong> di meja kasir workshop atau melalui <strong>Transfer Rekening Bank</strong>.
                    </p>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setPaymentTab('cash')}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs shadow-sm flex items-center justify-center gap-1.5 transition-all"
                    >
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Bayar Tunai di Kasir</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentTab('transfer')}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-neutral-200 dark:bg-neutral-800 hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Building2 className="w-3.5 h-3.5" />
                      <span>Transfer Bank Toko</span>
                    </button>
                  </div>
                </div>
              )
            )}

            {/* Tab: Tunai di Meja Kasir */}
            {paymentTab === 'cash' && (
              <div className="space-y-4">
                <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300 dark:border-emerald-500/30 space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-neutral-950 dark:text-white">Pembayaran Tunai (Cash di Kasir)</h4>
                      <p className="text-[11px] text-neutral-600 dark:text-neutral-400">Bayar langsung saat penyerahan unit atau pengambilan di workshop LUTECH Padang</p>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs space-y-2 shadow-xs">
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-neutral-500">Alamat Meja Kasir:</span>
                      <span className="font-semibold text-neutral-900 dark:text-white text-right max-w-[240px]">{safeCompany.address}, {safeCompany.city}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-neutral-500">Jam Operasional:</span>
                      <span className="font-semibold text-neutral-900 dark:text-white">{safeCompany.operatingHours}</span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-neutral-200 dark:border-neutral-800">
                      <span className="text-neutral-500">Jumlah Tagihan:</span>
                      <span className="font-mono font-black text-emerald-600 dark:text-emerald-400 text-base">{formatRupiah(unpaidAmount)}</span>
                    </div>
                  </div>

                  <p className="text-[11px] text-neutral-600 dark:text-neutral-400 leading-relaxed">
                    Setelah pembayaran diterima oleh kasir, kasir kami akan langsung mencetak nota fisik tanda lunas dan status tiket Anda akan otomatis berubah menjadi <strong>LUNAS</strong> bergaransi resmi.
                  </p>

                  <a
                    href={`https://wa.me/${safeCompany.whatsapp}?text=Halo%20Kasir%20LUTECH%20Padang,%20saya%20ingin%20konfirmasi%20pembayaran%20tunai%20untuk%20tiket%20*${ticket.id}*%20atas%20nama%20*${ticket.customerName}*%20sebesar%20*${formatRupiah(unpaidAmount)}*`}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Konfirmasi ke WhatsApp Kasir Toko</span>
                  </a>
                </div>
              </div>
            )}

            {/* Tab 2: Bank Transfer Details */}
            {paymentTab === 'transfer' && (
              <div className="space-y-3">
                <div className="p-4 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3 shadow-sm">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-400">Nama Bank:</span>
                    <span className="font-bold text-neutral-950 dark:text-white">{bank.bankName}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-neutral-600 dark:text-neutral-400">Atas Nama (A/N):</span>
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">{bank.accountHolder}</span>
                  </div>
                  <div className="pt-2 border-t border-neutral-200 dark:border-neutral-900 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-neutral-500 dark:text-neutral-400 block">Nomor Rekening:</span>
                      <span className="font-mono font-bold text-amber-600 dark:text-amber-500 text-base tracking-wider">
                        {bank.accountNumber}
                      </span>
                    </div>
                    <button
                      onClick={copyAccountNumber}
                      className="px-3 py-1.5 rounded-lg bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-xs text-neutral-800 dark:text-neutral-200 flex items-center gap-1 font-semibold transition-colors"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedBank ? 'Disalin!' : 'Salin No. Rek'}</span>
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200 dark:border-neutral-800 text-[11px] text-neutral-600 dark:text-neutral-400 space-y-1">
                  <p>1. Transfer sesuai nominal tepat: <strong className="text-neutral-950 dark:text-white">{formatRupiah(unpaidAmount)}</strong></p>
                  <p>2. Cantumkan berita transfer: <strong className="text-amber-700 dark:text-amber-500">{ticket.id}</strong></p>
                  <p>3. Konfirmasi pembayaran melalui tombol di bawah atau kirim bukti ke WhatsApp.</p>
                </div>
              </div>
            )}

            
            {/* Tab 3: Online Payment (Xendit) */}
            {paymentTab === 'online' && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 text-center space-y-3 shadow-sm">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800/50 rounded-full flex items-center justify-center mx-auto mb-2">
                    <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h4 className="font-bold text-blue-900 dark:text-blue-300 text-sm">Pembayaran Otomatis</h4>
                  <p className="text-[11px] text-blue-700 dark:text-blue-400 max-w-xs mx-auto">
                    Bayar menggunakan Virtual Account (BCA, Mandiri, BNI, BRI), E-Wallet, atau Kartu Kredit. Verifikasi lunas akan berjalan otomatis.
                  </p>
                </div>
              </div>
            )}

            
            {/* Optional Proof Upload */}
            {paymentTab !== 'online' && (
              <div className="p-3.5 rounded-xl bg-neutral-50 dark:bg-neutral-950 border border-dashed border-neutral-300 dark:border-neutral-800 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <label className="block text-neutral-700 dark:text-neutral-300 font-medium">
                    Upload Bukti Transfer / Screenshot (WAJIB)
                  </label>
                  {proofImage && (
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Siap Dikirim
                    </span>
                  )}
                </div>

                {!proofImage ? (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSimulateProofUpload}
                    className="w-full text-neutral-600 dark:text-neutral-400 text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-neutral-200 file:text-neutral-800 dark:file:bg-neutral-800 dark:file:text-neutral-200 hover:file:bg-neutral-300 dark:hover:file:bg-neutral-700 cursor-pointer"
                  />
                ) : (
                  <div className="space-y-2">
                    <div className="relative aspect-video max-h-48 w-full rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-700 bg-neutral-900 group">
                      <img
                        src={proofImage}
                        alt="Preview Bukti Transfer"
                        className="w-full h-full object-contain"
                      />
                      <button
                        type="button"
                        onClick={() => setProofImage(null)}
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-red-600 text-white transition-colors"
                        title="Hapus / Ganti Bukti Transfer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-neutral-500">
                      <span>✓ Gambar bukti transfer terlampir</span>
                      <button
                        type="button"
                        onClick={() => setProofImage(null)}
                        className="text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                      >
                        Ganti Foto
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2">
              {paymentTab === 'online' ? (
                <button
                  type="button"
                  onClick={handleXenditPayment}
                  disabled={isProcessing}
                  className="w-full py-3.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Membuat Invoice Pembayaran...</span>
                  ) : (
                    <>
                      <ArrowRight className="w-4 h-4" />
                      <span>Bayar Sekarang (Xendit)</span>
                    </>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSimulatePayment}
                  disabled={isProcessing || !proofImage}
                  className="w-full py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isProcessing ? (
                    <span>Memverifikasi Pembayaran...</span>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Saya Sudah Bayar (Konfirmasi Manual)</span>
                    </>
                  )}
                </button>
              )}

            </div>

          </div>
        )}

      </div>
    </div>
  );
};

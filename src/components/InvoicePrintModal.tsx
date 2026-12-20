import React from 'react';
import { 
  X, 
  Printer, 
  Download, 
  Laptop, 
  ShieldCheck, 
  QrCode, 
  CheckCircle2,
  Calendar,
  User,
  Phone,
  MapPin
} from 'lucide-react';
import { CompanyInfo, ServiceTicket } from '../types';
import { initialCompanyInfo } from '../data/initialData';
import { printElement } from '../utils/printHelper';

interface InvoicePrintModalProps {
  ticket: ServiceTicket | null;
  companyInfo?: CompanyInfo;
  isOpen: boolean;
  onClose: () => void;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({
  ticket,
  companyInfo = initialCompanyInfo,
  isOpen,
  onClose,
}) => {
  const invoiceRef = React.useRef<HTMLDivElement>(null);
  const safeCompany = companyInfo || initialCompanyInfo;
  if (!isOpen || !ticket) return null;

  const laborFee = Number(ticket.laborFee ?? ticket.serviceFee ?? 0);
  const partsFee = Number(ticket.partsFee ?? ticket.sparepartCost ?? 0);
  const totalFee = Number(ticket.totalFee ?? (laborFee + partsFee) ?? 0);
  const paidAmount = Number(ticket.paidAmount ?? (ticket.paymentStatus === 'paid' ? totalFee : 0));
  const discount = Number(ticket.discount ?? 0);
  const deviceType = (ticket.deviceType || 'laptop').toUpperCase();
  const problem = ticket.problemDescription || ticket.issueDescription || '-';
  const diagnosis = ticket.diagnosedProblem || ticket.diagnosis || '';
  const technician = ticket.technicianName || ticket.assignedTechnician || 'Tim Teknisi LUTECH';

  const handlePrint = () => {
    printElement(invoiceRef.current, `Nota Servis ${ticket.id} - LUTECH Padang`);
  };

  const handleOpenStandalone = () => {
    window.open(`/invoice/${encodeURIComponent(ticket.id)}`, '_blank');
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(val || 0));
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 print:static print:block print:p-0 print:bg-white print:overflow-visible print:inset-auto print:z-auto touch-pan-y">
      <div className="relative w-full max-w-3xl bg-white text-neutral-900 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col print:static print:block print:max-h-none print:shadow-none print:border-none print:rounded-none print:w-full print:max-w-none print:p-0 print:m-0">
        
        {/* Modal Toolbar (Hidden on Print) */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3 bg-neutral-900 text-white border-b border-neutral-800 print:hidden shrink-0">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-amber-500" />
            <span className="font-heading font-bold text-xs sm:text-sm">Nota & Invoice Servis Resmi LUTECH Padang</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleOpenStandalone}
              className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-400 font-bold text-xs flex items-center gap-1.5 transition-all border border-neutral-700"
              title="Buka tampilan nota di tab baru khusus cetak/download PDF"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tab Baru (PDF)</span>
            </button>
            <button
              onClick={handlePrint}
              className="px-3 sm:px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow cursor-pointer active:scale-95"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Nota</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div 
          ref={invoiceRef}
          id="printable-invoice-content" 
          className="p-6 sm:p-10 space-y-6 text-xs text-neutral-800 bg-white overflow-y-auto overscroll-contain flex-1 touch-pan-y print:overflow-visible print:p-0 print:m-0 printable-document"
        >
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-neutral-900 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-neutral-950 flex items-center justify-center text-amber-500 font-extrabold text-sm">
                  LP
                </div>
                <h1 className="font-heading font-extrabold text-2xl tracking-tight text-neutral-950">
                  LUTECH <span className="text-amber-600">PADANG</span>
                </h1>
              </div>
              <p className="text-[11px] text-neutral-600 font-medium mt-1">
                Spesialis Servis Laptop • PC Custom Rig • IT Solutions
              </p>
              <p className="text-[11px] text-neutral-600">
                {safeCompany.address}, {safeCompany.city}
              </p>
              <p className="text-[11px] text-neutral-600">
                WA: <strong>{safeCompany.phone}</strong> • IG: <strong>{safeCompany.instagramHandle}</strong>
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-neutral-950 text-white font-mono font-bold text-sm rounded">
                NOTA SERVIS RESMI
              </span>
              <p className="font-mono text-xs font-bold text-neutral-900 mt-1">
                No. Tiket: {ticket.id}
              </p>
              <p className="text-[11px] text-neutral-500">
                Tanggal: {ticket.createdAt}
              </p>
              <div className="pt-1">
                <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${
                  ticket.paymentStatus === 'paid' 
                    ? 'bg-amber-100 text-amber-800 border-amber-300' 
                    : 'bg-amber-100 text-amber-800 border-amber-300'
                }`}>
                  Status: {ticket.paymentStatus === 'paid' ? 'LUNAS (PAID)' : 'BELUM LUNAS'}
                </span>
              </div>
            </div>
          </div>

          {/* Customer & Device Meta Grid */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-neutral-50 border border-neutral-200">
            <div className="space-y-1">
              <p className="font-bold text-neutral-900 uppercase text-[10px]">Data Pelanggan:</p>
              <p className="font-semibold text-neutral-950">{ticket.customerName}</p>
              <p className="text-neutral-600">Telp / WA: {ticket.customerPhone}</p>
              <p className="text-neutral-600">Alamat: {ticket.customerAddress || 'Kota Padang'}</p>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-neutral-900 uppercase text-[10px]">Perangkat Servis:</p>
              <p className="font-semibold text-neutral-950">{ticket.deviceBrand} {ticket.deviceModel ? ticket.deviceModel : ''} ({deviceType})</p>
              <p className="text-neutral-600">Serial No: {ticket.deviceSerial || '-'}</p>
              {ticket.deviceSpecs && (
                <p className="text-neutral-600">Spesifikasi: <span className="font-medium text-neutral-800">{ticket.deviceSpecs}</span></p>
              )}
              <p className="text-neutral-600">Teknisi: <strong className="text-neutral-900">{technician}</strong></p>
              <p className="text-neutral-600">Petugas / Kasir: <strong className="text-neutral-900">{ticket.createdByName || 'Admin LUTECH'}</strong></p>
            </div>
          </div>

          {/* Kelengkapan Dititipkan Badge */}
          {ticket.accessories && ticket.accessories.length > 0 && (
            <div className="p-2.5 rounded-lg border border-neutral-200 bg-amber-50/60 flex items-center gap-2 flex-wrap text-xs">
              <span className="font-bold text-neutral-900 uppercase text-[10px] shrink-0">Kelengkapan Ditinggal:</span>
              <div className="flex flex-wrap gap-1.5">
                {(Array.isArray(ticket.accessories) ? ticket.accessories : [ticket.accessories]).map((acc: string, idx: number) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-white border border-neutral-300 font-semibold text-neutral-800 text-[10px]">
                    ✓ {acc}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Issue & Solution Summary */}
          <div className="space-y-2">
            <div className="p-3 rounded-lg border border-neutral-200 bg-white">
              <span className="font-bold text-neutral-900 block mb-0.5">Keluhan Awal:</span>
              <p className="text-neutral-700">{problem}</p>
            </div>
            {diagnosis && (
              <div className="p-3 rounded-lg border border-neutral-200 bg-white">
                <span className="font-bold text-neutral-900 block mb-0.5">Hasil Diagnosa & Solusi:</span>
                <p className="text-neutral-700">{diagnosis}</p>
              </div>
            )}
          </div>

          {/* Items & Pricing Table */}
          <div className="border border-neutral-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-neutral-100 border-b border-neutral-200 text-neutral-700">
                <tr>
                  <th className="py-2.5 px-3 font-semibold">No</th>
                  <th className="py-2.5 px-3 font-semibold">Rincian Perbaikan & Sparepart</th>
                  <th className="py-2.5 px-3 font-semibold">Kategori</th>
                  <th className="py-2.5 px-2 font-semibold text-center">Qty</th>
                  <th className="py-2.5 px-3 font-semibold">Garansi</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Harga Satuan</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {ticket.repairItems && ticket.repairItems.length > 0 ? (
                  <>
                    {ticket.repairItems.map((item, idx) => {
                      const qty = item.quantity && item.quantity > 1 ? item.quantity : 1;
                      const sub = (Number(item.cost) || 0) * qty;
                      return (
                        <tr key={item.id || idx}>
                          <td className="py-2 px-3 text-neutral-500">{idx + 1}</td>
                          <td className="py-2 px-3 font-medium text-neutral-900">
                            {item.name}
                            {item.isPaid ? (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                SUDAH DIBAYAR
                              </span>
                            ) : (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                BELUM DIBAYAR
                              </span>
                            )}
                          </td>
                          <td className="py-2 px-3 text-neutral-600 capitalize">{item.category || 'sparepart'}</td>
                          <td className="py-2 px-2 text-center font-mono font-medium">{qty}</td>
                          <td className="py-2 px-3 font-semibold text-amber-700">{item.warranty || '30 Hari'}</td>
                          <td className="py-2 px-3 text-right font-mono text-neutral-600">{formatRupiah(item.cost)}</td>
                          <td className="py-2 px-3 text-right font-mono font-bold text-neutral-900">{formatRupiah(sub)}</td>
                        </tr>
                      );
                    })}
                    {laborFee > 0 && !ticket.repairItems.some(i => i.category === 'labor') && (
                      <tr>
                        <td className="py-2 px-3 text-neutral-500">{ticket.repairItems.length + 1}</td>
                        <td className="py-2 px-3 font-medium text-neutral-900">Jasa Servis & Analisa Hardware</td>
                        <td className="py-2 px-3 text-neutral-600 capitalize">Jasa</td>
                        <td className="py-2 px-2 text-center font-mono font-medium">1</td>
                        <td className="py-2 px-3 font-semibold text-amber-700">{ticket.warranty || '30 Hari'}</td>
                        <td className="py-2 px-3 text-right font-mono text-neutral-600">{formatRupiah(laborFee)}</td>
                        <td className="py-2 px-3 text-right font-mono font-bold text-neutral-900">{formatRupiah(laborFee)}</td>
                      </tr>
                    )}
                  </>
                ) : (
                  <>
                    <tr>
                      <td className="py-2.5 px-3 text-neutral-500">1</td>
                      <td className="py-2.5 px-3 font-medium text-neutral-900">Jasa Servis & Analisa Hardware</td>
                      <td className="py-2.5 px-3 text-neutral-600 capitalize">Jasa</td>
                      <td className="py-2.5 px-2 text-center font-mono font-medium">1</td>
                      <td className="py-2.5 px-3 font-semibold text-amber-700">{ticket.warranty || '30 Hari'}</td>
                      <td className="py-2.5 px-3 text-right font-mono text-neutral-600">{formatRupiah(laborFee || totalFee)}</td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-neutral-900">{formatRupiah(laborFee || totalFee)}</td>
                    </tr>
                    {partsFee > 0 && (
                      <tr>
                        <td className="py-2.5 px-3 text-neutral-500">2</td>
                        <td className="py-2.5 px-3 font-medium text-neutral-900">
                          {ticket.replacedComponents && ticket.replacedComponents.length > 0
                            ? ticket.replacedComponents.join(', ')
                            : 'Komponen / Sparepart Pengganti'}
                        </td>
                        <td className="py-2.5 px-3 text-neutral-600 capitalize">Sparepart</td>
                        <td className="py-2.5 px-2 text-center font-mono font-medium">1</td>
                        <td className="py-2.5 px-3 font-semibold text-amber-700">{ticket.warranty || '30 Hari'}</td>
                        <td className="py-2.5 px-3 text-right font-mono text-neutral-600">{formatRupiah(partsFee)}</td>
                        <td className="py-2.5 px-3 text-right font-mono font-bold text-neutral-900">{formatRupiah(partsFee)}</td>
                      </tr>
                    )}
                  </>
                )}
              </tbody>
            </table>
          </div>

          {/* Financial Totals */}
          {(() => {
            const items = ticket.repairItems || [];
            const paidParts = items.filter(it => it.isPaid === true).reduce((sum, it) => sum + (Number(it.cost) || 0) * (it.quantity || 1), 0);
            const unpaidParts = Math.max(0, partsFee - paidParts);
            const unpaid = Math.max(0, totalFee - paidAmount);
            const dpVal = typeof ticket.dpAmount === 'number' ? ticket.dpAmount : Math.max(0, paidAmount - paidParts);

            return (
              <div className="flex justify-end pt-2">
                <div className="w-88 sm:w-96 space-y-2 text-xs bg-neutral-50/70 p-3.5 rounded-xl border border-neutral-200">
                  {/* Section 1: Estimasi Proyek */}
                  <div className="space-y-1">
                    <p className="text-[10px] font-extrabold uppercase text-neutral-500 tracking-wider">1. Estimasi Biaya Proyek</p>
                    {partsFee > 0 && (
                      <div className="flex justify-between text-neutral-600">
                        <span>Subtotal Komponen / Sparepart:</span>
                        <span className="font-mono">{formatRupiah(partsFee)}</span>
                      </div>
                    )}
                    {laborFee > 0 && (
                      <div className="flex justify-between text-neutral-600">
                        <span>Biaya Jasa Servis:</span>
                        <span className="font-mono">{formatRupiah(laborFee)}</span>
                      </div>
                    )}
                    {discount > 0 && (
                      <div className="flex justify-between text-amber-700 font-semibold">
                        <span>Diskon Promosi / Voucher:</span>
                        <span className="font-mono">-{formatRupiah(discount)}</span>
                      </div>
                    )}
                    <div className="pt-1.5 border-t border-neutral-900 flex justify-between font-extrabold text-neutral-950 text-xs sm:text-sm">
                      <span>TOTAL ESTIMASI PROYEK:</span>
                      <span className="font-mono text-amber-600">{formatRupiah(totalFee)}</span>
                    </div>
                  </div>

                  {/* Section 2: Pembayaran Diterima */}
                  <div className="space-y-1 pt-2 border-t border-dashed border-neutral-300">
                    <p className="text-[10px] font-extrabold uppercase text-neutral-500 tracking-wider">2. Pembayaran Diterima</p>
                    {paidParts > 0 && (
                      <div className="flex justify-between text-emerald-700 font-medium">
                        <span>• Sparepart Telah Dibayar:</span>
                        <span className="font-mono font-bold">{formatRupiah(paidParts)}</span>
                      </div>
                    )}
                    {dpVal > 0 && (
                      <div className="flex justify-between text-blue-700 font-medium">
                        <span>• Uang Muka / DP Jasa:</span>
                        <span className="font-mono font-bold">{formatRupiah(dpVal)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-blue-800 font-bold border-t border-blue-100 pt-1">
                      <span>Total Pembayaran Masuk:</span>
                      <span className="font-mono font-extrabold">{formatRupiah(paidAmount)}</span>
                    </div>
                  </div>

                  {/* Section 3: Sisa Pelunasan */}
                  <div className="pt-2 border-t-2 border-neutral-900">
                    <div className="flex justify-between items-center font-black text-xs sm:text-sm">
                      <span className="text-neutral-950">SISA YANG HARUS DILUNASI:</span>
                      <span className={`font-mono ${unpaid === 0 && totalFee > 0 ? 'text-emerald-700' : 'text-amber-700'}`}>
                        {unpaid === 0 && totalFee > 0 ? 'Rp 0 (LUNAS)' : formatRupiah(unpaid)}
                      </span>
                    </div>
                    {unpaid > 0 && unpaidParts === 0 ? (
                      <p className="text-right text-[11px] font-bold text-emerald-700 mt-1">
                        ✓ Semua sparepart sudah lunas, tinggal sisa jasa servis
                      </p>
                    ) : unpaid > 0 && unpaidParts > 0 ? (
                      <p className="text-right text-[10px] text-neutral-500 mt-0.5">
                        (Termasuk part belum lunas: {formatRupiah(unpaidParts)})
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Terms & Signatures */}
          <div className="space-y-4 pt-4 border-t border-neutral-200 text-[10px] text-neutral-600">
            
            {/* Warranty Rules */}
            <div className="space-y-1">
              <p className="font-bold text-neutral-900 uppercase">Ketentuan Garansi LUTECH Padang:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Garansi berlaku sesuai durasi yang tertera pada nota ini sejak tanggal pengambilan unit.</li>
                <li>Garansi gugur jika: Segel LUTECH rusak/sobek, terkena cairan baru, human error (jatuh/terbanting), atau tegangan petir.</li>
                <li>Harap simpan nota ini atau screenshot tiket digital saat melakukan klaim garansi.</li>
              </ul>
            </div>

            {/* Signature Box: Customer, Cashier, Technician */}
            <div className="grid grid-cols-3 gap-4 pt-2 text-center">
              <div className="space-y-8">
                <p className="font-semibold text-neutral-900">Pelanggan,</p>
                <div className="pt-6 border-b border-neutral-400 w-28 mx-auto" />
                <p className="font-bold text-neutral-950">({ticket.customerName || 'Pelanggan'})</p>
              </div>

              <div className="space-y-8">
                <p className="font-semibold text-neutral-900">Petugas / Kasir,</p>
                <div className="pt-6 border-b border-neutral-400 w-28 mx-auto" />
                <p className="font-bold text-neutral-950">({ticket.createdByName || 'Admin LUTECH'})</p>
              </div>

              <div className="space-y-8">
                <p className="font-semibold text-neutral-900">Teknisi Penanggung Jawab,</p>
                <div className="pt-6 border-b border-neutral-400 w-28 mx-auto" />
                <p className="font-bold text-neutral-950">({technician})</p>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

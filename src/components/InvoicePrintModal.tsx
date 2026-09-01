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
  const safeCompany = companyInfo || initialCompanyInfo;
  if (!isOpen || !ticket) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatRupiah = (val: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 print:p-0 print:bg-white">
      <div className="relative w-full max-w-3xl bg-white text-slate-900 rounded-2xl shadow-2xl overflow-hidden my-6 print:shadow-none print:border-none print:rounded-none">
        
        {/* Modal Toolbar (Hidden on Print) */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-900 text-white border-b border-slate-800 print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-4 h-4 text-amber-500" />
            <span className="font-heading font-bold text-sm">Nota & Invoice Servis Resmi Lutek Padang</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Nota / PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Container */}
        <div className="p-8 sm:p-10 space-y-6 text-xs text-slate-800 bg-white">
          
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b-2 border-slate-900 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-slate-950 flex items-center justify-center text-amber-500 font-extrabold text-sm">
                  LP
                </div>
                <h1 className="font-heading font-extrabold text-2xl tracking-tight text-slate-950">
                  LUTEK <span className="text-amber-600">PADANG</span>
                </h1>
              </div>
              <p className="text-[11px] text-slate-600 font-medium mt-1">
                Spesialis Servis Laptop • PC Custom Rig • IT Solutions
              </p>
              <p className="text-[11px] text-slate-600">
                {safeCompany.address}, {safeCompany.city}
              </p>
              <p className="text-[11px] text-slate-600">
                WA: <strong>{safeCompany.phone}</strong> • IG: <strong>{safeCompany.instagramHandle}</strong>
              </p>
            </div>

            <div className="text-left sm:text-right space-y-1">
              <span className="inline-block px-3 py-1 bg-slate-950 text-white font-mono font-bold text-sm rounded">
                NOTA SERVIS RESMI
              </span>
              <p className="font-mono text-xs font-bold text-slate-900 mt-1">
                No. Tiket: {ticket.id}
              </p>
              <p className="text-[11px] text-slate-500">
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
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
            <div className="space-y-1">
              <p className="font-bold text-slate-900 uppercase text-[10px]">Data Pelanggan:</p>
              <p className="font-semibold text-slate-950">{ticket.customerName}</p>
              <p className="text-slate-600">Telp / WA: {ticket.customerPhone}</p>
              <p className="text-slate-600">Alamat: {ticket.customerAddress || 'Kota Padang'}</p>
            </div>

            <div className="space-y-1">
              <p className="font-bold text-slate-900 uppercase text-[10px]">Perangkat Servis:</p>
              <p className="font-semibold text-slate-950">{ticket.deviceBrand} ({ticket.deviceType.toUpperCase()})</p>
              <p className="text-slate-600">Serial No: {ticket.deviceSerial || '-'}</p>
              <p className="text-slate-600">Teknisi: {ticket.technicianName}</p>
            </div>
          </div>

          {/* Issue & Solution Summary */}
          <div className="space-y-2">
            <div className="p-3 rounded-lg border border-slate-200 bg-white">
              <span className="font-bold text-slate-900 block mb-0.5">Keluhan Awal:</span>
              <p className="text-slate-700">{ticket.problemDescription}</p>
            </div>
            {ticket.diagnosedProblem && (
              <div className="p-3 rounded-lg border border-slate-200 bg-white">
                <span className="font-bold text-slate-900 block mb-0.5">Hasil Diagnosa & Solusi:</span>
                <p className="text-slate-700">{ticket.diagnosedProblem}</p>
              </div>
            )}
          </div>

          {/* Items & Pricing Table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <table className="w-full text-left">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">No</th>
                  <th className="py-2.5 px-4 font-semibold">Rincian Perbaikan & Sparepart</th>
                  <th className="py-2.5 px-4 font-semibold">Kategori</th>
                  <th className="py-2.5 px-4 font-semibold">Garansi</th>
                  <th className="py-2.5 px-4 font-semibold text-right">Biaya (Rp)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {ticket.repairItems && ticket.repairItems.length > 0 ? (
                  ticket.repairItems.map((item, idx) => (
                    <tr key={item.id}>
                      <td className="py-2 px-4 text-slate-500">{idx + 1}</td>
                      <td className="py-2 px-4 font-medium text-slate-900">{item.name}</td>
                      <td className="py-2 px-4 text-slate-600 capitalize">{item.category}</td>
                      <td className="py-2 px-4 font-semibold text-amber-700">{item.warranty || '30 Hari'}</td>
                      <td className="py-2 px-4 text-right font-mono font-medium">{formatRupiah(item.cost)}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-3 px-4 text-center text-slate-500 italic">
                      Biaya servis umum: {formatRupiah(ticket.totalFee)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Financial Totals */}
          <div className="flex justify-end pt-2">
            <div className="w-64 space-y-1.5">
              <div className="flex justify-between text-slate-600">
                <span>Biaya Jasa:</span>
                <span className="font-mono">{formatRupiah(ticket.laborFee)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Total Sparepart:</span>
                <span className="font-mono">{formatRupiah(ticket.partsFee)}</span>
              </div>
              {ticket.discount > 0 && (
                <div className="flex justify-between text-amber-700 font-semibold">
                  <span>Diskon:</span>
                  <span className="font-mono">-{formatRupiah(ticket.discount)}</span>
                </div>
              )}
              <div className="pt-2 border-t-2 border-slate-900 flex justify-between font-bold text-slate-950 text-sm">
                <span>Total Akhir:</span>
                <span className="font-mono">{formatRupiah(ticket.totalFee)}</span>
              </div>
              <div className="flex justify-between text-slate-700">
                <span>Sudah Dibayar:</span>
                <span className="font-mono font-bold text-amber-700">{formatRupiah(ticket.paidAmount || 0)}</span>
              </div>
            </div>
          </div>

          {/* Terms & Signatures */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-[10px] text-slate-600">
            
            {/* Warranty Rules */}
            <div className="sm:col-span-2 space-y-1">
              <p className="font-bold text-slate-900 uppercase">Ketentuan Garansi Lutek Padang:</p>
              <ul className="list-disc pl-4 space-y-0.5">
                <li>Garansi berlaku sesuai durasi yang tertera pada nota ini sejak tanggal pengambilan unit.</li>
                <li>Garansi gugur jika: Segel Lutek rusak/sobek, terkena cairan baru, human error (jatuh/terbanting), atau tegangan petir.</li>
                <li>Harap simpan nota ini atau screenshot tiket digital saat melakukan klaim garansi.</li>
              </ul>
            </div>

            {/* Signature Box */}
            <div className="text-center space-y-8 pt-2">
              <p className="font-semibold text-slate-900">Teknisi Lutek Padang,</p>
              <div className="pt-6 border-b border-slate-400 w-32 mx-auto" />
              <p className="font-bold text-slate-950">({ticket.technicianName})</p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};

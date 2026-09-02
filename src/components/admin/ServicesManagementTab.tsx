import React, { useState } from 'react';
import { 
  Plus, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  ShieldCheck, 
  DollarSign, 
  X, 
  Save, 
  RotateCcw,
  Wrench,
  Cpu,
  Layers,
  Monitor
} from 'lucide-react';
import { ServicePackage } from '../../types';
import { StorageService } from '../../services/storage';

interface ServicesManagementTabProps {
  onRefreshData: () => void;
}

export const ServicesManagementTab: React.FC<ServicesManagementTabProps> = ({ onRefreshData }) => {
  const [services, setServices] = useState<ServicePackage[]>(() => StorageService.getServices());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Hardware Perbaikan');
  const [startingPrice, setStartingPrice] = useState<number>(150000);
  const [estimatedTime, setEstimatedTime] = useState('1 - 3 Hari');
  const [warranty, setWarranty] = useState('Garansi 30 - 60 Hari');
  const [iconName, setIconName] = useState('Cpu');
  const [popular, setPopular] = useState(false);
  const [shortDesc, setShortDesc] = useState('');
  const [fullDesc, setFullDesc] = useState('');
  const [featuresText, setFeaturesText] = useState('');

  const resetForm = () => {
    setTitle('');
    setCategory('Hardware Perbaikan');
    setStartingPrice(150000);
    setEstimatedTime('1 - 3 Hari');
    setWarranty('Garansi 30 - 60 Hari');
    setIconName('Cpu');
    setPopular(false);
    setShortDesc('');
    setFullDesc('');
    setFeaturesText('');
    setEditingId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (pkg: ServicePackage) => {
    setEditingId(pkg.id);
    setTitle(pkg.title);
    setCategory(pkg.category);
    setStartingPrice(pkg.startingPrice);
    setEstimatedTime(pkg.estimatedTime);
    setWarranty(pkg.warranty);
    setIconName(pkg.iconName || 'Cpu');
    setPopular(!!pkg.popular);
    setShortDesc(pkg.shortDesc);
    setFullDesc(pkg.fullDesc);
    setFeaturesText(pkg.includedFeatures ? pkg.includedFeatures.join('\n') : '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const featuresList = featuresText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const payload: Omit<ServicePackage, 'id'> = {
      title: title.trim(),
      category: category.trim(),
      startingPrice: Number(startingPrice) || 0,
      estimatedTime: estimatedTime.trim() || '1 - 3 Hari',
      warranty: warranty.trim() || 'Garansi Resmi LUTECH',
      iconName: iconName || 'Cpu',
      popular,
      shortDesc: shortDesc.trim() || title.trim(),
      fullDesc: fullDesc.trim() || shortDesc.trim() || title.trim(),
      includedFeatures: featuresList.length > 0 ? featuresList : ['Pemeriksaan menyeluruh', 'Garansi pengerjaan']
    };

    if (editingId) {
      StorageService.updateService(editingId, payload);
    } else {
      StorageService.addService(payload);
    }

    setServices(StorageService.getServices());
    setIsModalOpen(false);
    resetForm();
    onRefreshData();
  };

  const handleDelete = (id: string, name: string) => {
    if (window.confirm(`Hapus paket layanan "${name}" dari katalog LUTECH?`)) {
      StorageService.deleteService(id);
      setServices(StorageService.getServices());
      onRefreshData();
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Kembalikan seluruh daftar katalog servis ke paket standar LUTECH?')) {
      const defs = StorageService.resetServicesToDefault();
      setServices(defs);
      onRefreshData();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-neutral-900 border border-neutral-800 shadow-xl">
        <div>
          <h3 className="font-heading font-bold text-lg text-white flex items-center gap-2">
            <Wrench className="w-5 h-5 text-amber-500" />
            <span>Katalog Layanan & Paket Servis LUTECH</span>
          </h3>
          <p className="text-xs text-neutral-400">
            Kelola daftar paket pengerjaan, estimasi biaya awal, garansi, dan fitur layanan yang tampil di website & formulir pelanggan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleResetDefaults}
            className="px-3.5 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200 border border-neutral-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Kembalikan paket default"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Default</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-900/20 transition-all shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Layanan Baru</span>
          </button>
        </div>
      </div>

      {/* Services List Table & Grid with Mobile Scroll */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {services.map((pkg) => (
          <div
            key={pkg.id}
            className={`rounded-2xl p-5 border flex flex-col justify-between transition-all bg-neutral-900 ${
              pkg.popular ? 'border-amber-500/50 shadow-lg shadow-amber-500/5' : 'border-neutral-800'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-500">
                    <Cpu className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider">
                      {pkg.category}
                    </span>
                    <h4 className="font-heading font-bold text-white text-sm line-clamp-1">
                      {pkg.title}
                    </h4>
                  </div>
                </div>

                {pkg.popular && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 flex items-center gap-1 shrink-0">
                    <Sparkles className="w-2.5 h-2.5" />
                    Populer
                  </span>
                )}
              </div>

              <p className="text-xs text-neutral-400 line-clamp-2">
                {pkg.shortDesc}
              </p>

              <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5 text-xs">
                <div className="flex justify-between items-center text-neutral-400">
                  <span>Mulai Dari:</span>
                  <span className="font-mono font-bold text-amber-400 text-sm">
                    Rp {pkg.startingPrice.toLocaleString('id-ID')}
                  </span>
                </div>
                <div className="flex justify-between items-center text-neutral-400 text-[11px]">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-neutral-500" />
                    Estimasi:
                  </span>
                  <span className="text-neutral-200">{pkg.estimatedTime}</span>
                </div>
                <div className="flex justify-between items-center text-neutral-400 text-[11px]">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3 text-amber-500" />
                    Garansi:
                  </span>
                  <span className="text-neutral-200">{pkg.warranty}</span>
                </div>
              </div>

              {pkg.includedFeatures && pkg.includedFeatures.length > 0 && (
                <div className="space-y-1">
                  <span className="text-[11px] font-semibold text-neutral-400">Fitur & Cakupan:</span>
                  <ul className="space-y-1 text-[11px] text-neutral-300">
                    {pkg.includedFeatures.slice(0, 3).map((feat, i) => (
                      <li key={i} className="flex items-center gap-1.5 truncate">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                        <span className="truncate">{feat}</span>
                      </li>
                    ))}
                    {pkg.includedFeatures.length > 3 && (
                      <li className="text-[10px] text-neutral-500 italic pl-4.5">
                        +{pkg.includedFeatures.length - 3} poin lainnya
                      </li>
                    )}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-3 mt-4 border-t border-neutral-800">
              <span className="text-[10px] font-mono text-neutral-500">{pkg.id}</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleOpenEdit(pkg)}
                  className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Edit3 className="w-3 h-3 text-amber-400" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(pkg.id, pkg.title)}
                  className="p-1.5 rounded-lg bg-neutral-800 hover:bg-rose-500/20 text-neutral-400 hover:text-rose-400 transition-colors"
                  title="Hapus Layanan"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Add / Edit Service */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 touch-pan-y">
          <div className="w-full max-w-lg bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] flex flex-col">
            <div className="flex items-center justify-between border-b border-neutral-800 p-5 bg-neutral-950/60 shrink-0">
              <h4 className="font-heading font-bold text-white text-base flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-500" />
                <span>{editingId ? 'Edit Paket Layanan Servis' : 'Tambah Paket Layanan Baru'}</span>
              </h4>
              <button
                onClick={() => { setIsModalOpen(false); resetForm(); }}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs p-5 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Nama Paket Layanan</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Servis Motherboard & Mati Total"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Kategori</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                  >
                    <option value="Hardware Perbaikan">Hardware Perbaikan</option>
                    <option value="Thermal & Cleaning">Thermal & Cleaning</option>
                    <option value="Layar LCD / Display">Layar LCD / Display</option>
                    <option value="Software & OS">Software & OS</option>
                    <option value="Rakit PC & Upgrade">Rakit PC & Upgrade</option>
                    <option value="IT Solusi Perusahaan">IT Solusi Perusahaan</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Tarif Mulai Dari (Rp)</label>
                  <input
                    type="number"
                    required
                    min={0}
                    step={10000}
                    value={startingPrice}
                    onChange={(e) => setStartingPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white font-mono focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Estimasi Durasi</label>
                  <input
                    type="text"
                    placeholder="Contoh: 1 - 3 Hari / 2 - 4 Jam"
                    value={estimatedTime}
                    onChange={(e) => setEstimatedTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-neutral-300 font-medium">Masa Garansi</label>
                  <input
                    type="text"
                    placeholder="Contoh: Garansi 30 - 60 Hari"
                    value={warranty}
                    onChange={(e) => setWarranty(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Deskripsi Singkat (Ringkasan)</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Deskripsi 1-2 kalimat untuk kartu depan..."
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-neutral-300 font-medium">Poin Fitur / Tindakan (1 baris = 1 poin)</label>
                <textarea
                  rows={3}
                  placeholder="Diagnosa jalur short IC&#10;Pembersihan korosi ultrasonik&#10;Free Repaste thermal pasta premium"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-neutral-950 border border-neutral-800 text-white focus:outline-none focus:border-amber-500 text-xs font-mono"
                />
              </div>

              <label className="flex items-center gap-2 text-neutral-300 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={popular}
                  onChange={(e) => setPopular(e.target.checked)}
                  className="w-4 h-4 rounded border-neutral-700 text-amber-500 focus:ring-amber-500 bg-neutral-950"
                />
                <span className="text-xs">Tandai sebagai Layanan Paling Populer / Direkomendasikan</span>
              </label>

              <div className="pt-3 flex gap-2 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); resetForm(); }}
                  className="w-1/2 py-2.5 rounded-xl bg-neutral-800 text-neutral-300 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="w-1/2 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-amber-900/20"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{editingId ? 'Simpan Perubahan' : 'Buat Layanan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

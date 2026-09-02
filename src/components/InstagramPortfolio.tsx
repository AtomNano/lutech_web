import React, { useState } from 'react';
import { 
  Instagram, 
  Play, 
  Heart, 
  Eye, 
  Share2, 
  ExternalLink, 
  Wrench, 
  CheckCircle2, 
  Sparkles, 
  Filter,
  X,
  Volume2,
  VolumeX,
  Laptop,
  Monitor,
  Cpu,
  Plus,
  Video,
  Film,
  RotateCcw
} from 'lucide-react';
import { CompanyInfo, PortfolioItem } from '../types';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';
import { EmptyState } from './EmptyState';
import { PortfolioSkeleton } from './Skeletons';

interface InstagramPortfolioProps {
  companyInfo?: CompanyInfo;
  onOpenBooking?: () => void;
  isLoading?: boolean;
}

export const InstagramPortfolio: React.FC<InstagramPortfolioProps> = ({
  companyInfo = initialCompanyInfo,
  onOpenBooking = () => {},
  isLoading = false,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  const [items, setItems] = useState<PortfolioItem[]>(() => StorageService.getPortfolios());
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  if (isLoading) {
    return <PortfolioSkeleton />;
  }

  const categories = ['Semua', 'Laptop', 'PC Desktop', 'Rakit PC', 'Konsultasi IT', 'Restorasi'];

  const filteredItems = activeCategory === 'Semua' 
    ? items 
    : items.filter(item => item.category === activeCategory);

  const handleLike = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newLikes = StorageService.likePortfolio(id);
    setItems(items.map(item => item.id === id ? { ...item, likesCount: newLikes } : item));
    if (selectedItem && selectedItem.id === id) {
      setSelectedItem({ ...selectedItem, likesCount: newLikes });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header Banner with Instagram Branding */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-[#2B2B2B]">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A1A1A] border border-[#FFC107]/40 text-[#FFC107] text-xs font-bold">
            <Instagram className="w-3.5 h-3.5" />
            <span>Dokumentasi Resmi @lutech_padang</span>
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-white">
            Galeri Portofolio & <span className="text-[#FFC107]">Reels Servis</span>
          </h1>
          <p className="text-sm text-neutral-300 max-w-2xl">
            Transparansi pengerjaan adalah prinsip utama LUTECH Padang. Saksikan bagaimana kami mengatasi masalah motherboard mati total, rekonstruksi engsel, repaste suhu dingin, hingga perakitan PC gaming custom!
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={safeCompany.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center gap-2 transition-all border border-neutral-700"
          >
            <Instagram className="w-4 h-4" />
            <span>Follow {safeCompany.instagramHandle}</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          <button
            onClick={onOpenBooking}
            className="px-4 py-2.5 rounded-xl bg-[#FFC107] hover:bg-[#ffcd38] text-black font-black text-xs flex items-center gap-1.5 transition-all"
          >
            <Wrench className="w-3.5 h-3.5 text-black" />
            <span>Servis Seperti Ini</span>
          </button>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Filter className="w-4 h-4 text-neutral-400 shrink-0 mr-1" />
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat 
                ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20 font-bold' 
                : 'bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white hover:bg-neutral-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Instagram / Reels Cards or Empty State */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="group rounded-2xl bg-black border border-neutral-800 hover:border-amber-500/50 shadow-xl overflow-hidden cursor-pointer transition-all duration-300 flex flex-col hover:-tranneutral-y-1"
            >
              {/* Media Thumbnail Box */}
              <div className="relative aspect-[4/3] bg-black overflow-hidden">
                <img
                  src={item.thumbnailUrl || item.mediaUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                
                {/* Overlay Badges */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-neutral-900 text-neutral-200 border border-neutral-700 flex items-center gap-1">
                    <Instagram className="w-3 h-3 text-neutral-400" />
                    {item.category}
                  </span>
                  {item.duration && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-black/80 text-neutral-300 border border-neutral-800">
                      {item.duration}
                    </span>
                  )}
                </div>

                {/* Play Button Indicator */}
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-amber-500 group-hover:bg-amber-400 text-black flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
                    <Play className="w-5 h-5 fill-black ml-0.5" />
                  </div>
                </div>

                {/* Views and Likes Bottom Bar */}
                <div className="absolute bottom-2 right-2 flex items-center gap-2 px-2.5 py-1 rounded-md bg-black/90 backdrop-blur-md text-[11px] text-neutral-300 border border-neutral-800">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3 text-neutral-400" />
                    {item.viewsCount}
                  </span>
                  <span>•</span>
                  <button
                    onClick={(e) => handleLike(e, item.id)}
                    className="flex items-center gap-1 text-neutral-400 hover:text-amber-500 transition-colors"
                  >
                    <Heart className="w-3 h-3" />
                    <span>{item.likesCount}</span>
                  </button>
                </div>
              </div>

              {/* Content Details */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-neutral-400">
                    <span className="font-semibold text-amber-400">{item.deviceModel}</span>
                    <span>{item.customerInitials}</span>
                  </div>
                  <h3 className="font-heading font-bold text-sm text-white group-hover:text-amber-400 transition-colors line-clamp-2">
                    {item.title}
                  </h3>
                </div>

                {/* Problem vs Solution Summary Cards */}
                <div className="space-y-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800">
                    <span className="text-[10px] font-bold uppercase text-neutral-400 block mb-0.5">⚠️ Kendala Awal:</span>
                    <p className="text-neutral-300 line-clamp-2 leading-relaxed">{item.problem}</p>
                  </div>

                  <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800">
                    <span className="text-[10px] font-bold uppercase text-neutral-400 block mb-0.5">✅ Solusi LUTECH:</span>
                    <p className="text-neutral-300 line-clamp-2 leading-relaxed">{item.solution}</p>
                  </div>

                  {item.replacedComponents && item.replacedComponents.length > 0 && (
                    <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-800">
                      <span className="text-[10px] font-bold uppercase text-neutral-400 block mb-0.5">⚙️ Komponen Diganti:</span>
                      <p className="text-neutral-300 line-clamp-1 leading-relaxed">
                        {item.replacedComponents.join(', ')}
                      </p>
                    </div>
                  )}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {item.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="text-[10px] text-neutral-500 bg-neutral-900 px-2 py-0.5 rounded border border-neutral-800">
                      #{tag}
                    </span>
                  ))}
                </div>

              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={Film}
          badgeText="Galeri Dokumentasi"
          title={`Belum Ada Video untuk Kategori "${activeCategory}"`}
          description="Teknisi kami sedang merekam proses pengerjaan servis terbaru untuk kategori ini. Anda bisa melihat seluruh portofolio atau langsung konsultasikan perbaikan unit Anda."
          primaryAction={{
            label: 'Tampilkan Semua Portofolio',
            onClick: () => setActiveCategory('Semua'),
            icon: RotateCcw,
          }}
          secondaryAction={{
            label: 'Booking Servis Sekarang',
            onClick: onOpenBooking,
            icon: Wrench,
          }}
        />
      )}

      {/* Video / Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
          <div className="relative w-full max-w-4xl bg-black border border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-3 right-3 z-20 p-2 rounded-full bg-black/80 text-neutral-400 hover:text-white border border-neutral-700 transition-colors shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
              
              {/* Left Column: Video Player */}
              <div className="lg:col-span-7 bg-black flex items-center justify-center relative min-h-[320px] lg:min-h-[480px]">
                {selectedItem.mediaType === 'video' ? (
                  <video
                    src={selectedItem.mediaUrl}
                    poster={selectedItem.thumbnailUrl}
                    controls
                    autoPlay
                    loop
                    muted={isMuted}
                    className="w-full h-full object-contain max-h-[520px]"
                  />
                ) : (
                  <img
                    src={selectedItem.mediaUrl}
                    alt={selectedItem.title}
                    className="w-full h-full object-contain max-h-[520px]"
                  />
                )}

                {/* Mute Toggle */}
                {selectedItem.mediaType === 'video' && (
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className="absolute bottom-4 right-4 p-2 rounded-full bg-black/80 text-white border border-neutral-700 hover:bg-neutral-800"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>
                )}
              </div>

              {/* Right Column: Instagram Caption & Details */}
              <div className="lg:col-span-5 p-6 flex flex-col justify-between space-y-5 bg-neutral-900 overflow-y-auto max-h-[520px]">
                
                <div className="space-y-4">
                  {/* Author / Instagram Header */}
                  <div className="flex items-center gap-3 border-b border-neutral-800 pb-3">
                    <div className="w-10 h-10 rounded-full bg-neutral-800 p-0.5">
                      <div className="w-full h-full bg-black rounded-full flex items-center justify-center">
                        <Instagram className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-sm text-white flex items-center gap-1.5">
                        <span>lutech_padang</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      </h4>
                      <p className="text-[11px] text-neutral-400">Padang, Sumatera Barat</p>
                    </div>
                  </div>

                  {/* Title & Device */}
                  <div>
                    <span className="text-xs font-semibold text-amber-400 block">{selectedItem.deviceModel}</span>
                    <h3 className="font-heading font-bold text-base text-white mt-0.5">
                      {selectedItem.title}
                    </h3>
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Pelanggan: {selectedItem.customerInitials} • {selectedItem.date}
                    </p>
                  </div>

                  {/* Problem & Solution Detailed */}
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-neutral-800/50 border border-neutral-700/50 space-y-1">
                      <p className="font-bold text-amber-500 uppercase text-[10px]">⚠️ Kendala:</p>
                      <p className="text-neutral-200 leading-relaxed">{selectedItem.problem}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-neutral-800/50 border border-neutral-700/50 space-y-1">
                      <p className="font-bold text-emerald-400 uppercase text-[10px]">🛠️ Solusi Pengerjaan:</p>
                      <p className="text-neutral-200 leading-relaxed">{selectedItem.solution}</p>
                    </div>

                    {/* Before & After Stage Comparison */}
                    {(selectedItem.beforeImageUrl || selectedItem.afterImageUrl) && (
                      <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                        <p className="font-bold text-neutral-300 uppercase text-[10px] flex items-center gap-1.5">
                          <span>📸 Dokumentasi Unit:</span>
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedItem.beforeImageUrl && (
                            <div className="space-y-1">
                              <span className="text-[10px] text-amber-500 font-bold block">Kondisi Awal:</span>
                              <div className="aspect-video rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900">
                                <img src={selectedItem.beforeImageUrl} alt="Kondisi Awal" className="w-full h-full object-cover" />
                              </div>
                            </div>
                          )}
                          {selectedItem.afterImageUrl && (
                            <div className="space-y-1">
                              <span className="text-[10px] text-emerald-400 font-bold block">Hasil Selesai:</span>
                              <div className="aspect-video rounded-lg overflow-hidden border border-neutral-800 bg-neutral-900">
                                <img src={selectedItem.afterImageUrl} alt="Hasil Selesai" className="w-full h-full object-cover" />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedItem.replacedComponents && selectedItem.replacedComponents.length > 0 && (
                      <div className="p-3 rounded-xl bg-neutral-800/50 border border-neutral-700/50 space-y-1">
                        <p className="font-bold text-neutral-400 uppercase text-[10px]">⚙️ Komponen Diganti:</p>
                        <ul className="list-disc list-inside text-neutral-200 leading-relaxed space-y-0.5">
                          {selectedItem.replacedComponents.map((comp, idx) => (
                            <li key={idx}>{comp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {selectedItem.tags.map(t => (
                      <span key={t} className="text-xs text-neutral-500">#{t}</span>
                    ))}
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="space-y-3 pt-3 border-t border-neutral-800">
                  <div className="flex items-center justify-between text-xs text-neutral-300">
                    <button
                      onClick={(e) => handleLike(e, selectedItem.id)}
                      className="flex items-center gap-1.5 text-neutral-400 hover:text-amber-500 font-semibold transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span>{selectedItem.likesCount} Suka</span>
                    </button>
                    <span className="text-neutral-400">{selectedItem.viewsCount} Ditonton</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={selectedItem.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-black border border-neutral-700 hover:border-amber-500 text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Instagram className="w-3.5 h-3.5 text-white" />
                      <span>Buka Instagram</span>
                    </a>

                    <button
                      onClick={() => {
                        setSelectedItem(null);
                        onOpenBooking();
                      }}
                      className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md"
                    >
                      <Wrench className="w-3.5 h-3.5" />
                      <span>Booking Servis</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

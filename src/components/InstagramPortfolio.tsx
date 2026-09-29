import React, { useState, useEffect } from 'react';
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
  RotateCcw,
  Search,
  Camera,
  Layers
} from 'lucide-react';
import { CompanyInfo, PortfolioItem } from '../types';
import { StorageService } from '../services/storage';
import { initialCompanyInfo } from '../data/initialData';
import { EmptyState } from './EmptyState';
import { PortfolioSkeleton } from './Skeletons';
import { isVideoUrl } from '../utils/media';

interface InstagramPortfolioProps {
  companyInfo?: CompanyInfo;
  onOpenBooking?: () => void;
  isLoading?: boolean;
  portfolios?: PortfolioItem[];
  initialSelectedId?: string | null;
}

const DEFAULT_IMAGE_FALLBACK = 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?q=80&w=800&auto=format&fit=crop';

export const InstagramPortfolio: React.FC<InstagramPortfolioProps> = ({
  companyInfo = initialCompanyInfo,
  onOpenBooking = () => {},
  isLoading = false,
  portfolios,
  initialSelectedId = null,
}) => {
  const safeCompany = companyInfo || initialCompanyInfo;
  
  // Derive items directly from props or fallback to storage, with optimistic likes override
  const baseItems = portfolios !== undefined ? portfolios : StorageService.getPortfolios();
  const [likesOverride, setLikesOverride] = useState<Record<string, number>>({});

  const items = React.useMemo(() => {
    if (Object.keys(likesOverride).length === 0) return baseItems;
    return baseItems.map(item => {
      if (likesOverride[item.id] !== undefined) {
        return { ...item, likesCount: likesOverride[item.id] };
      }
      return item;
    });
  }, [baseItems, likesOverride]);
  
  const [activeCategory, setActiveCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  // Auto-select initial portfolio item if passed from Hero or external link
  useEffect(() => {
    if (initialSelectedId && items && items.length > 0) {
      const match = items.find(i => i.id === initialSelectedId);
      if (match) {
        setSelectedItem(match);
      }
    }
  }, [initialSelectedId, items]);

  if (isLoading) {
    return <PortfolioSkeleton />;
  }

  // Generate dynamic category tabs from existing items + standard categories
  const standardCategories = [
    'Service Motherboard',
    'Ganti Layar LCD / OLED',
    'Perbaikan VGA / GPU',
    'Cleaning & Thermal Pasta',
    'Rakit PC Gaming & Rig',
    'Instalasi & Recovery Data',
    'Laptop',
    'PC Desktop'
  ];

  const presentCategories = Array.from(new Set(items.map(item => item.category).filter(Boolean)));
  // Filter standard categories that either exist in items or represent standard offerings
  const categories = [
    'Semua',
    ...Array.from(new Set([...presentCategories, ...standardCategories]))
  ];

  // Filtering by Category & Search Keyword
  const filteredItems = items.filter(item => {
    // 1. Category Matching
    let matchesCategory = true;
    if (activeCategory !== 'Semua') {
      const itemCat = (item.category || '').toLowerCase();
      const targetCat = activeCategory.toLowerCase();
      matchesCategory = itemCat === targetCat || itemCat.includes(targetCat) || targetCat.includes(itemCat);
    }

    // 2. Search Keyword Matching
    let matchesSearch = true;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const title = (item.title || '').toLowerCase();
      const model = (item.deviceModel || '').toLowerCase();
      const prob = (item.problem || '').toLowerCase();
      const sol = (item.solution || '').toLowerCase();
      const tags = (item.tags || []).join(' ').toLowerCase();
      const tech = (item.technicianName || '').toLowerCase();
      const client = (item.customerInitials || '').toLowerCase();
      
      matchesSearch = title.includes(q) || 
                      model.includes(q) || 
                      prob.includes(q) || 
                      sol.includes(q) || 
                      tags.includes(q) || 
                      tech.includes(q) || 
                      client.includes(q);
    }

    return matchesCategory && matchesSearch;
  });

  const handleLike = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const newLikes = StorageService.likePortfolio(id);
    setLikesOverride(prev => ({ ...prev, [id]: newLikes }));
    if (selectedItem && selectedItem.id === id) {
      setSelectedItem(prev => prev ? { ...prev, likesCount: newLikes } : null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      
      {/* Header Banner with Instagram Branding */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-neutral-200 dark:border-neutral-800">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-neutral-900 border border-amber-300 dark:border-amber-500/40 text-amber-700 dark:text-amber-400 text-xs font-bold shadow-sm">
            <Instagram className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Dokumentasi Resmi {safeCompany.instagramHandle}</span>
          </div>
          <h1 className="font-heading font-black text-3xl sm:text-4xl text-neutral-950 dark:text-white">
            Galeri Portofolio & <span className="text-amber-600 dark:text-amber-400">Reels Servis</span>
          </h1>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 max-w-2xl leading-relaxed">
            Transparansi pengerjaan adalah prinsip utama LUTECH Padang. Saksikan dokumentasi kami mengatasi motherboard mati total, rekonstruksi engsel patah, repaste suhu dingin, hingga perakitan PC gaming custom!
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={safeCompany.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white font-bold text-xs flex items-center gap-2 transition-all border border-neutral-300 dark:border-neutral-700 shadow-sm"
          >
            <Instagram className="w-4 h-4 text-pink-600 dark:text-pink-400" />
            <span>Follow {safeCompany.instagramHandle}</span>
            <ExternalLink className="w-3 h-3 text-neutral-500 dark:text-neutral-400" />
          </a>

          <button
            onClick={onOpenBooking}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Wrench className="w-3.5 h-3.5 text-neutral-950" />
            <span>Servis Seperti Ini</span>
          </button>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari laptop, kasus mati total, kendala, dll..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-xs text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-500 focus:outline-none focus:border-amber-500 transition-colors shadow-sm"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-950 dark:hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Counter info */}
          <div className="flex items-center gap-2 text-xs text-neutral-600 dark:text-neutral-400">
            <Layers className="w-4 h-4 text-amber-600 dark:text-amber-500" />
            <span>Menampilkan <strong className="text-neutral-950 dark:text-white">{filteredItems.length}</strong> dari {items.length} Portofolio</span>
          </div>
        </div>

        {/* Category Pills Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <Filter className="w-4 h-4 text-neutral-500 dark:text-neutral-400 shrink-0 mr-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat 
                  ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold' 
                  : 'bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-800 text-neutral-700 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:border-amber-400'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Instagram / Reels Cards or Empty State */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isVideo = item.mediaType === 'video' || isVideoUrl(item.mediaUrl) || isVideoUrl(item.thumbnailUrl) || isVideoUrl(item.afterImageUrl);
            const videoSrc = isVideoUrl(item.mediaUrl) ? item.mediaUrl : (isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : (item.mediaType === 'video' ? item.mediaUrl : '')));
            const posterImg = !isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (!isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : undefined);
            const photoImg = item.thumbnailUrl || item.afterImageUrl || item.mediaUrl || item.beforeImageUrl || DEFAULT_IMAGE_FALLBACK;

            return (
              <div
                key={item.id}
                onClick={() => setSelectedItem(item)}
                className="group rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/50 shadow-sm overflow-hidden cursor-pointer transition-all duration-300 flex flex-col hover:-translate-y-1"
              >
                {/* Media Thumbnail Box */}
                <div className="relative aspect-[4/3] bg-neutral-100 dark:bg-neutral-950 overflow-hidden">
                  {isVideo && videoSrc ? (
                    <video
                      src={videoSrc}
                      poster={posterImg}
                      muted
                      playsInline
                      preload="metadata"
                      loop
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onMouseEnter={(e) => e.currentTarget.play().catch(() => {})}
                      onMouseLeave={(e) => { e.currentTarget.pause(); }}
                    />
                  ) : (
                    <img
                      src={photoImg}
                      alt={item.title}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_IMAGE_FALLBACK;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  )}
                  
                  {/* Overlay Badges */}
                  <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-neutral-900/90 text-neutral-100 border border-neutral-700 flex items-center gap-1 shadow-md">
                      <Instagram className="w-3 h-3 text-amber-400" />
                      {item.category || 'Servis'}
                    </span>
                    {isVideo && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-600/90 text-white border border-pink-500/50 shadow-sm flex items-center gap-1">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>Reels</span>
                      </span>
                    )}
                    {item.duration && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-black/80 text-neutral-300 border border-neutral-800">
                        {item.duration}
                      </span>
                    )}
                  </div>

                  {/* Play Button / Camera Indicator */}
                  <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-80 group-hover:opacity-100 transition-opacity pointer-events-none">
                    <div className="w-12 h-12 rounded-full bg-amber-500 group-hover:bg-amber-400 text-neutral-950 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-110 transition-transform">
                      {isVideo ? (
                        <Play className="w-5 h-5 fill-neutral-950 ml-0.5" />
                      ) : (
                        <Camera className="w-5 h-5 text-neutral-950" />
                      )}
                    </div>
                  </div>

                  {/* Views and Likes Bottom Bar */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-2 px-2.5 py-1 rounded-md bg-black/85 backdrop-blur-md text-[11px] text-neutral-200 border border-neutral-800 shadow-md z-10">
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-neutral-400" />
                      {item.viewsCount}
                    </span>
                    <span>•</span>
                    <button
                      onClick={(e) => handleLike(e, item.id)}
                      className="flex items-center gap-1 text-neutral-300 hover:text-amber-400 transition-colors"
                    >
                      <Heart className="w-3 h-3 text-red-400" />
                      <span>{item.likesCount}</span>
                    </button>
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span className="font-semibold text-amber-700 dark:text-amber-400">{item.deviceModel}</span>
                      <span>{item.customerInitials || 'Customer'}</span>
                    </div>
                    <h3 className="font-heading font-bold text-sm text-neutral-950 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {item.title}
                    </h3>
                  </div>

                  {/* Problem vs Solution Summary Cards */}
                  <div className="space-y-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-amber-50/70 dark:bg-neutral-950 border border-amber-200/70 dark:border-neutral-800">
                      <span className="text-[10px] font-bold uppercase text-amber-800 dark:text-amber-500 block mb-0.5">⚠️ Kendala Awal:</span>
                      <p className="text-neutral-800 dark:text-neutral-300 line-clamp-2 leading-relaxed">{item.problem}</p>
                    </div>

                    <div className="p-2.5 rounded-lg bg-emerald-50/70 dark:bg-neutral-950 border border-emerald-200/70 dark:border-neutral-800">
                      <span className="text-[10px] font-bold uppercase text-emerald-800 dark:text-emerald-400 block mb-0.5">✅ Solusi LUTECH:</span>
                      <p className="text-neutral-800 dark:text-neutral-300 line-clamp-2 leading-relaxed">{item.solution}</p>
                    </div>

                    {item.replacedComponents && item.replacedComponents.length > 0 && (
                      <div className="p-2.5 rounded-lg bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800">
                        <span className="text-[10px] font-bold uppercase text-neutral-600 dark:text-neutral-400 block mb-0.5">⚙️ Komponen Diganti:</span>
                        <p className="text-neutral-700 dark:text-neutral-300 line-clamp-1 leading-relaxed">
                          {item.replacedComponents.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Tags & Technician */}
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex flex-wrap gap-1">
                      {(item.tags || []).slice(0, 2).map(tag => (
                        <span key={tag} className="text-[10px] text-neutral-600 dark:text-neutral-500 bg-neutral-100 dark:bg-neutral-900 px-2 py-0.5 rounded border border-neutral-200 dark:border-neutral-800">
                          #{tag}
                        </span>
                      ))}
                    </div>
                    {item.technicianName && (
                      <span className="text-[10px] text-amber-700 dark:text-amber-400 font-medium">Teknisi: {item.technicianName}</span>
                    )}
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Film}
          badgeText="Galeri Dokumentasi"
          title={searchQuery ? `Tidak ada hasil untuk "${searchQuery}"` : `Belum Ada Portofolio untuk Kategori "${activeCategory}"`}
          description="Teknisi kami sedang merekam proses pengerjaan servis terbaru. Anda bisa mengatur ulang pencarian/kategori atau langsung konsultasikan perbaikan unit Anda."
          primaryAction={{
            label: 'Tampilkan Semua Portofolio',
            onClick: () => {
              setActiveCategory('Semua');
              setSearchQuery('');
            },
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
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 touch-pan-y">
          <div className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] flex flex-col">
            
            {/* Close Button */}
            <button
              onClick={() => setSelectedItem(null)}
              className="absolute top-3 right-3 z-20 p-2 rounded-full bg-white/90 dark:bg-black/80 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white border border-neutral-300 dark:border-neutral-700 transition-colors shadow-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-12 overflow-y-auto overscroll-contain flex-1 touch-pan-y">
              
              {/* Left Column: Video / Image Player */}
              <div className="lg:col-span-7 bg-black flex items-center justify-center relative min-h-[320px] lg:min-h-[480px]">
                {(() => {
                  const isVideo = selectedItem.mediaType === 'video' || isVideoUrl(selectedItem.mediaUrl) || isVideoUrl(selectedItem.thumbnailUrl) || isVideoUrl(selectedItem.afterImageUrl);
                  const videoSrc = isVideoUrl(selectedItem.mediaUrl) ? selectedItem.mediaUrl : (isVideoUrl(selectedItem.thumbnailUrl) ? selectedItem.thumbnailUrl : (isVideoUrl(selectedItem.afterImageUrl) ? selectedItem.afterImageUrl : (selectedItem.mediaType === 'video' ? selectedItem.mediaUrl : '')));
                  const posterImg = !isVideoUrl(selectedItem.thumbnailUrl) ? selectedItem.thumbnailUrl : (!isVideoUrl(selectedItem.afterImageUrl) ? selectedItem.afterImageUrl : undefined);

                  if (isVideo && videoSrc) {
                    return (
                      <>
                        <video
                          src={videoSrc}
                          poster={posterImg}
                          controls
                          autoPlay
                          loop
                          playsInline
                          muted={isMuted}
                          className="w-full h-full object-contain max-h-[520px]"
                        />
                        <button
                          onClick={() => setIsMuted(!isMuted)}
                          className="absolute bottom-4 right-4 p-2 rounded-full bg-black/80 text-white border border-neutral-700 hover:bg-neutral-800 z-10 shadow-lg"
                        >
                          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                        </button>
                      </>
                    );
                  }

                  const photoSrc = (!isVideoUrl(selectedItem.afterImageUrl) ? selectedItem.afterImageUrl : '') ||
                    (!isVideoUrl(selectedItem.mediaUrl) ? selectedItem.mediaUrl : '') ||
                    (!isVideoUrl(selectedItem.thumbnailUrl) ? selectedItem.thumbnailUrl : '') ||
                    DEFAULT_IMAGE_FALLBACK;

                  return (
                    <img
                      src={photoSrc}
                      alt={selectedItem.title}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = DEFAULT_IMAGE_FALLBACK;
                      }}
                      className="w-full h-full object-contain max-h-[520px]"
                    />
                  );
                })()}
              </div>

              {/* Right Column: Instagram Caption & Details */}
              <div className="lg:col-span-5 p-6 flex flex-col justify-between space-y-5 bg-neutral-50 dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 overflow-y-auto max-h-[520px]">
                
                <div className="space-y-4">
                  {/* Author / Instagram Header */}
                  <div className="flex items-center gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-3">
                    <div className="w-10 h-10 rounded-full bg-neutral-200 dark:bg-neutral-800 p-0.5">
                      <div className="w-full h-full bg-white dark:bg-black rounded-full flex items-center justify-center">
                        <Instagram className="w-5 h-5 text-neutral-900 dark:text-white" />
                      </div>
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-sm text-neutral-950 dark:text-white flex items-center gap-1.5">
                        <span>{safeCompany.instagramHandle || 'lutech_padang'}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                      </h4>
                      <p className="text-[11px] text-neutral-600 dark:text-neutral-400">Padang, Sumatera Barat</p>
                    </div>
                  </div>

                  {/* Title & Device */}
                  <div>
                    <span className="text-xs font-semibold text-amber-700 dark:text-amber-400 block">{selectedItem.deviceModel}</span>
                    <h3 className="font-heading font-bold text-base text-neutral-950 dark:text-white mt-0.5">
                      {selectedItem.title}
                    </h3>
                    <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1">
                      Pelanggan: {selectedItem.customerInitials || 'Customer'} • {selectedItem.date}
                    </p>
                  </div>

                  {/* Problem & Solution Detailed */}
                  <div className="space-y-2.5 text-xs">
                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700/50 space-y-1 shadow-sm">
                      <p className="font-bold text-amber-700 dark:text-amber-500 uppercase text-[10px]">⚠️ Kendala:</p>
                      <p className="text-neutral-800 dark:text-neutral-200 leading-relaxed">{selectedItem.problem}</p>
                    </div>

                    <div className="p-3 rounded-xl bg-white dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700/50 space-y-1 shadow-sm">
                      <p className="font-bold text-emerald-700 dark:text-emerald-400 uppercase text-[10px]">🛠️ Solusi Pengerjaan:</p>
                      <p className="text-neutral-800 dark:text-neutral-200 leading-relaxed">{selectedItem.solution}</p>
                    </div>

                    {/* Before & After Stage Comparison */}
                    {(selectedItem.beforeImageUrl || selectedItem.afterImageUrl) && (
                      <div className="p-3 rounded-xl bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-2 shadow-sm">
                        <p className="font-bold text-neutral-800 dark:text-neutral-300 uppercase text-[10px] flex items-center gap-1.5">
                          <span>📸 Dokumentasi Foto Unit:</span>
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          {selectedItem.beforeImageUrl && (
                            <div className="space-y-1">
                              <span className="text-[10px] text-amber-700 dark:text-amber-500 font-bold block">Kondisi Awal:</span>
                              <div className="aspect-video rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
                                <img 
                                  src={selectedItem.beforeImageUrl} 
                                  alt="Kondisi Awal" 
                                  onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_IMAGE_FALLBACK; }}
                                  className="w-full h-full object-cover" 
                                />
                              </div>
                            </div>
                          )}
                          {selectedItem.afterImageUrl && (
                            <div className="space-y-1">
                              <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-bold block">Hasil Selesai:</span>
                              <div className="aspect-video rounded-lg overflow-hidden border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-900">
                                <img 
                                  src={selectedItem.afterImageUrl} 
                                  alt="Hasil Selesai" 
                                  onError={(e) => { (e.target as HTMLImageElement).src = DEFAULT_IMAGE_FALLBACK; }}
                                  className="w-full h-full object-cover" 
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {selectedItem.replacedComponents && selectedItem.replacedComponents.length > 0 && (
                      <div className="p-3 rounded-xl bg-white dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700/50 space-y-1 shadow-sm">
                        <p className="font-bold text-neutral-600 dark:text-neutral-400 uppercase text-[10px]">⚙️ Komponen Diganti:</p>
                        <ul className="list-disc list-inside text-neutral-800 dark:text-neutral-200 leading-relaxed space-y-0.5">
                          {selectedItem.replacedComponents.map((comp, idx) => (
                            <li key={idx}>{comp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Tags */}
                  {selectedItem.tags && selectedItem.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItem.tags.map(t => (
                        <span key={t} className="text-xs text-neutral-600 dark:text-neutral-500">#{t}</span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bottom Actions */}
                <div className="space-y-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                  <div className="flex items-center justify-between text-xs text-neutral-600 dark:text-neutral-300">
                    <button
                      onClick={(e) => handleLike(e, selectedItem.id)}
                      className="flex items-center gap-1.5 text-neutral-600 dark:text-neutral-400 hover:text-amber-600 dark:hover:text-amber-500 font-semibold transition-colors"
                    >
                      <Heart className="w-4 h-4 text-red-500" />
                      <span>{selectedItem.likesCount} Suka</span>
                    </button>
                    <span className="text-neutral-500 dark:text-neutral-400">{selectedItem.viewsCount} Ditonton</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={selectedItem.instagramUrl || safeCompany.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-white hover:bg-neutral-100 dark:bg-black dark:hover:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 hover:border-amber-500 text-neutral-800 dark:text-neutral-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                    >
                      <Instagram className="w-3.5 h-3.5 text-pink-600 dark:text-pink-400" />
                      <span>Buka Instagram</span>
                    </a>

                    <button
                      onClick={() => {
                        setSelectedItem(null);
                        onOpenBooking();
                      }}
                      className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md shadow-amber-500/20"
                    >
                      <Wrench className="w-3.5 h-3.5 text-neutral-950" />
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

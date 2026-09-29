import React, { useState } from 'react';
import { 
  Instagram, 
  Video, 
  Eye, 
  Heart, 
  ExternalLink, 
  Play, 
  Sparkles, 
  CheckCircle2, 
  Laptop, 
  Cpu, 
  Server, 
  Filter,
  X,
  RotateCcw,
  Film,
  Wrench
} from 'lucide-react';
import { PortfolioItem } from '../types';
import { StorageService } from '../services/storage';
import { EmptyState } from './EmptyState';
import { isVideoUrl } from '../utils/media';

interface PortfolioSectionProps {
  portfolios: PortfolioItem[];
  onOpenBookingWithDetails?: (details: string) => void;
  onRefresh?: () => void;
}

export const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  portfolios,
  onOpenBookingWithDetails,
  onRefresh,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [activeVideoItem, setActiveVideoItem] = useState<PortfolioItem | null>(null);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const categories = ['Semua', 'Laptop', 'PC Desktop', 'Rakit PC', 'Konsultasi IT'];

  const filteredItems = portfolios.filter(item => {
    if (selectedCategory === 'Semua') return true;
    return item.category === selectedCategory;
  });

  const handleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!likedIds[id]) {
      StorageService.likePortfolio(id);
      setLikedIds(prev => ({ ...prev, [id]: true }));
      if (onRefresh) onRefresh();
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-neutral-200 dark:border-neutral-800 pb-8">
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 dark:bg-neutral-900/80 border border-amber-300 dark:border-neutral-800 text-amber-800 dark:text-neutral-300 text-xs font-semibold shadow-sm">
            <Instagram className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Dokumentasi Instagram Reels @lutech_padang</span>
          </div>
          <h2 className="font-heading font-extrabold text-3xl sm:text-4xl text-neutral-950 dark:text-white">
            Galeri Portofolio & Video Pengerjaan
          </h2>
          <p className="text-sm text-neutral-600 dark:text-neutral-300 leading-relaxed">
            Setiap servis laptop, rakit PC gaming, dan instalasi IT di LUTECH Padang kami rekam secara jujur & transparan. Lihat bagaimana unit yang divonis mati total berhasil kami hidupkan kembali!
          </p>
        </div>

        {/* Instagram Profile CTA Card */}
        <a
          href="https://instagram.com/lutech_padang"
          target="_blank"
          rel="noopener noreferrer"
          className="p-4 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/60 shadow-sm dark:shadow-lg flex items-center gap-4 transition-all group shrink-0"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-amber-500 via-amber-400 to-amber-600 p-0.5 shadow-md">
            <div className="w-full h-full bg-white dark:bg-neutral-950 rounded-[10px] flex items-center justify-center">
              <Instagram className="w-6 h-6 text-amber-600 dark:text-amber-500 group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1 text-neutral-900 dark:text-white font-bold text-sm group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
              <span>Follow @lutech_padang</span>
              <ExternalLink className="w-3.5 h-3.5 text-amber-600 dark:text-amber-500" />
            </div>
            <p className="text-xs text-neutral-500 dark:text-neutral-400">Ratusan video reels servis aktif</p>
          </div>
        </a>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        <Filter className="w-4 h-4 text-neutral-400 shrink-0 ml-1" />
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === cat
                ? 'bg-amber-500 text-neutral-950 shadow-md shadow-amber-500/20 font-bold'
                : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 hover:border-amber-400 hover:text-neutral-950 dark:hover:text-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Video & Portfolio Grid or Empty State */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => {
            const isLiked = likedIds[item.id];
            return (
              <div
                key={item.id}
                onClick={() => setActiveVideoItem(item)}
                className="group rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 hover:border-amber-500/50 shadow-sm dark:shadow-xl overflow-hidden cursor-pointer transition-all duration-300 flex flex-col justify-between hover:-translate-y-1"
              >
                {/* Media Thumbnail Container */}
                <div className="relative aspect-video bg-black overflow-hidden">
                  {(() => {
                    const isVideo = item.mediaType === 'video' || isVideoUrl(item.mediaUrl) || isVideoUrl(item.thumbnailUrl) || isVideoUrl(item.afterImageUrl);
                    const videoSrc = isVideoUrl(item.mediaUrl) ? item.mediaUrl : (isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : (item.mediaType === 'video' ? item.mediaUrl : '')));
                    const posterImg = !isVideoUrl(item.thumbnailUrl) ? item.thumbnailUrl : (!isVideoUrl(item.afterImageUrl) ? item.afterImageUrl : undefined);

                    if (isVideo && videoSrc) {
                      return (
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
                      );
                    }

                    return (
                      <img
                        src={item.thumbnailUrl || item.afterImageUrl || item.mediaUrl || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop'}
                        alt={item.title}
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop';
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    );
                  })()}

                  {/* Badge Category */}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-md text-[10px] font-bold bg-neutral-900/90 text-amber-400 border border-neutral-700 shadow-sm">
                      {item.category}
                    </span>
                    {item.featured && (
                      <span className="px-2 py-1 rounded-md text-[10px] font-bold bg-amber-500 text-neutral-950 flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3" />
                        Featured
                      </span>
                    )}
                  </div>

                  {/* Video Play Trigger Center */}
                  {item.mediaType === 'video' ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/25 group-hover:bg-black/40 transition-colors">
                      <div className="w-12 h-12 rounded-full bg-amber-500 text-neutral-950 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                        <Play className="w-5 h-5 fill-neutral-950 ml-0.5" />
                      </div>
                    </div>
                  ) : (
                    <div className="absolute top-3 right-3 px-2 py-1 rounded bg-black/80 backdrop-blur-md text-neutral-200 text-[10px] font-medium border border-neutral-700">
                      Foto Kasus
                    </div>
                  )}

                  {/* Bottom stats overlay on image */}
                  <div className="absolute bottom-2 right-2 flex items-center gap-2 text-[11px] bg-black/85 backdrop-blur-md px-2.5 py-1 rounded-md text-neutral-200 border border-neutral-800">
                    {item.duration && (
                      <span className="font-mono text-amber-400">{item.duration}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <Eye className="w-3 h-3 text-neutral-400" />
                      {item.viewsCount.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Content Body */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-neutral-500 dark:text-neutral-400">
                      <span className="text-amber-700 dark:text-amber-400 font-semibold">{item.deviceModel}</span>
                      <span>{item.date}</span>
                    </div>

                    <h3 className="font-heading font-bold text-base text-neutral-950 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-2">
                      {item.title}
                    </h3>

                    {/* Problem & Solution Accordion-like brief */}
                    <div className="space-y-1.5 text-xs text-neutral-700 dark:text-neutral-300 pt-1">
                      <p className="line-clamp-2">
                        <strong className="text-neutral-900 dark:text-neutral-400 font-semibold">Kendala:</strong> {item.problem}
                      </p>
                      <p className="line-clamp-2">
                        <strong className="text-amber-700 dark:text-amber-400 font-semibold">Solusi:</strong> {item.solution}
                      </p>
                    </div>
                  </div>

                  {/* Tags & Action Bar */}
                  <div className="pt-4 border-t border-neutral-200 dark:border-neutral-800/80 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1">
                      {item.tags.slice(0, 2).map((tag, idx) => (
                        <span key={idx} className="text-[10px] text-neutral-600 dark:text-neutral-400 bg-neutral-100 dark:bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-200 dark:border-neutral-800">
                          #{tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={(e) => handleLike(item.id, e)}
                        className={`flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg border transition-colors ${
                          isLiked 
                            ? 'bg-amber-50 dark:bg-neutral-800 border-amber-300 dark:border-neutral-700 text-amber-800 dark:text-neutral-300' 
                            : 'bg-neutral-50 dark:bg-neutral-950 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white'
                        }`}
                      >
                        <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                        <span>{(item.likesCount + (isLiked ? 1 : 0)).toLocaleString('id-ID')}</span>
                      </button>
                    </div>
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
          title={`Belum Ada Portofolio di Kategori "${selectedCategory}"`}
          description="Dokumentasi kasus servis untuk kategori ini sedang disiapkan oleh tim teknisi. Silakan telusuri kategori lainnya atau hubungi kami untuk konsultasi unit Anda."
          primaryAction={{
            label: 'Lihat Semua Portofolio',
            onClick: () => setSelectedCategory('Semua'),
            icon: RotateCcw,
          }}
          secondaryAction={
            onOpenBookingWithDetails ? {
              label: 'Konsultasi Kasus Serupa',
              onClick: () => onOpenBookingWithDetails(`Konsultasi servis kategori: ${selectedCategory}`),
              icon: Wrench,
            } : undefined
          }
        />
      )}

      {/* Video / Detail Modal */}
      {activeVideoItem && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-neutral-950/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
          <div className="relative w-full max-w-3xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-2xl shadow-2xl overflow-hidden my-6">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-neutral-900 text-amber-700 dark:text-amber-500 border border-amber-300 dark:border-neutral-800 shadow-sm">
                  Instagram Reel @lutech_padang
                </span>
                <span className="text-xs text-neutral-500 dark:text-neutral-400">• {activeVideoItem.deviceModel}</span>
              </div>
              <button
                onClick={() => setActiveVideoItem(null)}
                className="p-1.5 rounded-lg text-neutral-500 dark:text-neutral-400 hover:text-neutral-950 dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player or Photo Preview */}
            <div className="relative aspect-video bg-black flex items-center justify-center">
              {(() => {
                const isVideo = activeVideoItem.mediaType === 'video' || isVideoUrl(activeVideoItem.mediaUrl) || isVideoUrl(activeVideoItem.thumbnailUrl) || isVideoUrl(activeVideoItem.afterImageUrl);
                const videoSrc = isVideoUrl(activeVideoItem.mediaUrl) ? activeVideoItem.mediaUrl : (isVideoUrl(activeVideoItem.thumbnailUrl) ? activeVideoItem.thumbnailUrl : (isVideoUrl(activeVideoItem.afterImageUrl) ? activeVideoItem.afterImageUrl : (activeVideoItem.mediaType === 'video' ? activeVideoItem.mediaUrl : '')));
                const posterImg = !isVideoUrl(activeVideoItem.thumbnailUrl) ? activeVideoItem.thumbnailUrl : (!isVideoUrl(activeVideoItem.afterImageUrl) ? activeVideoItem.afterImageUrl : undefined);

                if (isVideo && videoSrc) {
                  return (
                    <video
                      src={videoSrc}
                      controls
                      autoPlay
                      playsInline
                      poster={posterImg}
                      className="w-full h-full object-contain"
                    />
                  );
                }

                return (
                  <img
                    src={activeVideoItem.mediaUrl || activeVideoItem.thumbnailUrl || 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop'}
                    alt={activeVideoItem.title}
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?q=80&w=800&auto=format&fit=crop';
                    }}
                    className="w-full h-full object-contain"
                  />
                );
              })()}
            </div>

            {/* Modal Description */}
            <div className="p-6 space-y-4 max-h-[40vh] overflow-y-auto">
              <h3 className="font-heading font-extrabold text-xl text-neutral-950 dark:text-white">
                {activeVideoItem.title}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-amber-50/60 dark:bg-neutral-950 border border-amber-200/60 dark:border-neutral-800 space-y-1 shadow-sm">
                  <span className="font-bold text-amber-800 dark:text-neutral-400 uppercase text-[10px]">Kronologi Kendala</span>
                  <p className="text-neutral-800 dark:text-neutral-300 leading-relaxed">{activeVideoItem.problem}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-emerald-50/60 dark:bg-neutral-950 border border-emerald-200/60 dark:border-neutral-800 space-y-1 shadow-sm">
                  <span className="font-bold text-emerald-800 dark:text-amber-500 uppercase text-[10px]">Solusi & Tindakan LUTECH</span>
                  <p className="text-neutral-800 dark:text-neutral-300 leading-relaxed">{activeVideoItem.solution}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
                <a
                  href={activeVideoItem.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-white hover:bg-neutral-100 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-900 dark:text-white border border-neutral-300 dark:border-neutral-700 font-bold text-xs flex items-center gap-2 shadow-sm"
                >
                  <Instagram className="w-4 h-4 text-pink-600 dark:text-pink-400" />
                  <span>Buka di Aplikasi Instagram</span>
                </a>

                {onOpenBookingWithDetails && (
                  <button
                    onClick={() => {
                      const desc = `Saya tertarik dengan servis seperti di portofolio "${activeVideoItem.title}" (${activeVideoItem.deviceModel}). Kendala laptop/PC saya serupa.`;
                      setActiveVideoItem(null);
                      onOpenBookingWithDetails(desc);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-md shadow-amber-500/20"
                  >
                    <Laptop className="w-4 h-4 text-neutral-950" />
                    <span>Booking Servis Kasus Serupa</span>
                  </button>
                )}
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
};

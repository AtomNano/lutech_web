import React from 'react';

export const ServicesSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16 animate-pulse">
      {/* Header Skeleton */}
      <div className="text-center space-y-4 max-w-3xl mx-auto flex flex-col items-center">
        <div className="h-6 w-48 bg-neutral-800 rounded-full" />
        <div className="h-10 sm:h-12 w-3/4 max-w-xl bg-neutral-800 rounded-2xl" />
        <div className="h-4 w-full max-w-md bg-neutral-800/80 rounded" />
      </div>

      {/* 4 Pillars Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="p-4 rounded-2xl bg-neutral-900/60 border border-neutral-800/70 space-y-3">
            <div className="w-10 h-10 rounded-xl bg-neutral-800" />
            <div className="h-4 w-28 bg-neutral-800 rounded" />
            <div className="h-3 w-full bg-neutral-800/60 rounded" />
            <div className="h-3 w-2/3 bg-neutral-800/60 rounded" />
          </div>
        ))}
      </div>

      {/* Services Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-2xl bg-neutral-900/80 border border-neutral-800/80 p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-neutral-800" />
                <div className="h-5 w-20 bg-neutral-800/90 rounded-full" />
              </div>
              <div className="space-y-2">
                <div className="h-6 w-3/4 bg-neutral-800 rounded" />
                <div className="h-4 w-full bg-neutral-800/60 rounded" />
                <div className="h-4 w-5/6 bg-neutral-800/60 rounded" />
              </div>
              
              <div className="space-y-2 pt-2">
                <div className="h-3.5 w-4/5 bg-neutral-800/70 rounded" />
                <div className="h-3.5 w-3/4 bg-neutral-800/70 rounded" />
                <div className="h-3.5 w-2/3 bg-neutral-800/70 rounded" />
              </div>
            </div>

            <div className="pt-5 border-t border-neutral-800/80 flex items-center justify-between">
              <div className="space-y-1">
                <div className="h-3 w-14 bg-neutral-800/60 rounded" />
                <div className="h-5 w-28 bg-amber-500/20 rounded" />
              </div>
              <div className="h-9 w-24 bg-neutral-800 rounded-xl" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PortfolioSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8 animate-pulse">
      {/* Header Banner Skeleton */}
      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-6 pb-6 border-b border-neutral-800">
        <div className="space-y-3 max-w-2xl">
          <div className="h-6 w-44 bg-neutral-800 rounded-full" />
          <div className="h-9 sm:h-11 w-4/5 bg-neutral-800 rounded-2xl" />
          <div className="h-4 w-full bg-neutral-800/70 rounded" />
          <div className="h-4 w-3/4 bg-neutral-800/70 rounded" />
        </div>

        <div className="flex items-center gap-3">
          <div className="h-10 w-36 bg-neutral-800 rounded-xl" />
          <div className="h-10 w-36 bg-neutral-800 rounded-xl" />
        </div>
      </div>

      {/* Category Filter Pills Skeleton */}
      <div className="flex items-center gap-2 overflow-hidden py-1">
        <div className="h-9 w-20 bg-neutral-800 rounded-xl" />
        <div className="h-9 w-24 bg-neutral-800/80 rounded-xl" />
        <div className="h-9 w-28 bg-neutral-800/80 rounded-xl" />
        <div className="h-9 w-24 bg-neutral-800/80 rounded-xl" />
        <div className="h-9 w-32 bg-neutral-800/80 rounded-xl" />
      </div>

      {/* Media Grid Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="rounded-2xl bg-neutral-900 border border-neutral-800/80 overflow-hidden space-y-3">
            {/* Thumbnail aspect ratio */}
            <div className="relative aspect-[4/3] bg-neutral-800/80 flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-neutral-700/50" />
            </div>
            
            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 bg-neutral-800 rounded" />
                <div className="h-3.5 w-16 bg-neutral-800 rounded" />
              </div>
              <div className="h-5 w-4/5 bg-neutral-800 rounded" />
              <div className="h-3.5 w-full bg-neutral-800/60 rounded" />
              <div className="h-3.5 w-2/3 bg-neutral-800/60 rounded" />
              <div className="pt-2 border-t border-neutral-800/60 flex items-center justify-between">
                <div className="h-4 w-20 bg-neutral-800/80 rounded" />
                <div className="h-4 w-12 bg-neutral-800/80 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const HomeSectionSkeleton: React.FC = () => {
  return (
    <div className="w-full max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 space-y-6 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-6 w-60 bg-neutral-800 rounded" />
          <div className="h-3.5 w-80 bg-neutral-800/60 rounded" />
        </div>
        <div className="h-5 w-28 bg-neutral-800 rounded" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl bg-neutral-900 border border-neutral-800/80 p-5 space-y-4">
            <div className="h-36 bg-neutral-800 rounded-xl" />
            <div className="space-y-2">
              <div className="h-4 w-24 bg-neutral-800 rounded" />
              <div className="h-5 w-3/4 bg-neutral-800 rounded" />
              <div className="h-3.5 w-full bg-neutral-800/60 rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

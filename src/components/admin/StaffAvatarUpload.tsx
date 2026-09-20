import React, { useState, useRef } from 'react';
import { Camera, Upload, Trash2, Link as LinkIcon, Check, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react';

interface StaffAvatarUploadProps {
  value: string;
  onChange: (dataUrlOrLink: string) => void;
  staffName?: string;
}

export const StaffAvatarUpload: React.FC<StaffAvatarUploadProps> = ({
  value,
  onChange,
  staffName = 'Staf'
}) => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressedSizeKb, setCompressedSizeKb] = useState<number | null>(null);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fallbackAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(staffName || 'Teknisi')}&background=FFC107&color=000&bold=true`;

  const compressAvatar = (file: File): Promise<{ dataUrl: string; sizeKb: number }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 400; // Optimal for high-res crisp avatar
          let width = img.width;
          let height = img.height;

          // Square crop calculation (center crop)
          const minSide = Math.min(width, height);
          const startX = (width - minSide) / 2;
          const startY = (height - minSide) / 2;

          canvas.width = maxDim;
          canvas.height = maxDim;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve({ dataUrl: img.src, sizeKb: Math.round(file.size / 1024) });
            return;
          }

          // Smooth rendering
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';

          // Center-crop and scale into canvas
          ctx.drawImage(img, startX, startY, minSide, minSide, 0, 0, maxDim, maxDim);

          // Compress to JPEG 0.82
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
          const sizeKb = Math.round((compressedDataUrl.length * 3) / 4 / 1024);
          resolve({ dataUrl: compressedDataUrl, sizeKb });
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const { dataUrl, sizeKb } = await compressAvatar(file);
      onChange(dataUrl);
      setCompressedSizeKb(sizeKb);
    } catch (err) {
      console.error('Failed to compress avatar:', err);
      // Fallback to direct file read
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onChange(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemove = () => {
    onChange('');
    setCompressedSizeKb(null);
  };

  const handleApplyUrl = () => {
    if (urlDraft.trim()) {
      onChange(urlDraft.trim());
      setUrlDraft('');
      setShowUrlInput(false);
    }
  };

  const displayAvatar = value || fallbackAvatar;

  return (
    <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-neutral-800 dark:text-neutral-200 flex items-center gap-1.5">
          <Camera className="w-3.5 h-3.5 text-amber-500" />
          <span>Foto Profil / Avatar Teknisi</span>
        </label>

        {compressedSizeKb && (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
            <Sparkles className="w-3 h-3" />
            <span>Terkompresi: {compressedSizeKb} KB</span>
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Avatar Preview */}
        <div className="relative group shrink-0">
          <img
            src={displayAvatar}
            alt={staffName}
            onError={(e) => {
              (e.target as HTMLImageElement).src = fallbackAvatar;
            }}
            className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-500/40 shadow-md bg-neutral-200 dark:bg-neutral-800"
          />

          {isCompressing && (
            <div className="absolute inset-0 rounded-2xl bg-black/60 flex items-center justify-center text-white">
              <Loader2 className="w-5 h-5 animate-spin text-amber-400" />
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              id="staff-avatar-file-input"
            />

            <button
              type="button"
              disabled={isCompressing}
              onClick={() => fileInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95 disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{value ? 'Ganti Foto' : 'Unggah Foto'}</span>
            </button>

            {value && (
              <button
                type="button"
                onClick={handleRemove}
                className="px-3 py-2 rounded-xl bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300 font-semibold text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                title="Hapus foto saat ini"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-500" />
                <span>Hapus</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowUrlInput(!showUrlInput)}
              className="px-2.5 py-2 rounded-xl text-neutral-500 hover:text-neutral-900 dark:hover:text-white font-medium text-xs flex items-center gap-1 transition-colors cursor-pointer"
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>{showUrlInput ? 'Tutup Link' : 'Tempel URL'}</span>
            </button>
          </div>

          <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
            Foto otomatis dipotong persegi dan dikompresi ringan (~30KB) agar website tetap cepat.
          </p>
        </div>
      </div>

      {/* Optional URL Paste Input */}
      {showUrlInput && (
        <div className="flex items-center gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          <input
            type="url"
            placeholder="Tempel URL foto (https://...)"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 text-xs text-neutral-900 dark:text-white focus:outline-none focus:border-amber-500 font-mono"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="px-3 py-1.5 rounded-xl bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 font-bold text-xs"
          >
            Terapkan
          </button>
        </div>
      )}
    </div>
  );
};

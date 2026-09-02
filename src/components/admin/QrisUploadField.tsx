import React, { useState, useRef } from 'react';
import { 
  QrCode, 
  UploadCloud, 
  Link as LinkIcon, 
  X, 
  Check, 
  Loader2, 
  Sparkles, 
  Eye, 
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { FirebaseService } from '../../services/firebaseService';
import { StorageService } from '../../services/storage';

interface QrisUploadFieldProps {
  value?: string;
  onChange: (url: string) => void;
  onSaveDirect?: (url: string) => Promise<void>;
  currentNmid?: string;
  className?: string;
}

export const QrisUploadField: React.FC<QrisUploadFieldProps> = ({
  value = '',
  onChange,
  onSaveDirect,
  currentNmid,
  className = ''
}) => {
  const [isCompressing, setIsCompressing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState(value);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Synchronize internal URL input with parent value if changed externally
  React.useEffect(() => {
    setUrlInput(value || '');
  }, [value]);

  // Compress image before saving to stay well within Firestore 1MB limits (optimizes to ~40-70KB)
  const compressImage = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 800; // Optimal resolution for crisp QR code scanning
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxDim) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            }
          } else {
            if (height > maxDim) {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(img.src);
            return;
          }

          // Draw white background in case of transparent PNG for clear QR scanning
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          // Compress to JPEG with 0.85 quality
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
          resolve(compressedDataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMessage(null);
    setIsCompressing(true);

    try {
      const compressedDataUrl = await compressImage(file);
      onChange(compressedDataUrl);
      setUrlInput(compressedDataUrl);

      // Auto persist immediately to Firestore and LocalStorage
      await saveQrisToFirestore(compressedDataUrl);
    } catch (err: any) {
      console.error('Error processing QRIS file:', err);
      setErrorMessage('Gagal memproses gambar. Pastikan format gambar valid (JPG/PNG).');
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleApplyUrl = async () => {
    if (!urlInput.trim()) return;
    setErrorMessage(null);
    onChange(urlInput.trim());
    await saveQrisToFirestore(urlInput.trim());
  };

  const handleRemoveQris = async () => {
    setErrorMessage(null);
    onChange('');
    setUrlInput('');
    await saveQrisToFirestore('');
  };

  const saveQrisToFirestore = async (qrisUrl: string) => {
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      if (onSaveDirect) {
        await onSaveDirect(qrisUrl);
      } else {
        // Direct Firestore update
        await FirebaseService.updateCompanyInfo({ qrisImageUrl: qrisUrl });
        const existing = StorageService.getCompanyInfo();
        StorageService.saveCompanyInfo({ ...existing, qrisImageUrl: qrisUrl });
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err: any) {
      console.error('Error saving QRIS to Firestore:', err);
      setErrorMessage('Gagal menyimpan ke database Firestore: ' + (err?.message || 'Koneksi error'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div id="qris-upload-field-container" className={`p-5 rounded-2xl bg-neutral-950 border border-neutral-800 space-y-4 ${className}`}>
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-neutral-800 pb-3">
        <div className="space-y-0.5">
          <h4 className="font-bold text-white text-xs sm:text-sm flex items-center gap-2">
            <QrCode className="w-4 h-4 text-amber-500" />
            <span>Unggah Barcode QRIS Resmi Toko</span>
          </h4>
          <p className="text-[11px] text-neutral-400">
            Gambar ini otomatis tersimpan di Cloud Firestore & langsung tampil di modal pembayaran checkout customer.
          </p>
        </div>

        {value && (
          <div className="flex items-center gap-1.5 self-start sm:self-auto">
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
              <span>QRIS Terhubung</span>
            </span>
          </div>
        )}
      </div>

      {/* Error & Success Feedback Alerts */}
      {errorMessage && (
        <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMessage}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>Gambar QRIS berhasil disimpan ke Firestore & siap discan pelanggan!</span>
        </div>
      )}

      {/* Main Grid: Live Preview Card + Upload Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        
        {/* Left: Preview Card */}
        <div className="md:col-span-4 flex flex-col items-center justify-center p-4 rounded-xl bg-neutral-900 border border-neutral-800 text-center relative group">
          <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-xl bg-white p-2.5 flex items-center justify-center shadow-lg border border-neutral-300 overflow-hidden relative">
            {value ? (
              <img
                src={value}
                alt="Barcode QRIS Toko LUTECH"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="flex flex-col items-center justify-center text-neutral-400 p-2 text-center">
                <QrCode className="w-10 h-10 text-neutral-400 mb-1 opacity-60" />
                <span className="text-[10px] text-neutral-500 font-medium">Belum ada gambar QRIS</span>
                <span className="text-[9px] text-neutral-400 mt-0.5">Unggah foto QR toko</span>
              </div>
            )}

            {isCompressing && (
              <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-xs flex flex-col items-center justify-center text-amber-400 p-2 text-center">
                <Loader2 className="w-6 h-6 animate-spin mb-1" />
                <span className="text-[10px] font-bold">Mengompres Foto...</span>
              </div>
            )}
          </div>

          <div className="mt-2.5 space-y-0.5 text-center">
            <span className="text-[11px] font-bold text-neutral-300 block">
              {value ? 'Pratinjau QRIS Aktif' : 'Standar QR Generator'}
            </span>
            <span className="text-[10px] text-neutral-500 block">
              {value ? 'Pelanggan akan scan foto ini' : 'Otomatis dibuat dari nominal'}
            </span>
          </div>

          {value && (
            <button
              type="button"
              onClick={handleRemoveQris}
              disabled={isSaving}
              className="mt-3 px-2.5 py-1 rounded-lg text-[10px] font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 flex items-center gap-1 transition-colors"
            >
              <X className="w-3 h-3" />
              <span>Hapus Gambar QRIS</span>
            </button>
          )}
        </div>

        {/* Right: Upload Options & Buttons */}
        <div className="md:col-span-8 flex flex-col justify-between space-y-4">
          
          {/* Option Toggle */}
          <div className="flex items-center gap-2 p-1 rounded-xl bg-neutral-900 border border-neutral-800 self-start text-xs font-semibold">
            <button
              type="button"
              onClick={() => setIsUrlMode(false)}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                !isUrlMode 
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs' 
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Unggah File / Foto</span>
            </button>
            <button
              type="button"
              onClick={() => setIsUrlMode(true)}
              className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 ${
                isUrlMode 
                  ? 'bg-amber-500 text-neutral-950 font-bold shadow-xs' 
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" />
              <span>Input Link / URL</span>
            </button>
          </div>

          {/* Mode 1: File Upload */}
          {!isUrlMode ? (
            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/jpg"
                className="hidden"
                onChange={handleFileChange}
              />
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="p-6 rounded-xl bg-neutral-900/80 hover:bg-neutral-900 border-2 border-dashed border-neutral-700 hover:border-amber-500/60 cursor-pointer transition-all flex flex-col items-center justify-center text-center space-y-2 group"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 group-hover:bg-amber-500/20 text-amber-500 flex items-center justify-center transition-colors">
                  <UploadCloud className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white group-hover:text-amber-400 transition-colors">
                    Klik untuk memilih foto barcode QRIS dari HP / Laptop
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Mendukung format PNG, JPG, JPEG, atau WebP (Otomatis dioptimalkan)
                  </p>
                </div>
              </div>
            </div>
          ) : (
            /* Mode 2: Direct URL Input */
            <div className="space-y-3">
              <label className="block text-neutral-300 text-xs font-medium">
                URL Gambar Barcode QRIS:
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://i.ibb.co/.../qris-lutech.jpg"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleApplyUrl}
                  disabled={isSaving || !urlInput.trim()}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-1.5 transition-colors disabled:opacity-50 shrink-0"
                >
                  {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                  <span>Pasang & Simpan</span>
                </button>
              </div>
              <p className="text-[11px] text-neutral-500">
                Gunakan link langsung gambar dari ImgBB, Cloudinary, atau hosting gambar Anda.
              </p>
            </div>
          )}

          {/* Quick Info & Save Indicator */}
          <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 text-neutral-400 text-[11px]">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Tersinkronisasi otomatis dengan database cloud Firestore</span>
            </div>

            {isSaving && (
              <span className="text-[11px] text-amber-400 font-semibold flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Menyimpan ke Cloud...</span>
              </span>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};

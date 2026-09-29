/**
 * Media detection, embed helpers, and reliable chunked/progress file upload
 * for Photos and Videos (YouTube, Drive, MP4, etc.)
 */

export function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  const u = url.toLowerCase().trim();
  return (
    u.startsWith('data:video/') ||
    /\.(mp4|webm|ogg|mov|m4v|mkv)(\?.*)?$/i.test(u) ||
    u.includes('youtube.com/') ||
    u.includes('youtu.be/') ||
    u.includes('drive.google.com/file/d/') ||
    u.includes('vimeo.com/') ||
    u.includes('/uploads/video') ||
    u.includes('/uploads/vid')
  );
}

export type MediaEmbedInfo = 
  | { type: 'youtube'; embedUrl: string; rawUrl: string }
  | { type: 'drive'; embedUrl: string; rawUrl: string }
  | { type: 'video'; embedUrl: string; rawUrl: string }
  | { type: 'image'; embedUrl: string; rawUrl: string };

export function parseMediaUrl(url?: string): MediaEmbedInfo {
  if (!url) return { type: 'image', embedUrl: '', rawUrl: '' };
  const rawUrl = url.trim();

  // YouTube match
  const ytMatch = rawUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'youtube',
      embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0`,
      rawUrl
    };
  }

  // Google Drive match
  const driveMatch = rawUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (driveMatch && driveMatch[1]) {
    return {
      type: 'drive',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`,
      rawUrl
    };
  }

  // Direct video or data:video
  if (
    rawUrl.startsWith('data:video/') ||
    /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(rawUrl)
  ) {
    return {
      type: 'video',
      embedUrl: rawUrl,
      rawUrl
    };
  }

  return {
    type: 'image',
    embedUrl: rawUrl,
    rawUrl
  };
}

/**
 * Upload a binary file (Image or Video) to `/api/upload` with real progress tracking.
 */
export async function uploadMediaFile(
  file: File,
  onProgress?: (percent: number, statusText: string) => void
): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/upload', true);

    const token = typeof window !== 'undefined' ? localStorage.getItem('lutek_auth_jwt_v1') : null;
    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.min(99, Math.round((event.loaded / event.total) * 100));
          const mbLoaded = (event.loaded / (1024 * 1024)).toFixed(1);
          const mbTotal = (event.total / (1024 * 1024)).toFixed(1);
          onProgress(percent, `Mengunggah: ${percent}% (${mbLoaded}MB / ${mbTotal}MB)...`);
        }
      };
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const res = JSON.parse(xhr.responseText);
          if (res.success && res.url) {
            if (onProgress) onProgress(100, 'Selesai diunggah!');
            resolve(res.url);
          } else {
            reject(new Error(res.error || 'Gagal menyimpan file ke server.'));
          }
        } catch {
          reject(new Error('Respon server tidak valid.'));
        }
      } else {
        try {
          const res = JSON.parse(xhr.responseText);
          reject(new Error(res.error || `Server error: status ${xhr.status}`));
        } catch {
          reject(new Error(`Gagal mengunggah file (Status: ${xhr.status})`));
        }
      }
    };

    xhr.onerror = () => {
      reject(new Error('Koneksi internet terputus saat mengunggah file.'));
    };

    xhr.ontimeout = () => {
      reject(new Error('Waktu upload habis. Periksa koneksi internet Anda.'));
    };

    xhr.send(formData);
  });
}

/**
 * Handle file selection for both image and video with visual progress.
 */
export async function handleMediaFileUpload(
  file: File,
  onSuccess: (urlOrBase64: string) => void,
  onError?: (errorMsg: string) => void,
  onProgress?: (isLoading: boolean, percent: number, message: string) => void
) {
  if (!file) return;

  const isVideo = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
  const MAX_BYTES = 100 * 1024 * 1024; // 100MB limit

  if (file.size > MAX_BYTES) {
    const err = 'Ukuran file melebihi 100MB. Silakan gunakan link video YouTube / Google Drive atau kompres ukuran video.';
    if (onError) onError(err);
    else alert(err);
    return;
  }

  try {
    if (onProgress) onProgress(true, 5, isVideo ? 'Mempersiapkan video...' : 'Mempersiapkan foto...');

    // If it's an image and small (< 5MB), we can compress locally with canvas first
    if (!isVideo && file.size < 8 * 1024 * 1024) {
      if (onProgress) onProgress(true, 20, 'Mengompres foto...');
      const compressedDataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new window.Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxDim = 1600;
            let width = img.width;
            let height = img.height;
            if (width > maxDim || height > maxDim) {
              if (width > height) {
                height = Math.round((height * maxDim) / width);
                width = maxDim;
              } else {
                width = Math.round((width * maxDim) / height);
                height = maxDim;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.86));
          };
          img.onerror = () => reject(new Error('Gagal memuat gambar'));
          img.src = e.target?.result as string;
        };
        reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
        reader.readAsDataURL(file);
      });

      // Also try uploading compressed blob to server so we store clean URL
      try {
        if (onProgress) onProgress(true, 60, 'Menyimpan foto ke server...');
        const blob = await (await fetch(compressedDataUrl)).blob();
        const compressedFile = new File([blob], file.name.replace(/\.[^.]+$/, '.jpg'), { type: 'image/jpeg' });
        const serverUrl = await uploadMediaFile(compressedFile, (pct, statusText) => {
          if (onProgress) onProgress(true, Math.round(60 + pct * 0.4), statusText);
        });
        if (onProgress) onProgress(false, 100, 'Selesai!');
        onSuccess(serverUrl);
        return;
      } catch (uploadErr) {
        // Fallback to data URL if direct upload fails
        console.warn('Fallback to base64 for image:', uploadErr);
        if (onProgress) onProgress(false, 100, 'Selesai!');
        onSuccess(compressedDataUrl);
        return;
      }
    }

    // Direct upload to server (especially for video and large images)
    const serverUrl = await uploadMediaFile(file, (pct, statusText) => {
      if (onProgress) onProgress(true, pct, statusText);
    });

    if (onProgress) onProgress(false, 100, 'Berhasil diunggah!');
    onSuccess(serverUrl);

  } catch (error: any) {
    if (onProgress) onProgress(false, 0, '');
    const msg = error.message || 'Gagal mengunggah media.';
    if (onError) onError(msg);
    else alert(msg);
  }
}

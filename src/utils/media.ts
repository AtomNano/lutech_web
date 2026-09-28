/**
 * Media detection and embed helpers for Photos and Videos (YouTube, Drive, MP4, etc.)
 */

export function isVideoUrl(url?: string): boolean {
  if (!url) return false;
  const u = url.toLowerCase().trim();
  return (
    u.startsWith('data:video/') ||
    /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(u) ||
    u.includes('youtube.com/') ||
    u.includes('youtu.be/') ||
    u.includes('drive.google.com/file/d/') ||
    u.includes('vimeo.com/')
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
 * Handle file upload for both image (compressed via canvas) and video (FileReader as Data URL up to 25MB).
 */
export function handleMediaFileUpload(
  file: File,
  onImageSuccess: (base64: string) => void,
  onVideoSuccess: (dataUrl: string) => void,
  onError?: (errorMsg: string) => void,
  onLoading?: (isLoading: boolean, message?: string) => void
) {
  if (!file) return;

  if (file.type.startsWith('video/')) {
    // 25MB limit for direct base64 video in browser/db
    const MAX_VIDEO_BYTES = 25 * 1024 * 1024;
    if (file.size > MAX_VIDEO_BYTES) {
      if (onError) {
        onError('Ukuran video melebihi 25MB. Disarankan unggah video ke YouTube (Unlisted) atau Google Drive, lalu tempel tautannya.');
      } else {
        alert('Ukuran video melebihi 25MB. Disarankan unggah ke YouTube atau Google Drive lalu tempel link videonya.');
      }
      return;
    }

    if (onLoading) onLoading(true, 'Memuat file video...');
    const reader = new FileReader();
    reader.onload = (e) => {
      if (onLoading) onLoading(false);
      const res = e.target?.result as string;
      if (res) onVideoSuccess(res);
    };
    reader.onerror = () => {
      if (onLoading) onLoading(false);
      if (onError) onError('Gagal membaca file video.');
    };
    reader.readAsDataURL(file);
    return;
  }

  // Image handling with canvas compression
  if (onLoading) onLoading(true, 'Mengompres foto...');
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new window.Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const maxDim = 1200;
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
      const dataUrl = canvas.toDataURL('image/jpeg', 0.84);
      onImageSuccess(dataUrl);
      if (onLoading) onLoading(false);
    };
    img.onerror = () => {
      if (onLoading) onLoading(false);
      if (onError) onError('Gagal memproses gambar.');
    };
    img.src = e.target?.result as string;
  };
  reader.onerror = () => {
    if (onLoading) onLoading(false);
    if (onError) onError('Gagal membaca gambar.');
  };
  reader.readAsDataURL(file);
}

import { ServiceTicket, TicketStatus } from '../types';

export interface QueueInfo {
  isActive: boolean;
  isFinished: boolean; // ready_for_pickup or completed
  isCancelled: boolean;
  queueNumber: number | null; // 1-indexed (1, 2, 3, ...)
  totalActive: number;
  aheadCount: number; // Jumlah unit di depan yang sedang dikerjakan
  workDaysNeeded: number; // Jumlah hari kerja yang dibutuhkan
  estimatedDate: Date | null;
  estimatedDateFormatted: string; // contoh: "Jumat, 25 September 2026"
  estimatedDaysText: string; // contoh: "Hari ini / Besok", "~2 Hari Kerja"
  explanationText: string; // Penjelasan ramah pelanggan
  statusDisplay: string;
}

export const ACTIVE_TICKET_STATUSES: TicketStatus[] = [
  'pending',
  'diagnosing',
  'waiting_approval',
  'in_progress',
  'repairing',
  'qc_testing',
  'testing'
];

/**
 * Normalisasi dan parse tanggal createdAt tiket agar dapat diurutkan secara FIFO.
 */
export function parseTicketTimestamp(dateStr?: string): number {
  if (!dateStr) return 0;
  try {
    const normalized = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
    const parsed = Date.parse(normalized);
    if (!isNaN(parsed)) return parsed;
    const fallback = Date.parse(dateStr.replace(/-/g, '/'));
    return isNaN(fallback) ? 0 : fallback;
  } catch {
    return 0;
  }
}

/**
 * Filter dan urutkan tiket yang aktif di antrean workshop (FIFO: Masuk duluan, dikerjakan duluan).
 */
export function getActiveTicketsInQueue(allTickets: ServiceTicket[]): ServiceTicket[] {
  return (allTickets || [])
    .filter(t => !t.isDeleted && ACTIVE_TICKET_STATUSES.includes(t.status))
    .sort((a, b) => {
      const timeA = parseTicketTimestamp(a.createdAt);
      const timeB = parseTicketTimestamp(b.createdAt);
      if (timeA !== timeB) return timeA - timeB;
      return (a.id || '').localeCompare(b.id || '');
    });
}

/**
 * Hitung posisi antrean, sisa unit di depan, dan estimasi waktu selesai
 * berdasarkan kapasitas harian workshop (default: 2 laptop/hari).
 */
export function calculateQueueInfo(
  ticket: ServiceTicket | null | undefined,
  allTickets: ServiceTicket[] = [],
  dailyCapacity: number = 2
): QueueInfo {
  const cap = Math.max(1, Number(dailyCapacity) || 2);

  if (!ticket) {
    return {
      isActive: false,
      isFinished: false,
      isCancelled: false,
      queueNumber: null,
      totalActive: 0,
      aheadCount: 0,
      workDaysNeeded: 0,
      estimatedDate: null,
      estimatedDateFormatted: '-',
      estimatedDaysText: '-',
      explanationText: '',
      statusDisplay: 'Tiket tidak ditemukan',
    };
  }

  // Jika tiket dibatalkan
  if (ticket.status === 'cancelled') {
    return {
      isActive: false,
      isFinished: false,
      isCancelled: true,
      queueNumber: null,
      totalActive: 0,
      aheadCount: 0,
      workDaysNeeded: 0,
      estimatedDate: null,
      estimatedDateFormatted: 'Dibatalkan',
      estimatedDaysText: 'Tiket Dibatalkan',
      explanationText: 'Pengerjaan servis tiket ini telah dibatalkan.',
      statusDisplay: 'Dibatalkan',
    };
  }

  // Jika unit sudah selesai (siap diambil / sudah diambil)
  if (ticket.status === 'completed' || ticket.status === 'ready_for_pickup') {
    const isReady = ticket.status === 'ready_for_pickup';
    return {
      isActive: false,
      isFinished: true,
      isCancelled: false,
      queueNumber: null,
      totalActive: 0,
      aheadCount: 0,
      workDaysNeeded: 0,
      estimatedDate: null,
      estimatedDateFormatted: isReady ? 'Siap Diambil' : 'Selesai & Diserahkan',
      estimatedDaysText: isReady ? 'Unit Siap Diambil di Workshop' : 'Telah Diambil Pelanggan',
      explanationText: isReady
        ? 'Pengerjaan unit telah selesai dan telah lulus uji Quality Control (QC). Silakan datang ke workshop LUTECH Padang untuk serah terima unit.'
        : 'Unit telah berhasil diserahkan kepada pelanggan dan masa garansi resmi LUTECH telah aktif.',
      statusDisplay: isReady ? 'Selesai — Siap Diambil' : 'Selesai Diserahkan',
    };
  }

  // Tiket berstatus aktif
  const activeTickets = getActiveTicketsInQueue(allTickets);
  const foundIndex = activeTickets.findIndex(t => t.id === ticket.id);

  // Jika tiket belum masuk ke array (misal baru dibuat secara lokal)
  const queueNumber = foundIndex !== -1 ? foundIndex + 1 : activeTickets.length + 1;
  const totalActive = Math.max(activeTickets.length, queueNumber);
  const aheadCount = Math.max(0, queueNumber - 1);

  // Hitung jumlah hari kerja yang dibutuhkan (ceil: 1 & 2 -> hari 1; 3 & 4 -> hari 2; dst)
  const workDaysNeeded = Math.ceil(queueNumber / cap);

  // Hitung target tanggal selesai (lewati hari Minggu jika bengkel libur operasional)
  const targetDate = new Date();
  let daysAdded = 0;
  // Jika butuh lebih dari 1 hari kerja, tambahkan hari kerja
  while (daysAdded < (workDaysNeeded - 1)) {
    targetDate.setDate(targetDate.getDate() + 1);
    // 0 = Minggu (libur)
    if (targetDate.getDay() === 0) {
      continue;
    }
    daysAdded++;
  }

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];

  const dayName = dayNames[targetDate.getDay()];
  const dateNum = targetDate.getDate();
  const monthName = monthNames[targetDate.getMonth()];
  const yearNum = targetDate.getFullYear();
  const formattedDate = `${dayName}, ${dateNum} ${monthName} ${yearNum}`;

  let estimatedDaysText = '';
  if (aheadCount === 0) {
    estimatedDaysText = 'Giliran Pertama (Sedang / Segera Dikerjakan)';
  } else if (workDaysNeeded === 1) {
    estimatedDaysText = `~1 Hari Kerja (${formattedDate})`;
  } else {
    estimatedDaysText = `~${workDaysNeeded} Hari Kerja (${formattedDate})`;
  }

  let explanationText = '';
  if (aheadCount === 0) {
    explanationText = `Unit Anda berada di urutan terdepan (Antrean #1) dan sedang/segera ditangani oleh teknisi. Kapasitas workshop: ~${cap} laptop/hari.`;
  } else {
    explanationText = `Tersisa ${aheadCount} unit laptop/PC di depan Anda. Berdasarkan rata-rata kecepatan workshop (~${cap} unit/hari), giliran unit Anda diprediksi selesai pada ${formattedDate}.`;
  }

  return {
    isActive: true,
    isFinished: false,
    isCancelled: false,
    queueNumber,
    totalActive,
    aheadCount,
    workDaysNeeded,
    estimatedDate: targetDate,
    estimatedDateFormatted: formattedDate,
    estimatedDaysText,
    explanationText,
    statusDisplay: `Antrean #${queueNumber} dari ${totalActive} Unit`,
  };
}

# LUTECH Padang - IT Service & Repair Portal

![LUTECH Banner](https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80)

LUTECH Padang adalah aplikasi web *Full-Stack* manajemen layanan perbaikan dan servis IT. Platform ini dirancang untuk menangani alur kerja servis end-to-end: mulai dari reservasi (*booking*) pelanggan, pelacakan status perbaikan secara *real-time*, asisten diagnostik berbasis AI, hingga dasbor administrasi komprehensif untuk staf dan teknisi.

## ✨ Fitur Utama

### 👥 Portal Pelanggan
*   **Booking Servis Online**: Form pendaftaran servis dengan pemilihan jenis layanan, penentuan perangkat, dan keluhan.
*   **Pelacakan Tiket (Real-Time Tracker)**: Pelanggan dapat memantau status perangkat mereka (Diagnosa, Menunggu Part, Perbaikan, Selesai) menggunakan ID Tiket dan Nomor WhatsApp.
*   **Asisten AI (Gemini)**: Fitur konsultasi interaktif bagi pelanggan untuk mendiagnosa kendala secara mandiri sebelum datang ke toko.
*   **Pembayaran Fleksibel**: Dukungan unggah bukti pembayaran transfer bank/QRIS manual.

### 🔐 Dasbor Administrasi (Staf & Kasir)
*   **Kanban/Daftar Tiket**: Mengelola status seluruh tiket masuk dengan *optimistic UI*.
*   **Log Progres**: Kemampuan untuk menambahkan foto (*Base64/Storage*) dan catatan perkembangan servis.
*   **Manajemen Keuangan**: Verifikasi bukti pembayaran, persetujuan lunas, dan pembatalan transaksi.
*   **Manajemen SDM & Layanan**: Mengelola daftar teknisi, jenis layanan, FAQ, dan data staf (*Firebase Auth*).
*   **Portofolio IG**: Penambahan hasil servis terbaik ke etalase publik (Instagram-style).

## 🛠️ Tech Stack & Arsitektur

Platform ini menggunakan arsitektur *Hybrid (Express + Vite)* untuk memfasilitasi perlindungan kredensial API (seperti Gemini & Notifikasi) di sisi *backend*, sambil mempertahankan reaktivitas SPA di sisi *frontend*.

*   **Frontend**: React 19, TypeScript, Tailwind CSS, Lucide Icons, Framer Motion.
*   **Backend**: Node.js (Express), Vite Middleware (Dev), ESBuild (Produksi).
*   **Database**: Firebase Firestore (Real-Time Database).
*   **Autentikasi**: Firebase Authentication.
*   **AI Engine**: Google Gemini Pro (via `@google/genai`).

## 🚀 Panduan Memulai (Quick Start)

### 1. Prasyarat Sistem
*   [Node.js](https://nodejs.org/) (Versi 18+ direkomendasikan)
*   NPM, Yarn, atau Bun
*   Akun [Firebase](https://firebase.google.com/) (Opsional jika hanya menggunakan local-storage bawaan, namun Firestore sangat disarankan)

### 2. Instalasi
Clone repositori ini dan instal dependensi:

```bash
git clone https://github.com/username/lutech-padang.git
cd lutech-padang
npm install
```

### 3. Konfigurasi Environment (`.env`)
Salin file template environment:

```bash
cp .env.example .env
```
Isi file `.env` dengan kredensial Anda:
*   `GEMINI_API_KEY`: Dapatkan dari [Google AI Studio](https://aistudio.google.com/)
*   Konfigurasi SMTP (Untuk notifikasi Email)
*   (Opsional) Konfigurasi Webhook WhatsApp / Xendit.

### 4. Konfigurasi Firebase (Wajib untuk Cloud DB)
Pastikan file `firebase-applet-config.json` di *root* direktori berisi informasi proyek Firebase Anda:

```json
{
  "projectId": "PROYEK_ANDA",
  "appId": "APP_ID_ANDA",
  "apiKey": "API_KEY_ANDA",
  "firestoreDatabaseId": "ID_DATABASE_ANDA"
}
```

### 5. Menjalankan Server Pengembangan (Dev)
```bash
npm run dev
```
Aplikasi akan berjalan di `http://localhost:3000`.

### 6. Proses Build & Produksi
Untuk mengkompilasi kode ke dalam satu file `dist/server.cjs` yang siap diluncurkan ke *Cloud Run*, *VPS*, atau *Docker*:

```bash
npm run build
npm start
```

## 📂 Struktur Folder Utama

```text
├── src/
│   ├── components/       # Komponen UI React (Admin, Pelanggan, Modals)
│   ├── data/             # Data awal bawaan (Initial Seed Data)
│   ├── hooks/            # Custom React Hooks (useAppData)
│   ├── lib/              # Inisialisasi library (Firebase init, Utils)
│   ├── services/         # Logika bisnis (FirebaseService, StorageService)
│   ├── App.tsx           # Entry point komponen React
│   └── types.ts          # Deklarasi tipe TypeScript (Interfaces, Enums)
├── server.ts             # Entry point Backend Express (API & Middleware)
├── vite.config.ts        # Konfigurasi Vite & Plugin Tailwind
├── firestore.rules       # Aturan Keamanan Database Firebase
└── .env.example          # Template Environment Variables
```

## 🔒 Keamanan (Security Notes)
*   **API Keys**: Seluruh API Key (Gemini, Xendit, WhatsApp) **HANYA** boleh diakses melalui file `server.ts` atau Endpoint `/api/*`. Jangan pernah membocorkannya ke *frontend* (jangan gunakan prefiks `VITE_` untuk kredensial rahasia).
*   **Firebase Rules**: Tinjau file `firestore.rules`. Saat ini, mode baca/tulis diatur relatif terbuka (`if true;`) untuk keperluan demonstrasi/MVP. Sebelum rilis publik, modifikasi *rules* ini agar mewajibkan token staf yang sah untuk memodifikasi koleksi `tickets`, `services`, atau `staff`.

## 💡 Saran Pengembangan Lanjutan (Roadmap)

1.  **Migrasi Penyimpanan Gambar (Cloud Storage)**: 
    Saat ini, foto bukti pembayaran dan foto progres perbaikan dienkode sebagai String *Base64* ke dalam Firestore. Ini membebani ukuran *document* (batas 1MB/doc). **Tugas Mendatang**: Implementasikan `firebase/storage` untuk mengunggah *file* gambar dan hanya menyimpan URL (*downloadLink*) di Firestore.
2.  **Pembuatan PDF Invoice/Nota**: 
    Integrasikan *library* seperti `jspdf` atau `html2canvas` agar pelanggan dan kasir dapat mengunduh atau mencetak tanda terima digital dengan format kop surat resmi LUTECH.
3.  **Real-time WhatsApp Webhook**: 
    Selesaikan endpoint API pengiriman pesan (di dalam `server.ts`) dengan vendor pihak ketiga (misal: Fonnte) untuk otomatis menembak pesan WA kepada pelanggan ketika tiket berpindah status dari "Pengerjaan" menjadi "Selesai/Siap Diambil".
4.  **Role-Based Access Control (RBAC)**: 
    Pisahkan peran staf menjadi `Admin/Owner`, `Kasir`, dan `Teknisi`. Sembunyikan tab *Manajemen Staf* dan *Keuangan* dari layar staf bertipe `Teknisi`.

---
*Dikembangkan untuk operasional LUTECH Padang.*

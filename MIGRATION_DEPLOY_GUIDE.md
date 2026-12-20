# Panduan Deploy & Migrasi Server Baru — LUTECH Web

Panduan ini disiapkan agar website LUTECH dapat langsung di-deploy di server baru dengan database MySQL kosong terlebih dahulu, dan nantinya siap menerima import dump SQL terbaru dari server lama.

## Prasyarat Server
- **Node.js** v20+ (`node -v`) dan **npm** (`npm -v`)
- **MySQL 8.0+ / MariaDB 10.6+** (mendukung tipe kolom `JSON` dan charset `utf8mb4`)
- **PM2** (opsional, direkomendasikan agar server berjalan terus di background): `npm install -g pm2`
- **Nginx / Reverse Proxy** (untuk mengarahkan domain ke `http://127.0.0.1:3000`)

---

## Langkah 1 — Clone Repository dari GitHub

```bash
git clone https://github.com/AtomNano/lutech_web.git
cd lutech_web
```

## Langkah 2 — Konfigurasi `.env`

Salin template `.env.example` menjadi `.env`:

```bash
cp .env.example .env
nano .env
```

Isi minimal variabel berikut:
- `PORT` (default `3000`)
- `APP_URL` (domain server baru, misal `https://lutechpadang.com`)
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`
- `JWT_SECRET` (string acak yang aman)

## Langkah 3 — Setup Database MySQL (Otomatis atau Manual)

### Opsi A: Otomatis (Direkomendasikan)
Cukup buat database kosong di MySQL / aaPanel / phpMyAdmin (sesuai `DB_NAME` di `.env`) dan pastikan user `DB_USER` memiliki akses penuh ke database tersebut.
Saat aplikasi dijalankan (`npm start`), server akan **otomatis**:
1. Memastikan database & seluruh **9 tabel** (`lutech_staff`, `lutech_company_info`, `lutech_tickets`, `lutech_direct_transactions`, `lutech_technicians`, `lutech_services`, `lutech_portfolios`, `lutech_faqs`, `lutech_project_inquiries`) terbuat otomatis.
2. Jika tabel `lutech_staff` masih kosong, server otomatis membuat 1 akun default Owner (`DEFAULT_ADMIN_USER` / `DEFAULT_ADMIN_PASS` dari `.env`) agar panel `/admin` bisa langsung dites.

### Opsi B: Import Struktur SQL Manual
Jika ingin mengimpor struktur tabel secara manual terlebih dahulu via terminal atau phpMyAdmin:

```bash
mysql -u <DB_USER> -p <DB_NAME> < database/schema.sql
```

## Langkah 4 — Install Dependencies, Build & Jalankan

```bash
npm install
npm run build
```

Jalankan dengan PM2 (disarankan untuk production):

```bash
pm2 start dist/server.cjs --name lutech-web
pm2 save
```

Atau jalankan langsung untuk pengujian:

```bash
npm start
```

Verifikasi dengan membuka `http://IP_SERVER:3000` (atau domain yang sudah diproxy Nginx).

---

## Langkah 5 — Import Data SQL Terbaru (Menyusul dari Server Lama)

Saat file dump SQL terbaru (misal `lutech_backup.sql`) sudah dikirim dari server lama:

```bash
# 1. Import dump SQL ke database server baru
mysql -u <DB_USER> -p <DB_NAME> < lutech_backup.sql

# 2. Restart aplikasi agar cache/koneksi segar
pm2 restart lutech-web
```

> **Catatan:** Jika server lama juga menyimpan file upload (foto/bukti pembayaran) di folder `uploads/`, salin juga folder tersebut ke direktori root project di server baru agar gambar lama tampil sempurna.

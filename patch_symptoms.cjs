const fs = require('fs');
let code = fs.readFileSync('src/components/ServiceBookingForm.tsx', 'utf8');

const targetArray = `const COMMON_SYMPTOMS = [
  'Mati total / tidak ada respon',
  'Lampu charger nyala tapi layar gelap (Blank)',
  'Layar pecah / retak / bergaris',
  'Engsel patah / casing terangkat',
  'Suhu sangat panas / kipas meraung kencang',
  'Sering blue screen (BSOD) / restart sendiri',
  'Keyboard beberapa tombol tidak jalan',
  'Kena tumpahan air / cairan (Water Damage)',
  'Kapasitas penyimpanan / RAM penuh lambat',
  'Mau rakit PC baru dari awal'
];`;

const replacementArray = `const COMMON_SYMPTOMS = [
  'Mati total / tidak ada respon',
  'Lampu charger nyala tapi layar gelap (Blank)',
  'Layar pecah / retak / bergaris',
  'Engsel patah / casing terangkat',
  'Suhu sangat panas / kipas meraung kencang',
  'Sering blue screen (BSOD) / restart sendiri',
  'Keyboard beberapa tombol tidak jalan',
  'Kena tumpahan air / cairan (Water Damage)',
  'Kapasitas penyimpanan / RAM penuh lambat',
  'Mau rakit PC baru dari awal',
  'Lainnya (Wajib tulis detail di kolom Deskripsi)'
];`;

code = code.replace(targetArray, replacementArray);

// Let's enforce that if 'Lainnya' is selected, problemDescription must have at least 10 chars
const validationTarget = `    if (!customerName.trim() || !customerPhone.trim() || !deviceBrand.trim() || !problemDescription.trim()) {
      alert('Mohon lengkapi Nama, No. WhatsApp, Tipe/Merk Perangkat, dan Deskripsi Kendala.');
      return;
    }`;
const validationReplacement = `    if (!customerName.trim() || !customerPhone.trim() || !deviceBrand.trim() || !problemDescription.trim()) {
      alert('Mohon lengkapi Nama, No. WhatsApp, Tipe/Merk Perangkat, dan Deskripsi Kendala.');
      return;
    }
    
    if (symptoms.includes('Lainnya (Wajib tulis detail di kolom Deskripsi)') && problemDescription.trim().length < 10) {
      alert('Anda memilih kendala "Lainnya". Mohon jelaskan detail kerusakan/keluhan di kolom Deskripsi Kendala dengan lebih lengkap (minimal 10 karakter).');
      return;
    }`;

code = code.replace(validationTarget, validationReplacement);

fs.writeFileSync('src/components/ServiceBookingForm.tsx', code);

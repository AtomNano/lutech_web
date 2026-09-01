import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'LUTECH Service & Solution Padang API' });
  });

  // AI Diagnostic Consultant Endpoint
  app.post('/api/consult-ai', async (req, res) => {
    try {
      const { deviceType, brandModel, symptoms, description } = req.body;
      
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        // Fallback realistic response if API key is not yet set
        return res.json({
          analysis: `Berdasarkan gejala pada ${brandModel || 'perangkat Anda'} (${symptoms?.join(', ') || description}), kemungkinan besar terjadi kendala pada jalur power, komponen hardware, pasta pendingin, atau konfigurasi sistem. Disarankan untuk tidak dipaksa nyala berulang kali agar komponen lain tidak terimbas. Silakan bawa langsung ke workshop LUTECH Padang di Ulak Karang untuk pengecekan multimeter & diagnosa akurat!`,
          estimatedCostRange: 'Rp 85.000 - Rp 350.000 (tergantung part yang perlu diganti)',
          recommendedAction: 'Booking jadwal servis di LUTECH Padang atau hubungi WhatsApp teknisi kami (0858-0578-6626).',
          urgency: 'Medium - High',
          precautions: [
            'Jangan colok charger jika tercium bau gosong atau terkena cairan',
            'Jangan membongkar paksa bila tidak memiliki peralatan ESD safe',
            'Backup data penting jika laptop masih sempat menyala sesekali'
          ]
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Anda adalah Teknisi Ahli Senior Hardware & IT Consultant dari "LUTECH Padang" (Bengkel servis laptop, PC rakitan, dan IT Solution terkemuka di Kota Padang, Sumatera Barat). Tagline: "SERVICE & SOLUTION - Solusi Terpercaya PC & Laptop Anda".
      
      Customer sedang berkonsultasi mengenai masalah komputernya:
      - Jenis Perangkat: ${deviceType || 'Laptop / PC'}
      - Merk / Tipe: ${brandModel || 'Tidak disebutkan'}
      - Gejala Terpilih: ${Array.isArray(symptoms) ? symptoms.join(', ') : 'Tidak ada'}
      - Penjelasan Kendala: ${description || 'Tidak ada detail tambahan'}

      Tolong berikan analisa teknis yang ramah, profesional, mudah dimengerti orang awam, jujur, dan berikan estimasi wajar perbaikan di LUTECH Padang.

      Format respon harus dalam JSON valid dengan struktur:
      {
        "analysis": "Penjelasan kemungkinan penyebab teknis dengan bahasa yang jelas dan ramah khas LUTECH Padang",
        "estimatedCostRange": "Estimasi rentang biaya (misal: Rp 75.000 - Rp 250.000)",
        "recommendedAction": "Saran langkah yang harus diambil customer (misal: bawa ke workshop di Ulak Karang, ganti thermal paste, cek jalur 19V)",
        "urgency": "Low / Medium / High / Critical",
        "precautions": [
          "Hal yang harus dihindari 1",
          "Hal yang harus dihindari 2",
          "Tips keselamatan perangkat"
        ]
      }`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const text = response.text;
      if (text) {
        const parsed = JSON.parse(text);
        return res.json(parsed);
      } else {
        throw new Error('Empty response from AI model');
      }
    } catch (error: any) {
      console.error('Error consulting AI:', error);
      res.json({
        analysis: 'Diagnosa awal mendeteksi adanya indikasi kendala hardware/power rail atau modul pendingin. Tim teknisi LUTECH Padang siap melakukan pengecekan mendalam dengan osiloskop dan thermal imager.',
        estimatedCostRange: 'Rp 65.000 - Rp 300.000',
        recommendedAction: 'Silakan isi formulir servis di website ini untuk mendapatkan nomor tiket pengerjaan.',
        urgency: 'Medium',
        precautions: [
          'Cabut adaptor charger jika mesin terasa sangat panas',
          'Hindari menyalakan laptop di atas kasur/bantal'
        ]
      });
    }
  });

  // Vite middleware for dev or static serving for prod
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUTECH Padang server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});

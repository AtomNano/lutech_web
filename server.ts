import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

// In-memory recent notification logs (up to 50 items)
interface NotificationRecord {
  id: string;
  timestamp: string;
  ticketId: string;
  channel: 'email' | 'whatsapp' | 'webhook';
  recipient: string;
  status: 'sent' | 'pending' | 'logged' | 'failed';
  details: string;
  payload?: any;
}

const notificationLogs: NotificationRecord[] = [];

function addNotificationLog(log: Omit<NotificationRecord, 'id' | 'timestamp'>) {
  const newRecord: NotificationRecord = {
    id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    timestamp: new Date().toISOString(),
    ...log
  };
  notificationLogs.unshift(newRecord);
  if (notificationLogs.length > 50) {
    notificationLogs.pop();
  }
  return newRecord;
}

// Nodemailer transporter helper
function createEmailTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const user = process.env.SMTP_USER || 'luthfi2264a@gmail.com';
  const rawPass = process.env.SMTP_PASS;
  const pass = rawPass ? rawPass.replace(/\s+/g, '') : '';
  const port = parseInt(process.env.SMTP_PORT || '465', 10);

  if (user && pass) {
    if (host.includes('gmail') || user.endsWith('@gmail.com')) {
      return nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user,
          pass,
        },
      });
    }

    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: {
        user,
        pass,
      },
    });
  }
  return null;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'LUTECH Service & Solution Padang API' });
  });

  // Recent notification logs endpoint
  app.get('/api/notifications/recent', (req, res) => {
    res.json({
      success: true,
      logs: notificationLogs,
      smtpConfigured: !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
      defaultEmail: process.env.NOTIFICATION_EMAIL || 'luthfi2264a@gmail.com',
      whatsappConfigured: !!process.env.WHATSAPP_WEBHOOK_URL,
    });
  });

  // Test Notification Endpoint
  app.post('/api/notifications/test', async (req, res) => {
    try {
      const { channel, recipientEmail, recipientPhone, webhookUrl } = req.body;
      const targetEmail = recipientEmail || process.env.NOTIFICATION_EMAIL || 'luthfi2264a@gmail.com';
      const targetPhone = recipientPhone || '0858-0578-6626';

      if (channel === 'email') {
        const transporter = createEmailTransporter();
        const fromAddress = process.env.SMTP_FROM || '"LUTECH Padang" <notifications@lutechpadang.com>';

        const emailHtml = `
          <div style="font-family: Arial, sans-serif; background-color: #0f172a; color: #f8fafc; padding: 24px; border-radius: 12px;">
            <div style="text-align: center; margin-bottom: 20px;">
              <h2 style="color: #f59e0b; margin: 0;">LUTECH PADANG</h2>
              <p style="color: #94a3b8; font-size: 13px; margin: 4px 0 0 0;">Tes Sistem Notifikasi Servis</p>
            </div>
            <div style="background-color: #1e293b; border: 1px solid #334155; padding: 18px; border-radius: 8px; font-size: 14px; line-height: 1.6;">
              <p>Halo Teknisi <strong>LUTECH Padang</strong>,</p>
              <p>Ini adalah pesan uji coba (Test Notification) untuk memverifikasi bahwa saluran email notifikasi servis Anda berfungsi dengan baik.</p>
              <p style="margin: 0; color: #10b981;">✅ Saluran email siap menerima pemberitahuan setiap ada booking servis baru dari pelanggan di website.</p>
            </div>
            <p style="font-size: 11px; color: #64748b; margin-top: 16px; text-align: center;">Dikirim dari LUTECH Service & Solution IT Platform • Kota Padang</p>
          </div>
        `;

        if (transporter) {
          await transporter.sendMail({
            from: fromAddress,
            to: targetEmail,
            subject: '🔔 [TEST] Tes Notifikasi Sistem LUTECH Padang',
            html: emailHtml,
          });
          const log = addNotificationLog({
            ticketId: 'TEST-NOTIF',
            channel: 'email',
            recipient: targetEmail,
            status: 'sent',
            details: 'Email uji coba berhasil dikirim via SMTP.',
          });
          return res.json({ success: true, message: `Email tes berhasil dikirim ke ${targetEmail}`, log });
        } else {
          const log = addNotificationLog({
            ticketId: 'TEST-NOTIF',
            channel: 'email',
            recipient: targetEmail,
            status: 'logged',
            details: 'Mode log aktif: SMTP server belum disetel di .env. Notifikasi tercatat di dashboard sistem.',
          });
          return res.json({ 
            success: true, 
            message: `Notifikasi uji coba email tercatat untuk ${targetEmail} (Siap terkirim saat kredensial SMTP diaktifkan).`, 
            log 
          });
        }
      }

      // WhatsApp / Webhook Test
      if (channel === 'webhook' || channel === 'whatsapp') {
        const targetWebhook = webhookUrl || process.env.WHATSAPP_WEBHOOK_URL;
        if (targetWebhook) {
          try {
            await fetch(targetWebhook, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                message: '🔔 [LUTECH Padang] Tes Notifikasi WhatsApp Gateway Berhasil Terhubung!',
                phone: targetPhone,
                timestamp: new Date().toISOString()
              })
            });
            const log = addNotificationLog({
              ticketId: 'TEST-NOTIF',
              channel: 'whatsapp',
              recipient: targetPhone,
              status: 'sent',
              details: `Webhook WhatsApp berhasil ditembak ke ${targetWebhook}`,
            });
            return res.json({ success: true, message: 'Tes Webhook WhatsApp terkirim', log });
          } catch (e: any) {
            const log = addNotificationLog({
              ticketId: 'TEST-NOTIF',
              channel: 'whatsapp',
              recipient: targetPhone,
              status: 'failed',
              details: `Gagal memanggil webhook: ${e.message}`,
            });
            return res.status(500).json({ success: false, message: e.message, log });
          }
        } else {
          const log = addNotificationLog({
            ticketId: 'TEST-NOTIF',
            channel: 'whatsapp',
            recipient: targetPhone,
            status: 'logged',
            details: 'WhatsApp redirect / gateway siap aktif dengan nomor ' + targetPhone,
          });
          return res.json({ success: true, message: `Format WhatsApp siap diarahkan ke ${targetPhone}`, log });
        }
      }

      return res.status(400).json({ error: 'Invalid channel specified' });
    } catch (err: any) {
      console.error('Error in test notification:', err);
      res.status(500).json({ error: err.message || 'Failed to send test notification' });
    }
  });

  // Primary Endpoint: Notify New Service Ticket (Email & WhatsApp Webhook)
  app.post('/api/notify-new-ticket', async (req, res) => {
    try {
      const { 
        ticketId, 
        customerName, 
        customerPhone, 
        customerAddress, 
        deviceBrand, 
        deviceType, 
        problemDescription, 
        symptoms, 
        deliveryType,
        technicianEmail,
        enableEmail = true,
        webhookUrl,
        webhookToken
      } = req.body;

      if (!ticketId || !customerName) {
        return res.status(400).json({ error: 'Missing required ticket data' });
      }

      const recipientEmail = technicianEmail || process.env.NOTIFICATION_EMAIL || 'luthfi2264a@gmail.com';
      const formattedDelivery = 
        deliveryType === 'dropoff' ? 'Antar Langsung ke Workshop (Ulak Karang)' :
        deliveryType === 'pickup' ? 'Request Jemput Kurir LUTECH (Kota Padang)' :
        'Kunjungan Servis On-Site';

      const results: { emailStatus?: string; webhookStatus?: string } = {};

      // 1. Process Email Notification
      if (enableEmail) {
        const transporter = createEmailTransporter();
        const fromAddress = process.env.SMTP_FROM || '"LUTECH Padang System" <notifications@lutechpadang.com>';

        const symptomsListHtml = Array.isArray(symptoms) && symptoms.length > 0
          ? symptoms.map((s: string) => `<li style="color: #cbd5e1; margin-bottom: 3px;">${s}</li>`).join('')
          : '<li style="color: #94a3b8;">Tidak ada checklist tambahan</li>';

        const emailHtml = `
          <!DOCTYPE html>
          <html>
          <head>
            <meta charset="utf-8">
            <title>Order Servis Baru - LUTECH Padang</title>
          </head>
          <body style="margin: 0; padding: 0; background-color: #0b0f17; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f8fafc;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0b0f17; padding: 24px 0;">
              <tr>
                <td align="center">
                  <table width="600" cellpadding="0" cellspacing="0" style="max-width: 600px; width: 100%; background-color: #131b2e; border: 1px solid #1e293b; border-radius: 16px; overflow: hidden; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
                    
                    <!-- Header Banner -->
                    <tr>
                      <td style="background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%); padding: 24px 30px; border-bottom: 2px solid #f59e0b;">
                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td>
                              <span style="background-color: #f59e0b; color: #020617; font-size: 11px; font-weight: 800; padding: 3px 8px; border-radius: 4px; text-transform: uppercase; letter-spacing: 0.5px;">🔔 SERVIS BARU MASUK</span>
                              <h1 style="color: #ffffff; font-size: 22px; margin: 8px 0 0 0; font-weight: 800; letter-spacing: -0.5px;">Tiket Servis: <span style="color: #f59e0b; font-family: monospace;">${ticketId}</span></h1>
                            </td>
                            <td align="right" style="vertical-align: middle;">
                              <span style="font-size: 12px; color: #94a3b8;">${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB</span>
                            </td>
                          </tr>
                        </table>
                      </td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                      <td style="padding: 28px 30px;">
                        
                        <!-- Customer Info Box -->
                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0f172a; border: 1px solid #334155; border-radius: 10px; margin-bottom: 20px; padding: 16px;">
                          <tr>
                            <td>
                              <h3 style="color: #f59e0b; font-size: 13px; text-transform: uppercase; margin: 0 0 10px 0; font-weight: 700;">👤 Informasi Pelanggan</h3>
                              <p style="margin: 4px 0; font-size: 14px; color: #ffffff;"><strong>Nama:</strong> ${customerName}</p>
                              <p style="margin: 4px 0; font-size: 14px; color: #ffffff;"><strong>WhatsApp:</strong> <a href="https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}" style="color: #38bdf8; text-decoration: none; font-weight: bold;">${customerPhone}</a></p>
                              <p style="margin: 4px 0; font-size: 14px; color: #cbd5e1;"><strong>Lokasi / Alamat:</strong> ${customerAddress || 'Kota Padang'}</p>
                              <p style="margin: 4px 0; font-size: 14px; color: #cbd5e1;"><strong>Metode Penyerahan:</strong> ${formattedDelivery}</p>
                            </td>
                          </tr>
                        </table>

                        <!-- Device & Issue Info Box -->
                        <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0f172a; border: 1px solid #334155; border-radius: 10px; margin-bottom: 24px; padding: 16px;">
                          <tr>
                            <td>
                              <h3 style="color: #f59e0b; font-size: 13px; text-transform: uppercase; margin: 0 0 10px 0; font-weight: 700;">💻 Identitas Unit & Gejala</h3>
                              <p style="margin: 4px 0; font-size: 15px; color: #ffffff;"><strong>Perangkat / Model:</strong> <span style="color: #f59e0b; font-weight: bold;">${deviceBrand}</span> (${deviceType || 'Laptop/PC'})</p>
                              
                              <p style="margin: 12px 0 4px 0; font-size: 13px; color: #94a3b8; font-weight: 600;">Gejala Terpilih:</p>
                              <ul style="margin: 4px 0 12px 0; padding-left: 18px; font-size: 13px;">
                                ${symptomsListHtml}
                              </ul>

                              <p style="margin: 4px 0 4px 0; font-size: 13px; color: #94a3b8; font-weight: 600;">Kronologi / Detail Masalah:</p>
                              <div style="background-color: #1e293b; padding: 12px; border-radius: 8px; border-left: 3px solid #f59e0b; font-size: 13px; color: #e2e8f0; line-height: 1.5;">
                                ${problemDescription || 'Tidak ada deskripsi rinci'}
                              </div>
                            </td>
                          </tr>
                        </table>

                        <!-- CTA Actions -->
                        <table width="100%" cellpadding="0" cellspacing="0">
                          <tr>
                            <td align="center">
                              <a href="https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}?text=Halo%20${encodeURIComponent(customerName)},%20saya%20teknisi%20LUTECH%20Padang%20mengenai%20tiket%20servis%20${ticketId}" style="display: inline-block; background-color: #22c55e; color: #020617; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: 800; font-size: 13px; margin-right: 10px;">
                                💬 Hubungi WhatsApp Pelanggan
                              </a>
                            </td>
                          </tr>
                        </table>

                      </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                      <td style="background-color: #0b0f17; padding: 16px 30px; text-align: center; border-top: 1px solid #1e293b;">
                        <p style="margin: 0; font-size: 11px; color: #64748b;">
                          Sistem Notifikasi Otomatis • <strong>LUTECH Service & Solution</strong><br>
                          Jl. Jayapura No. F19, Ulak Karang Sel., Kec. Padang Utara, Kota Padang
                        </p>
                      </td>
                    </tr>

                  </table>
                </td>
              </tr>
            </table>
          </body>
          </html>
        `;

        if (transporter) {
          try {
            await transporter.sendMail({
              from: fromAddress,
              to: recipientEmail,
              subject: `🔔 [ORDER BARU] ${ticketId} - ${deviceBrand} (${customerName})`,
              html: emailHtml,
            });
            addNotificationLog({
              ticketId,
              channel: 'email',
              recipient: recipientEmail,
              status: 'sent',
              details: `Email notifikasi servis baru berhasil dikirim ke ${recipientEmail}`,
            });
            results.emailStatus = 'sent';
          } catch (e: any) {
            console.error('Failed to dispatch email via SMTP:', e);
            addNotificationLog({
              ticketId,
              channel: 'email',
              recipient: recipientEmail,
              status: 'failed',
              details: `Gagal kirim email: ${e.message}`,
            });
            results.emailStatus = 'failed';
          }
        } else {
          // SMTP not configured yet, record clean log
          addNotificationLog({
            ticketId,
            channel: 'email',
            recipient: recipientEmail,
            status: 'logged',
            details: `Notifikasi tercatat untuk ${recipientEmail}. (Aktifkan SMTP_HOST di .env untuk pengiriman instan ke inbox HP).`,
            payload: { customerName, deviceBrand, problemDescription }
          });
          results.emailStatus = 'logged';
        }
      }

      // 2. Process WhatsApp Webhook Gateway (if configured)
      const effectiveWebhook = webhookUrl || process.env.WHATSAPP_WEBHOOK_URL;
      if (effectiveWebhook) {
        try {
          const waMessage = `🔔 *ORDER SERVIS BARU - LUTECH PADANG*\n━━━━━━━━━━━━━━━━━━━━\n🎫 *No. Tiket:* ${ticketId}\n👤 *Customer:* ${customerName}\n📱 *WhatsApp:* ${customerPhone}\n📍 *Alamat:* ${customerAddress || 'Kota Padang'}\n💻 *Unit:* ${deviceBrand}\n⚙️ *Kendala:* ${problemDescription}\n🚚 *Metode:* ${formattedDelivery}\n━━━━━━━━━━━━━━━━━━━━\n_Segera hubungi customer atau update status di dashboard!_`;

          await fetch(effectiveWebhook, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(webhookToken || process.env.WHATSAPP_API_TOKEN ? { 'Authorization': `Bearer ${webhookToken || process.env.WHATSAPP_API_TOKEN}` } : {})
            },
            body: JSON.stringify({
              message: waMessage,
              ticketId,
              customerPhone,
              customerName,
              deviceBrand,
              timestamp: new Date().toISOString()
            })
          });

          addNotificationLog({
            ticketId,
            channel: 'webhook',
            recipient: effectiveWebhook,
            status: 'sent',
            details: 'Notifikasi webhook WhatsApp berhasil diteruskan ke gateway.',
          });
          results.webhookStatus = 'sent';
        } catch (we: any) {
          console.error('Failed to trigger WhatsApp webhook:', we);
          addNotificationLog({
            ticketId,
            channel: 'webhook',
            recipient: effectiveWebhook,
            status: 'failed',
            details: `Webhook error: ${we.message}`,
          });
          results.webhookStatus = 'failed';
        }
      }

      res.json({
        success: true,
        ticketId,
        results,
        recipientEmail,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error handling new ticket notification:', error);
      res.status(500).json({ error: error.message || 'Failed to process notification' });
    }
  });

  // Notify Ticket Status Update (WhatsApp Webhook)
  app.post('/api/notify-ticket-update', async (req, res) => {
    try {
      const {
        ticketId,
        customerName,
        customerPhone,
        deviceBrand,
        oldStatus,
        newStatus,
        progressNote,
        webhookUrl,
        webhookToken
      } = req.body;

      if (!ticketId || !customerPhone) {
        return res.status(400).json({ error: 'Missing required ticket data' });
      }

      const effectiveWebhook = webhookUrl || process.env.WHATSAPP_WEBHOOK_URL;
      const results: { webhookStatus?: string } = {};

      if (effectiveWebhook) {
        try {
          const statusMap: Record<string, string> = {
            pending: '⏳ Menunggu Antrean',
            diagnosing: '🔍 Pengecekan & Diagnosa Awal',
            waiting_approval: '📋 Menunggu Persetujuan Biaya',
            repairing: '⚙️ Sedang Dikerjakan / Penggantian Part',
            testing: '🧪 Quality Control & Testing',
            ready_for_pickup: '✅ Selesai & Siap Diambil/Diantar',
            completed: '🎉 Selesai & Unit Telah Diambil',
            cancelled: '❌ Dibatalkan'
          };
          
          const statusText = statusMap[newStatus] || newStatus;

          const waMessage = `🔔 *UPDATE SERVIS - LUTECH PADANG*\n━━━━━━━━━━━━━━━━━━━━\n🎫 *No. Tiket:* ${ticketId}\n👤 *Customer:* ${customerName}\n💻 *Unit:* ${deviceBrand}\n\n🔄 *Status Terbaru:* ${statusText}\n📝 *Catatan Teknisi:* ${progressNote || '-'}\n━━━━━━━━━━━━━━━━━━━━\n_Cek progres real-time & detail resi di website kami._`;

          await fetch(effectiveWebhook, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(webhookToken || process.env.WHATSAPP_API_TOKEN ? { 'Authorization': `Bearer ${webhookToken || process.env.WHATSAPP_API_TOKEN}` } : {})
            },
            body: JSON.stringify({
              message: waMessage,
              ticketId,
              customerPhone,
              customerName,
              newStatus,
              timestamp: new Date().toISOString()
            })
          });

          addNotificationLog({
            ticketId,
            channel: 'webhook',
            recipient: effectiveWebhook,
            status: 'sent',
            details: `Update status ${newStatus} WA Webhook dikirim ke ${effectiveWebhook}`,
          });
          results.webhookStatus = 'sent';
        } catch (we: any) {
          console.error('Failed to trigger WhatsApp webhook on update:', we);
          addNotificationLog({
            ticketId,
            channel: 'webhook',
            recipient: effectiveWebhook,
            status: 'failed',
            details: `Webhook WA error: ${we.message}`,
          });
          results.webhookStatus = 'failed';
        }
      }

      res.json({
        success: true,
        ticketId,
        results,
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      console.error('Error handling ticket update notification:', error);
      res.status(500).json({ error: error.message || 'Failed to process notification' });
    }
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

  
  // Xendit Create Invoice Endpoint
  app.post('/api/xendit/invoice', async (req, res) => {
    try {
      const { ticketId, amount, customerName, customerEmail } = req.body;
      const apiKey = process.env.XENDIT_API_KEY;

      if (!apiKey) {
        return res.status(500).json({ error: 'XENDIT_API_KEY is not configured on the server.' });
      }

      const encodedKey = Buffer.from(apiKey + ':').toString('base64');

      const response = await fetch('https://api.xendit.co/v2/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${encodedKey}`
        },
        body: JSON.stringify({
          external_id: `INV-${ticketId}-${Date.now()}`,
          amount: amount,
          payer_email: customerEmail || 'customer@lutechpadang.com',
          description: `Pembayaran Servis LUTECH Padang - Tiket ${ticketId}`,
          customer: {
            given_names: customerName || 'Pelanggan LUTECH'
          },
          success_redirect_url: `${process.env.APP_URL || 'http://localhost:3000'}/`,
          failure_redirect_url: `${process.env.APP_URL || 'http://localhost:3000'}/`
        })
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Gagal membuat invoice Xendit');
      }

      res.json({
        success: true,
        invoiceUrl: data.invoice_url,
        invoiceId: data.id
      });
    } catch (error: any) {
      console.error('Xendit Error:', error);
      res.status(500).json({ error: error.message || 'Internal server error saat menghubungi Xendit' });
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
    console.log(`LUTECH Padang server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});


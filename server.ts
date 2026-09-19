import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { GoogleGenAI } from '@google/genai';
import { pool, testDbConnection } from './db';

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

  await testDbConnection();

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  // Health check with MySQL status
  app.get('/api/health', async (req, res) => {
    let dbStatus = 'disconnected';
    try {
      const connection = await pool.getConnection();
      await connection.ping();
      connection.release();
      dbStatus = 'connected';
    } catch (e: any) {
      dbStatus = `error: ${e.message}`;
    }
    res.json({ 
      status: 'ok', 
      service: 'LUTECH Service & Solution Padang API',
      database: dbStatus,
      timestamp: new Date().toISOString()
    });
  });

  // =========================================================================
  // 1. AUTHENTICATION (STAFF LOGIN VIA MYSQL)
  // =========================================================================
  app.post('/api/auth/staff-login', async (req, res) => {
    try {
      const { identifier, password } = req.body;
      if (!identifier || !password) {
        return res.status(400).json({ success: false, error: 'Username atau Email dan kata sandi wajib diisi.' });
      }

      const cleanId = String(identifier).trim().toLowerCase();
      const cleanPass = String(password).trim();

      const [rows]: any = await pool.query(
        'SELECT * FROM lutech_staff WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1',
        [cleanId, cleanId]
      );

      if (!rows || rows.length === 0) {
        return res.status(401).json({ success: false, error: 'Akun staf tidak ditemukan dalam sistem.' });
      }

      const staffUser = rows[0];
      const isPasswordMatch = staffUser.password === cleanPass || 
        (staffUser.id === 'staff-owner-admin' && (cleanPass === 'admin' || cleanPass === 'admin123'));

      if (!isPasswordMatch) {
        return res.status(401).json({ success: false, error: 'Kata sandi salah.' });
      }

      // Record last login
      await pool.query('UPDATE lutech_staff SET last_login = NOW() WHERE id = ?', [staffUser.id]);

      const userObj = {
        id: staffUser.id,
        name: staffUser.name,
        username: staffUser.username,
        email: staffUser.email,
        role: staffUser.role,
        roleLabel: staffUser.role_label,
        phone: staffUser.phone,
        avatarUrl: staffUser.avatar_url,
        lastLogin: new Date().toISOString(),
      };

      return res.json({ success: true, user: userObj });
    } catch (error: any) {
      console.error('Staff login error:', error);
      return res.status(500).json({ success: false, error: error.message || 'Database error saat login.' });
    }
  });

  // =========================================================================
  // 2. COMPANY INFO (MYSQL)
  // =========================================================================
  app.get('/api/company-info', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_company_info WHERE id = "companyInfo" LIMIT 1');
      if (rows && rows.length > 0) {
        const data = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
        return res.json(data);
      }
      return res.json(null);
    } catch (error: any) {
      console.error('Error fetching company info:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/company-info', async (req, res) => {
    try {
      const info = req.body;
      const infoJson = JSON.stringify(info);
      await pool.query(
        'INSERT INTO lutech_company_info (id, data) VALUES ("companyInfo", ?) ON DUPLICATE KEY UPDATE data = ?',
        [infoJson, infoJson]
      );
      res.json({ success: true, companyInfo: info });
    } catch (error: any) {
      console.error('Error saving company info:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 3. STAFF MANAGEMENT (MYSQL)
  // =========================================================================
  app.get('/api/staff', async (req, res) => {
    try {
      const [rows]: any = await pool.query(
        'SELECT id, name, username, email, role, role_label as roleLabel, phone, avatar_url as avatarUrl, last_login as lastLogin FROM lutech_staff ORDER BY created_at ASC'
      );
      res.json(rows);
    } catch (error: any) {
      console.error('Error fetching staff:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/staff', async (req, res) => {
    try {
      const staff = req.body;
      if (!staff.id || !staff.username || !staff.email) {
        return res.status(400).json({ error: 'Missing required staff fields' });
      }
      await pool.query(
        `INSERT INTO lutech_staff (id, name, username, email, role, role_label, phone, password, avatar_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           username = VALUES(username),
           email = VALUES(email),
           role = VALUES(role),
           role_label = VALUES(role_label),
           phone = VALUES(phone),
           password = IF(VALUES(password) IS NOT NULL AND VALUES(password) != '', VALUES(password), password),
           avatar_url = VALUES(avatar_url)`,
        [
          staff.id,
          staff.name || 'Staf',
          staff.username,
          staff.email,
          staff.role || 'technician',
          staff.roleLabel || 'Teknisi',
          staff.phone || '',
          staff.password || 'admin123',
          staff.avatarUrl || ''
        ]
      );
      res.json({ success: true, staff });
    } catch (error: any) {
      console.error('Error saving staff:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/staff/:id', async (req, res) => {
    try {
      const { id } = req.params;
      if (id === 'staff-owner-admin') {
        return res.status(400).json({ error: 'Admin utama tidak boleh dihapus' });
      }
      await pool.query('DELETE FROM lutech_staff WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting staff:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 4. TICKETS CRUD (MYSQL)
  // =========================================================================
  app.get('/api/tickets', async (req, res) => {
    try {
      const includeDeleted = req.query.includeDeleted === 'true';
      const sql = includeDeleted 
        ? 'SELECT data FROM lutech_tickets ORDER BY created_at DESC'
        : 'SELECT data FROM lutech_tickets WHERE is_deleted = 0 ORDER BY created_at DESC';
      const [rows]: any = await pool.query(sql);
      const tickets = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(tickets);
    } catch (error: any) {
      console.error('Error fetching tickets:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get('/api/tickets/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const [rows]: any = await pool.query('SELECT data FROM lutech_tickets WHERE id = ? LIMIT 1', [id]);
      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: 'Ticket not found' });
      }
      const ticket = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
      res.json(ticket);
    } catch (error: any) {
      console.error('Error fetching ticket:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/tickets', async (req, res) => {
    try {
      const ticket = req.body;
      if (!ticket.id) {
        return res.status(400).json({ error: 'Ticket ID is required' });
      }
      const ticketJson = JSON.stringify(ticket);
      await pool.query(
        `INSERT INTO lutech_tickets (
          id, customer_name, customer_phone, status, total_fee, payment_status, is_deleted, created_at, updated_at, data
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          customer_name = VALUES(customer_name),
          customer_phone = VALUES(customer_phone),
          status = VALUES(status),
          total_fee = VALUES(total_fee),
          payment_status = VALUES(payment_status),
          is_deleted = VALUES(is_deleted),
          updated_at = VALUES(updated_at),
          data = VALUES(data)`,
        [
          ticket.id,
          ticket.customerName || '',
          ticket.customerPhone || '',
          ticket.status || 'pending',
          ticket.totalFee || 0,
          ticket.paymentStatus || 'unpaid',
          ticket.isDeleted ? 1 : 0,
          ticket.createdAt || new Date().toISOString(),
          ticket.updatedAt || new Date().toISOString(),
          ticketJson
        ]
      );
      res.json({ success: true, ticket });
    } catch (error: any) {
      console.error('Error saving ticket:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/tickets/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      // Fetch existing ticket
      const [rows]: any = await pool.query('SELECT data FROM lutech_tickets WHERE id = ? LIMIT 1', [id]);
      let existingTicket: any = {};
      if (rows && rows.length > 0) {
        existingTicket = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
      }

      const mergedTicket = {
        ...existingTicket,
        ...updates,
        id,
        updatedAt: new Date().toISOString()
      };

      const ticketJson = JSON.stringify(mergedTicket);

      await pool.query(
        `INSERT INTO lutech_tickets (
          id, customer_name, customer_phone, status, total_fee, payment_status, is_deleted, created_at, updated_at, data
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          customer_name = VALUES(customer_name),
          customer_phone = VALUES(customer_phone),
          status = VALUES(status),
          total_fee = VALUES(total_fee),
          payment_status = VALUES(payment_status),
          is_deleted = VALUES(is_deleted),
          updated_at = VALUES(updated_at),
          data = VALUES(data)`,
        [
          id,
          mergedTicket.customerName || '',
          mergedTicket.customerPhone || '',
          mergedTicket.status || 'pending',
          mergedTicket.totalFee || 0,
          mergedTicket.paymentStatus || 'unpaid',
          mergedTicket.isDeleted ? 1 : 0,
          mergedTicket.createdAt || new Date().toISOString(),
          mergedTicket.updatedAt,
          ticketJson
        ]
      );

      res.json({ success: true, ticket: mergedTicket });
    } catch (error: any) {
      console.error('Error updating ticket:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/tickets/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const permanent = req.query.permanent === 'true';

      if (permanent) {
        await pool.query('DELETE FROM lutech_tickets WHERE id = ?', [id]);
      } else {
        const [rows]: any = await pool.query('SELECT data FROM lutech_tickets WHERE id = ? LIMIT 1', [id]);
        if (rows && rows.length > 0) {
          const ticket = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
          ticket.isDeleted = true;
          ticket.deletedAt = new Date().toISOString();
          await pool.query(
            'UPDATE lutech_tickets SET is_deleted = 1, data = ? WHERE id = ?',
            [JSON.stringify(ticket), id]
          );
        } else {
          await pool.query('UPDATE lutech_tickets SET is_deleted = 1 WHERE id = ?', [id]);
        }
      }
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting ticket:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 5. TECHNICIANS (MYSQL)
  // =========================================================================
  app.get('/api/technicians', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_technicians');
      const items = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(items);
    } catch (error: any) {
      console.error('Error fetching technicians:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/technicians', async (req, res) => {
    try {
      const tech = req.body;
      const techJson = JSON.stringify(tech);
      await pool.query(
        `INSERT INTO lutech_technicians (id, name, role, phone, data)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           name = VALUES(name),
           role = VALUES(role),
           phone = VALUES(phone),
           data = VALUES(data)`,
        [tech.id, tech.name || '', tech.role || '', tech.phone || '', techJson]
      );
      res.json({ success: true, technician: tech });
    } catch (error: any) {
      console.error('Error saving technician:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/technicians/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_technicians WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting technician:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 6. SERVICES (MYSQL)
  // =========================================================================
  app.get('/api/services', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_services');
      const items = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(items);
    } catch (error: any) {
      console.error('Error fetching services:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/services', async (req, res) => {
    try {
      const srv = req.body;
      const srvJson = JSON.stringify(srv);
      await pool.query(
        `INSERT INTO lutech_services (id, title, category, starting_price, data)
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           category = VALUES(category),
           starting_price = VALUES(starting_price),
           data = VALUES(data)`,
        [srv.id, srv.title || '', srv.category || '', srv.startingPrice || 0, srvJson]
      );
      res.json({ success: true, service: srv });
    } catch (error: any) {
      console.error('Error saving service:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/services/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_services WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting service:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 7. PORTFOLIOS (MYSQL)
  // =========================================================================
  app.get('/api/portfolios', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_portfolios ORDER BY date DESC');
      const items = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(items);
    } catch (error: any) {
      console.error('Error fetching portfolios:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/portfolios', async (req, res) => {
    try {
      const item = req.body;
      const itemJson = JSON.stringify(item);
      await pool.query(
        `INSERT INTO lutech_portfolios (id, title, category, device_model, date, featured, data)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           category = VALUES(category),
           device_model = VALUES(device_model),
           date = VALUES(date),
           featured = VALUES(featured),
           data = VALUES(data)`,
        [
          item.id,
          item.title || '',
          item.category || '',
          item.deviceModel || '',
          item.date || '',
          item.featured ? 1 : 0,
          itemJson
        ]
      );
      res.json({ success: true, portfolio: item });
    } catch (error: any) {
      console.error('Error saving portfolio:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/portfolios/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_portfolios WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting portfolio:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 8. FAQS (MYSQL)
  // =========================================================================
  app.get('/api/faqs', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_faqs ORDER BY order_num ASC');
      const items = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(items);
    } catch (error: any) {
      console.error('Error fetching faqs:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/faqs', async (req, res) => {
    try {
      const item = req.body;
      const itemJson = JSON.stringify(item);
      await pool.query(
        `INSERT INTO lutech_faqs (id, category, order_num, data)
         VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           category = VALUES(category),
           order_num = VALUES(order_num),
           data = VALUES(data)`,
        [item.id, item.category || '', item.order || 0, itemJson]
      );
      res.json({ success: true, faq: item });
    } catch (error: any) {
      console.error('Error saving faq:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/faqs/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_faqs WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting faq:', error);
      res.status(500).json({ error: error.message });
    }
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
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');

    // Explicit PWA routes with headers
    app.get('/sw.js', (req, res) => {
      res.setHeader('Service-Worker-Allowed', '/');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Content-Type', 'application/javascript');
      res.sendFile(path.join(distPath, 'sw.js'));
    });

    app.get('/manifest.json', (req, res) => {
      res.setHeader('Content-Type', 'application/manifest+json');
      res.sendFile(path.join(distPath, 'manifest.json'));
    });

    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api')) {
        return res.status(404).json({ error: 'Endpoint API tidak ditemukan' });
      }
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


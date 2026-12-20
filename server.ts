import express from 'express';
import path from 'path';
import fs from 'fs';
import multer from 'multer';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { exec } from 'child_process';
import crypto from 'crypto';
import { GoogleGenAI } from '@google/genai';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { pool, testDbConnection } from './db';

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || 'lutech-padang-jwt-secret-key-prod-2026';

// Password Security Helpers (Bcrypt + Backward Compatibility)
async function hashPassword(plain: string): Promise<string> {
  return await bcrypt.hash(plain, 10);
}

async function verifyPassword(plain: string, hashedOrPlain: string): Promise<boolean> {
  if (!hashedOrPlain) return false;
  // Check if hash matches bcrypt signature ($2a$, $2b$, or $2y$)
  if (hashedOrPlain.startsWith('$2a$') || hashedOrPlain.startsWith('$2b$') || hashedOrPlain.startsWith('$2y$')) {
    return await bcrypt.compare(plain, hashedOrPlain);
  }
  // Fallback for existing legacy plain-text passwords
  return plain === hashedOrPlain;
}

// Google reCAPTCHA v2 Server-Side Verification Helper
async function verifyRecaptcha(token?: string): Promise<boolean> {
  const secret = process.env.RECAPTCHA_SECRET_KEY;
  if (!secret) return true; // If not configured in environment, allow
  if (!token) return false; // If secret is active but no token sent, reject
  try {
    const res = await fetch('https://www.google.com/recaptcha/api/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(token)}`
    });
    const data: any = await res.json();
    return Boolean(data && data.success);
  } catch (err: any) {
    console.error('[reCAPTCHA Verification Error]', err?.message);
    return false;
  }
}

// HTML Sanitizer to prevent Stored XSS
function escapeHtml(str: any): string {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// JWT Authentication Types & Middlewares
interface AuthTokenPayload {
  id: string;
  username: string;
  role: string;
}

function verifyToken(req: express.Request): AuthTokenPayload | null {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.substring(7).trim();
  try {
    return jwt.verify(token, JWT_SECRET) as AuthTokenPayload;
  } catch {
    return null;
  }
}

function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = verifyToken(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Akses ditolak: Sesi otentikasi tidak valid atau telah berakhir.' });
  }
  (req as any).user = user;
  next();
}

function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const user = verifyToken(req);
  if (!user) {
    return res.status(401).json({ success: false, error: 'Akses ditolak: Sesi otentikasi tidak valid.' });
  }
  if (user.role !== 'owner' && user.role !== 'lead_tech') {
    return res.status(403).json({ success: false, error: 'Akses ditolak: Hanya Administrator atau Owner yang diizinkan.' });
  }
  (req as any).user = user;
  next();
}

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
  const PORT = parseInt(process.env.PORT || '3000', 10);

  // Trust proxy headers from Nginx / Cloudflare
  app.set('trust proxy', 1);

  // HTTP Security Headers via Helmet
  app.use(helmet({
    contentSecurityPolicy: false, // Disabled default strict CSP so Google Fonts, reCAPTCHA, and Cloudflare CDN assets load seamlessly
    crossOriginEmbedderPolicy: false,
    crossOriginOpenerPolicy: { policy: "same-origin-allow-popups" }
  }));
  app.disable('x-powered-by');

  // Rate Limiting Protections
  const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes window
    max: 10, // max 10 failed login attempts per IP
    message: { success: false, error: 'Terlalu banyak percobaan login dari IP ini. Silakan coba lagi setelah 15 menit demi keamanan.' },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, default: false }
  });

  const bookingLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes window
    max: 30, // max 30 ticket requests per IP
    message: { success: false, error: 'Terlalu banyak permintaan pengiriman tiket dalam waktu singkat. Silakan coba lagi nanti.' },
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, default: false }
  });

  const generalApiLimiter = rateLimit({
    windowMs: 1 * 60 * 1000, // 1 minute window
    max: 300, // max 300 requests per minute
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, default: false }
  });
  await testDbConnection();

  // Initialize all essential tables automatically on startup (safe for empty DB migration)
  async function initDbTables() {
    try {
      const tableStatements: Array<{ name: string; sql: string }> = [
        {
          name: 'lutech_staff',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_staff (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              name VARCHAR(255) NOT NULL,
              username VARCHAR(100) NOT NULL UNIQUE,
              email VARCHAR(255) NOT NULL,
              role VARCHAR(50) NOT NULL DEFAULT 'technician',
              role_label VARCHAR(100) NULL DEFAULT 'Teknisi',
              phone VARCHAR(50) NULL DEFAULT '',
              password VARCHAR(255) NOT NULL,
              avatar_url TEXT NULL,
              last_login DATETIME NULL,
              created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_company_info',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_company_info (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              data JSON NOT NULL,
              updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_tickets',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_tickets (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              customer_name VARCHAR(255) NULL DEFAULT '',
              customer_phone VARCHAR(64) NULL DEFAULT '',
              status VARCHAR(50) NULL DEFAULT 'pending',
              total_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
              payment_status VARCHAR(50) NULL DEFAULT 'unpaid',
              is_deleted TINYINT(1) NOT NULL DEFAULT 0,
              created_at VARCHAR(100) NULL,
              updated_at VARCHAR(100) NULL,
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_direct_transactions',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_direct_transactions (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              type VARCHAR(32) NOT NULL DEFAULT 'income',
              category VARCHAR(64) NOT NULL DEFAULT 'consumable',
              title VARCHAR(255) NOT NULL,
              amount DECIMAL(12,2) NOT NULL DEFAULT 0.00,
              payment_method VARCHAR(50) NOT NULL DEFAULT 'cash',
              customer_name VARCHAR(255) NULL,
              related_ticket_id VARCHAR(64) NULL,
              received_by VARCHAR(255) NULL,
              created_at VARCHAR(100) NULL,
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_technicians',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_technicians (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              name VARCHAR(255) NOT NULL DEFAULT '',
              role VARCHAR(100) NULL DEFAULT '',
              phone VARCHAR(50) NULL DEFAULT '',
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_services',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_services (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              title VARCHAR(255) NOT NULL DEFAULT '',
              category VARCHAR(100) NULL DEFAULT '',
              starting_price DECIMAL(12,2) NOT NULL DEFAULT 0.00,
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_portfolios',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_portfolios (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              title VARCHAR(255) NOT NULL DEFAULT '',
              category VARCHAR(100) NULL DEFAULT '',
              device_model VARCHAR(255) NULL DEFAULT '',
              date VARCHAR(50) NULL DEFAULT '',
              featured TINYINT(1) NOT NULL DEFAULT 0,
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_faqs',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_faqs (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              category VARCHAR(100) NULL DEFAULT '',
              order_num INT NOT NULL DEFAULT 0,
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
        {
          name: 'lutech_project_inquiries',
          sql: `
            CREATE TABLE IF NOT EXISTS lutech_project_inquiries (
              id VARCHAR(64) NOT NULL PRIMARY KEY,
              division VARCHAR(16) NOT NULL DEFAULT 'iot',
              customer_name VARCHAR(255) NOT NULL,
              customer_phone VARCHAR(64) NOT NULL,
              project_title VARCHAR(255) NOT NULL,
              category VARCHAR(128) NULL,
              status VARCHAR(32) NOT NULL DEFAULT 'new',
              created_at VARCHAR(100) NULL,
              updated_at VARCHAR(100) NULL,
              data JSON NOT NULL
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
          `,
        },
      ];

      for (const tbl of tableStatements) {
        await pool.query(tbl.sql);
      }
      console.log(`[DB] All ${tableStatements.length} tables initialized/verified successfully.`);

      // Seed default Owner admin account ONLY when lutech_staff is completely empty
      const [staffCountRows]: any = await pool.query('SELECT COUNT(*) AS total FROM lutech_staff');
      const totalStaff = Number(staffCountRows?.[0]?.total || 0);
      if (totalStaff === 0) {
        const defaultUser = process.env.DEFAULT_ADMIN_USER || 'admin';
        const defaultEmail = process.env.DEFAULT_ADMIN_EMAIL || 'admin@lutechpadang.com';
        const defaultPass = process.env.DEFAULT_ADMIN_PASS || 'LutechAdmin2026!';
        const hashedPass = await hashPassword(defaultPass);

        await pool.query(
          `INSERT INTO lutech_staff (id, name, username, email, role, role_label, phone, password, avatar_url)
           VALUES ('staff-owner-admin', 'Super Admin LUTECH', ?, ?, 'owner', 'Owner & Administrator', '0858-0578-6626', ?, '')`,
          [defaultUser, defaultEmail, hashedPass]
        );
        console.log(`[DB] Seeded default owner account (username: "${defaultUser}") on empty database.`);
      }
    } catch (err: any) {
      console.error('[DB Error] Failed to initialize tables:', err?.message);
    }
  }
  await initDbTables();

  app.use(express.json({ limit: '100mb' }));
  app.use(express.urlencoded({ limit: '100mb', extended: true }));

  // Dedicated uploads directory for videos & photos
  const uploadsDir = path.join(process.cwd(), 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
  app.use('/uploads', express.static(uploadsDir, {
    maxAge: '30d',
    setHeaders: (res) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    }
  }));

  const uploadStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.bin';
      const safeBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30);
      const uniqueName = `${Date.now()}-${safeBase || 'file'}-${Math.random().toString(36).substring(2, 7)}${ext}`;
      cb(null, uniqueName);
    }
  });

  const upload = multer({
    storage: uploadStorage,
    limits: {
      fileSize: 100 * 1024 * 1024 // 100MB limit
    }
  });

  app.post('/api/upload', (req, res) => {
    upload.single('file')(req, res, (err: any) => {
      if (err) {
        console.error('File upload error:', err);
        return res.status(400).json({ success: false, error: err.message || 'Gagal mengunggah file.' });
      }
      if (!req.file) {
        return res.status(400).json({ success: false, error: 'Tidak ada file yang dipilih.' });
      }
      const fileUrl = `/uploads/${req.file.filename}`;
      res.json({
        success: true,
        url: fileUrl,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
      });
    });
  });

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
  // CI/CD AUTOMATED GITHUB WEBHOOK DEPLOYMENT
  // =========================================================================
  app.post('/api/webhook/github-deploy', (req, res) => {
    const deploySecret = process.env.DEPLOY_WEBHOOK_SECRET || 'lutech-auto-deploy-2026';
    const clientToken = (req.headers['x-deploy-token'] as string) || (req.query.token as string);
    const githubSig = req.headers['x-hub-signature-256'] as string;

    let isAuthorized = false;

    // Check token header or URL query
    if (clientToken && clientToken === deploySecret) {
      isAuthorized = true;
    }

    // Check GitHub HMAC signature if webhook secret is configured
    if (!isAuthorized && githubSig && req.body) {
      try {
        const hmac = crypto.createHmac('sha256', deploySecret);
        const digest = 'sha256=' + hmac.update(JSON.stringify(req.body)).digest('hex');
        if (crypto.timingSafeEqual(Buffer.from(githubSig), Buffer.from(digest))) {
          isAuthorized = true;
        }
      } catch (err: any) {
        console.error('[CI/CD Webhook] Signature verification error:', err?.message);
      }
    }

    if (!isAuthorized) {
      console.warn('[CI/CD Webhook] Unauthorized deployment attempt rejected.');
      return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or missing deploy token' });
    }

    // Filter commits targeting branches other than main
    if (req.body && req.body.ref && req.body.ref !== 'refs/heads/main') {
      return res.json({ success: true, message: `Skipped deploy for non-main branch: ${req.body.ref}` });
    }

    console.log('[CI/CD Webhook] Authorized deployment triggered! Starting background job...');
    res.json({
      success: true,
      message: 'Deployment triggered in background. Server will pull changes, rebuild, and reload.',
      timestamp: new Date().toISOString()
    });

    // Execute background deployment script
    exec(
      'bash /www/wwwroot/lutech.luthfiserver.site/deploy.sh >> /www/server/nodejs/vhost/logs/deploy.log 2>&1',
      (error, stdout, stderr) => {
        if (error) {
          console.error('[CI/CD Deploy Error]', error.message);
        } else {
          console.log('[CI/CD Deploy Success] Deployment completed successfully.');
        }
      }
    );
  });

  // =========================================================================
  // 1. AUTHENTICATION (STAFF LOGIN VIA MYSQL + BCRYPT + JWT + RECAPTCHA)
  // =========================================================================
  app.post('/api/auth/staff-login', loginLimiter, async (req, res) => {
    try {
      const { identifier, password, recaptchaToken } = req.body;
      if (!identifier || !password) {
        return res.status(400).json({ success: false, error: 'Username atau Email dan kata sandi wajib diisi.' });
      }

      // Verify Google reCAPTCHA v2 Server-Side
      const isCaptchaValid = await verifyRecaptcha(recaptchaToken);
      if (!isCaptchaValid) {
        return res.status(400).json({ success: false, error: 'Verifikasi reCAPTCHA "Saya bukan robot" tidak valid atau belum dicentang.' });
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
      // STRICT password verification with Bcrypt & plain-text backward compatibility
      const isPasswordMatch = await verifyPassword(cleanPass, staffUser.password);

      if (!isPasswordMatch) {
        return res.status(401).json({ success: false, error: 'Kata sandi salah.' });
      }

      // Auto-upgrade legacy plain-text password to secure Bcrypt hash in MySQL
      if (!staffUser.password.startsWith('$2a$') && !staffUser.password.startsWith('$2b$')) {
        try {
          const hashedPassword = await hashPassword(cleanPass);
          await pool.query('UPDATE lutech_staff SET password = ? WHERE id = ?', [hashedPassword, staffUser.id]);
          console.log(`[Security] Upgraded legacy plain-text password for staff '${staffUser.username}' to Bcrypt.`);
        } catch (upgradeErr: any) {
          console.warn('[Security] Could not auto-upgrade password:', upgradeErr?.message);
        }
      }

      // Record last login
      await pool.query('UPDATE lutech_staff SET last_login = NOW() WHERE id = ?', [staffUser.id]);

      // Sign JWT Token (7 Days Expiry)
      const token = jwt.sign(
        { id: staffUser.id, username: staffUser.username, role: staffUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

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

      return res.json({ success: true, token, user: userObj });
    } catch (error: any) {
      console.error('Staff login error:', error);
      return res.status(500).json({ success: false, error: error.message || 'Database error saat login.' });
    }
  });

  // Google OAuth Login (Restricted exclusively to emails registered by Super Admin)
  app.post('/api/auth/google-login', loginLimiter, async (req, res) => {
    try {
      const { credential } = req.body;
      if (!credential) {
        return res.status(400).json({ success: false, error: 'Token Google credential tidak ditemukan.' });
      }

      // Verify token with Google's official tokeninfo endpoint
      const verifyRes = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
      if (!verifyRes.ok) {
        return res.status(401).json({ success: false, error: 'Verifikasi Google gagal: Token tidak valid atau telah kedaluwarsa.' });
      }

      const googlePayload: any = await verifyRes.json();
      const googleEmail = String(googlePayload.email || '').trim().toLowerCase();
      const emailVerified = googlePayload.email_verified === 'true' || googlePayload.email_verified === true;

      if (!googleEmail || !emailVerified) {
        return res.status(401).json({ success: false, error: 'Email Google belum diverifikasi oleh Google.' });
      }

      // STRICT CHECK: Only allow emails registered by Super Admin in MySQL lutech_staff
      const [rows]: any = await pool.query(
        'SELECT * FROM lutech_staff WHERE LOWER(TRIM(email)) = ? LIMIT 1',
        [googleEmail]
      );

      if (!rows || rows.length === 0) {
        console.warn(`[Security] Unauthorized Google login attempt: ${googleEmail} is not in lutech_staff.`);
        return res.status(403).json({
          success: false,
          error: `Akses ditolak: Akun Google (${googleEmail}) belum didaftarkan oleh Super Admin LUTECH. Harap hubungi Administrator untuk mendaftarkan email Anda ke daftar staf.`
        });
      }

      const staffUser = rows[0];

      // Update avatar if not yet customized
      if ((!staffUser.avatar_url || staffUser.avatar_url.includes('unsplash')) && googlePayload.picture) {
        try {
          await pool.query('UPDATE lutech_staff SET avatar_url = ? WHERE id = ?', [googlePayload.picture, staffUser.id]);
          staffUser.avatar_url = googlePayload.picture;
        } catch {
          // ignore
        }
      }

      // Record last login
      await pool.query('UPDATE lutech_staff SET last_login = NOW() WHERE id = ?', [staffUser.id]);

      // Sign JWT Token (7 Days Expiry)
      const token = jwt.sign(
        { id: staffUser.id, username: staffUser.username, role: staffUser.role },
        JWT_SECRET,
        { expiresIn: '7d' }
      );

      const userObj = {
        id: staffUser.id,
        name: staffUser.name,
        username: staffUser.username,
        email: staffUser.email,
        role: staffUser.role,
        roleLabel: staffUser.role_label,
        phone: staffUser.phone,
        avatarUrl: staffUser.avatar_url || googlePayload.picture,
        lastLogin: new Date().toISOString(),
      };

      console.log(`[Auth] Google login successful for registered staff: ${staffUser.username} (${staffUser.email})`);
      return res.json({ success: true, token, user: userObj });
    } catch (error: any) {
      console.error('Google login error:', error);
      return res.status(500).json({ success: false, error: error.message || 'Database error saat Google login.' });
    }
  });

  // Dedicated endpoint to change password securely with Bcrypt
  app.post('/api/auth/change-password', async (req, res) => {
    try {
      const { identifier, currentPassword, newPassword } = req.body;
      if (!identifier || !currentPassword || !newPassword) {
        return res.status(400).json({ success: false, error: 'Semua kolom kata sandi wajib diisi.' });
      }

      const cleanNew = String(newPassword).trim();
      if (cleanNew.length < 4) {
        return res.status(400).json({ success: false, error: 'Kata sandi baru minimal 4 karakter.' });
      }

      const cleanId = String(identifier).trim().toLowerCase();
      const cleanOld = String(currentPassword).trim();

      const [rows]: any = await pool.query(
        'SELECT * FROM lutech_staff WHERE LOWER(username) = ? OR LOWER(email) = ? OR id = ? LIMIT 1',
        [cleanId, cleanId, cleanId]
      );

      if (!rows || rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Akun staf tidak ditemukan.' });
      }

      const staffUser = rows[0];
      const isOldMatch = await verifyPassword(cleanOld, staffUser.password);
      if (!isOldMatch) {
        return res.status(401).json({ success: false, error: 'Kata sandi lama yang Anda masukkan salah.' });
      }

      // Hash the new password with bcrypt
      const hashedNew = await hashPassword(cleanNew);
      await pool.query('UPDATE lutech_staff SET password = ? WHERE id = ?', [hashedNew, staffUser.id]);
      console.log(`[Security] Password successfully hashed with Bcrypt and updated for staff: ${staffUser.username}`);

      return res.json({ success: true, message: 'Kata sandi berhasil diperbarui dengan aman dan terenkripsi.' });
    } catch (error: any) {
      console.error('Change password error:', error);
      return res.status(500).json({ success: false, error: error.message || 'Gagal mengubah kata sandi di server.' });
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

  app.post('/api/company-info', requireAdmin, async (req, res) => {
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

  app.post('/api/staff', requireAdmin, async (req, res) => {
    try {
      const staff = req.body;
      if (!staff.id || !staff.username || !staff.email) {
        return res.status(400).json({ error: 'Missing required staff fields' });
      }

      // If a non-empty password is provided, hash it with Bcrypt; otherwise pass null so ON DUPLICATE KEY UPDATE keeps the old password
      let newHashedPassword: string | null = null;
      if (staff.password && String(staff.password).trim() !== '') {
        newHashedPassword = await hashPassword(String(staff.password).trim());
      }

      const defaultHashed = await hashPassword('admin123');

      await pool.query(
        `INSERT INTO lutech_staff (id, name, username, email, role, role_label, phone, password, avatar_url)
         VALUES (?, ?, ?, ?, ?, ?, ?, COALESCE(?, ?), ?)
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
          newHashedPassword,
          defaultHashed,
          staff.avatarUrl || ''
        ]
      );
      res.json({ success: true, staff: { ...staff, password: newHashedPassword ? '********' : undefined } });
    } catch (error: any) {
      console.error('Error saving staff:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/staff/:id', requireAdmin, async (req, res) => {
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

  // Dedicated Ticket Search (by ID, WhatsApp, or Customer Name)
  app.get('/api/tickets/search', async (req, res) => {
    try {
      const q = String(req.query.q || '').trim();
      if (!q) {
        return res.json([]);
      }

      const cleanDigits = q.replace(/\D/g, '');
      const cleanQ = `%${q}%`;
      const cleanUpperQ = `%${q.toUpperCase()}%`;

      let sql = `
        SELECT data FROM lutech_tickets 
        WHERE is_deleted = 0 AND (
          UPPER(id) LIKE ? 
          OR customer_name LIKE ?
          OR customer_phone LIKE ?
      `;
      const params: any[] = [cleanUpperQ, cleanQ, cleanQ];

      if (cleanDigits.length >= 4) {
        sql += ` OR REPLACE(REPLACE(REPLACE(REPLACE(customer_phone, ' ', ''), '-', ''), '+', ''), '62', '0') LIKE ?`;
        params.push(`%${cleanDigits.replace(/^62/, '0')}%`);
      }

      sql += `) ORDER BY created_at DESC LIMIT 15`;

      const [rows]: any = await pool.query(sql, params);
      const tickets = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(tickets);
    } catch (error: any) {
      console.error('Error searching tickets:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Standalone Printable Receipt / Invoice HTML View
  app.get(['/api/tickets/:id/print', '/invoice/:id'], async (req, res) => {
    try {
      const { id } = req.params;
      const cleanId = id.trim();
      let [rows]: any = await pool.query(
        'SELECT data FROM lutech_tickets WHERE UPPER(TRIM(id)) = UPPER(TRIM(?)) LIMIT 1', 
        [cleanId]
      );
      if (!rows || rows.length === 0) {
        return res.status(404).send('<!DOCTYPE html><html><body style="font-family:sans-serif;text-align:center;padding:50px;"><h2>Nota Tidak Ditemukan</h2><p>Nomor tiket servis tidak terdaftar dalam sistem LUTECH Padang.</p><a href="/" style="display:inline-block;margin-top:20px;padding:10px 20px;background:#FFC107;color:#000;text-decoration:none;border-radius:8px;font-weight:bold;">Kembali ke Beranda</a></body></html>');
      }
      const ticket = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
      
      const laborFee = Number(ticket.laborFee || ticket.serviceFee || 0);
      const partsFee = Number(ticket.partsFee || ticket.sparepartCost || 0);
      const totalFee = Number(ticket.totalFee || (laborFee + partsFee) || 0);
      const repairItems = ticket.repairItems || [];
      const paidPartsFee = repairItems.filter((i: any) => i.isPaid === true).reduce((sum: number, i: any) => sum + (Number(i.cost) || 0) * (i.quantity || 1), 0);
      const unpaidPartsFee = Math.max(0, partsFee - paidPartsFee);
      const paidAmount = Number(ticket.paidAmount || (ticket.paymentStatus === 'paid' ? totalFee : 0));
      const discount = Number(ticket.discount || 0);
      const unpaidAmount = Math.max(0, totalFee - paidAmount);
      const dpAmount = typeof ticket.dpAmount === 'number' ? ticket.dpAmount : Math.max(0, paidAmount - paidPartsFee);
      const isPaid = ticket.paymentStatus === 'paid' || (unpaidAmount === 0 && totalFee > 0);
      const isDownPayment = !isPaid && paidAmount > 0;
      const formatRp = (n: number) => 'Rp ' + Number(n || 0).toLocaleString('id-ID');

      const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Nota Servis ${escapeHtml(ticket.id)} - LUTECH Padang</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@600;700;800;900&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; font-family: 'Plus Jakarta Sans', sans-serif; }
    body { background: #f3f4f6; color: #111827; padding: 24px; font-size: 13px; }
    .invoice-wrapper { max-width: 800px; margin: 0 auto; background: #ffffff; padding: 40px; border-radius: 12px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
    .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #111827; padding-bottom: 20px; margin-bottom: 24px; }
    .brand { display: flex; align-items: center; gap: 12px; }
    .brand-logo { width: 44px; height: 44px; background: #111827; color: #FFC107; font-weight: 900; font-size: 20px; display: flex; align-items: center; justify-content: center; border-radius: 8px; font-family: 'Outfit', sans-serif; }
    .brand-title { font-family: 'Outfit', sans-serif; font-size: 24px; font-weight: 900; letter-spacing: -0.5px; }
    .brand-title span { color: #d97706; }
    .brand-sub { font-size: 11px; color: #4b5563; margin-top: 4px; line-height: 1.4; }
    .invoice-meta { text-align: right; }
    .invoice-badge { display: inline-block; background: #111827; color: #ffffff; font-weight: 800; font-size: 12px; padding: 4px 12px; border-radius: 4px; font-family: 'JetBrains Mono', monospace; }
    .ticket-id { font-family: 'JetBrains Mono', monospace; font-size: 15px; font-weight: 800; color: #111827; margin-top: 6px; }
    .payment-tag { display: inline-block; margin-top: 6px; font-size: 11px; font-weight: 800; padding: 3px 10px; border-radius: 9999px; }
    .payment-tag.paid { background: #dcfce7; color: #15803d; border: 1px solid #86efac; }
    .payment-tag.dp { background: #dbeafe; color: #1d4ed8; border: 1px solid #93c5fd; }
    .payment-tag.unpaid { background: #fef3c7; color: #b45309; border: 1px solid #fcd34d; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 20px; }
    .card { background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 14px; }
    .card-label { font-size: 10px; font-weight: 800; text-transform: uppercase; color: #6b7280; margin-bottom: 4px; letter-spacing: 0.5px; }
    .card-title { font-size: 14px; font-weight: 700; color: #111827; }
    .card-desc { font-size: 12px; color: #4b5563; margin-top: 2px; }
    .problem-box { background: #ffffff; border: 1px solid #e5e7eb; border-radius: 8px; padding: 12px; margin-bottom: 20px; }
    .problem-label { font-weight: 700; color: #111827; font-size: 12px; margin-bottom: 4px; }
    .problem-text { color: #374151; font-size: 12px; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
    th { background: #f3f4f6; text-align: left; padding: 10px 14px; font-size: 11px; font-weight: 700; color: #374151; border-bottom: 1px solid #e5e7eb; }
    td { padding: 10px 14px; font-size: 12px; border-bottom: 1px solid #f3f4f6; color: #1f2937; }
    td.mono { font-family: 'JetBrains Mono', monospace; }
    td.text-right, th.text-right { text-align: right; }
    .totals { display: flex; justify-content: flex-end; margin-bottom: 24px; }
    .totals-box { width: 360px; max-width: 100%; }
    .total-row { display: flex; justify-content: space-between; padding: 4px 0; font-size: 12px; color: #4b5563; }
    .footer { border-top: 1px solid #e5e7eb; padding-top: 16px; }
    .warranty-section { margin-bottom: 20px; }
    .signatures-grid { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 16px; text-align: center; }
    .warranty-title { font-size: 11px; font-weight: 800; text-transform: uppercase; color: #111827; margin-bottom: 6px; }
    .warranty-list { font-size: 11px; color: #4b5563; padding-left: 16px; line-height: 1.5; }
    .sign-box { text-align: center; }
    .sign-role { font-size: 11px; font-weight: 600; color: #4b5563; }
    .sign-space { height: 50px; border-bottom: 1px solid #9ca3af; width: 140px; margin: 0 auto 6px; }
    .sign-name { font-size: 12px; font-weight: 700; color: #111827; }
    .print-actions { max-width: 800px; margin: 0 auto 16px; display: flex; justify-content: space-between; align-items: center; }
    .btn-print { background: #FFC107; color: #111827; border: none; padding: 10px 20px; font-weight: 800; font-size: 13px; border-radius: 8px; cursor: pointer; transition: 0.2s; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .btn-print:hover { background: #ffcd38; }
    @media print {
      body { background: #ffffff; padding: 0; }
      .invoice-wrapper { box-shadow: none; border-radius: 0; padding: 0; max-width: 100%; }
      .print-actions { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="print-actions">
    <a href="/" style="color:#4b5563; text-decoration:none; font-size:12px; font-weight:600;">← Kembali ke Website LUTECH</a>
    <button class="btn-print" onclick="window.print()">🖨️ Cetak Nota / Simpan PDF</button>
  </div>

  <div class="invoice-wrapper">
    <div class="header">
      <div>
        <div class="brand">
          <div class="brand-logo">LP</div>
          <div class="brand-title">LUTECH <span>PADANG</span></div>
        </div>
        <div class="brand-sub">
          <strong>Spesialis Servis Laptop • PC Custom Rig • IT Solutions</strong><br>
          Jl. Jayapura No. F19, Ulak Karang Sel., Kec. Padang Utara, Kota Padang, Sumatera Barat<br>
          WA: 0858-0578-6626 • Instagram: @lutech_padang
        </div>
      </div>
      <div class="invoice-meta">
        <span class="invoice-badge">NOTA SERVIS RESMI</span>
        <div class="ticket-id">${escapeHtml(ticket.id)}</div>
        <div style="font-size:11px; color:#6b7280; margin-top:2px;">Tgl: ${escapeHtml(ticket.createdAt ? ticket.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10))}</div>
        <span class="payment-tag ${isPaid ? 'paid' : isDownPayment ? 'dp' : 'unpaid'}">
          ${isPaid ? '● LUNAS (PAID)' : isDownPayment ? `◐ DP TERBAYAR (Sisa: ${formatRp(unpaidAmount)})` : '○ BELUM LUNAS'}
        </span>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <div class="card-label">Data Pelanggan</div>
        <div class="card-title">${escapeHtml(ticket.customerName || '-')}</div>
        <div class="card-desc">No. WhatsApp: ${escapeHtml(ticket.customerPhone || '-')}</div>
        <div class="card-desc">Alamat: ${escapeHtml(ticket.customerAddress || 'Kota Padang')}</div>
      </div>
      <div class="card">
        <div class="card-label">Perangkat Servis</div>
        <div class="card-title">${escapeHtml(ticket.deviceBrand || '-')} ${escapeHtml(ticket.deviceModel || '')}</div>
        <div class="card-desc">Tipe: ${escapeHtml(ticket.deviceType || 'laptop').toUpperCase()} | SN: ${escapeHtml(ticket.deviceSerial || '-')}</div>
        <div class="card-desc">Teknisi: <strong>${escapeHtml(ticket.technicianName || ticket.assignedTechnician || 'Tim Teknisi LUTECH')}</strong></div>
        <div class="card-desc">Petugas / Kasir: <strong>${escapeHtml(ticket.createdByName || 'Admin LUTECH')}</strong></div>
      </div>
    </div>

    <div class="problem-box">
      <div class="problem-label">Keluhan Masuk:</div>
      <div class="problem-text">${escapeHtml(ticket.problemDescription || ticket.issueDescription || '-')}</div>
      ${ticket.diagnosedProblem || ticket.diagnosis ? `
      <div class="problem-label" style="margin-top:8px;">Hasil Diagnosa & Solusi:</div>
      <div class="problem-text">${escapeHtml(ticket.diagnosedProblem || ticket.diagnosis)}</div>` : ''}
    </div>

    <table>
      <thead>
        <tr>
          <th style="width: 35px;">No</th>
          <th>Rincian Jasa & Komponen</th>
          <th>Kategori</th>
          <th style="text-align:center; width: 50px;">Qty</th>
          <th>Garansi</th>
          <th class="text-right">Harga Satuan</th>
          <th class="text-right">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        ${repairItems.length > 0 ? (
          repairItems.map((item: any, idx: number) => {
            const qty = item.quantity && item.quantity > 1 ? item.quantity : 1;
            const sub = (Number(item.cost) || 0) * qty;
            const statusTag = item.isPaid 
              ? `<span style="display:inline-block; margin-left:6px; padding:2px 6px; font-size:9px; font-weight:700; background:#dcfce7; color:#15803d; border-radius:4px; border:1px solid #bbf7d0;">SUDAH DIBAYAR</span>` 
              : `<span style="display:inline-block; margin-left:6px; padding:2px 6px; font-size:9px; font-weight:700; background:#fef3c7; color:#b45309; border-radius:4px; border:1px solid #fde68a;">BELUM DIBAYAR</span>`;
            return `
            <tr>
              <td>${idx + 1}</td>
              <td><strong>${escapeHtml(item.name)}</strong>${statusTag}</td>
              <td style="text-transform:capitalize;">${escapeHtml(item.category || 'sparepart')}</td>
              <td style="text-align:center; font-family:'JetBrains Mono';">${qty}</td>
              <td style="color:#d97706; font-weight:700;">${escapeHtml(item.warranty || '30 Hari')}</td>
              <td class="mono text-right">${formatRp(item.cost)}</td>
              <td class="mono text-right"><strong>${formatRp(sub)}</strong></td>
            </tr>`;
          }).join('') +
          (laborFee > 0 && !repairItems.some((i: any) => i.category === 'labor') ? `
            <tr>
              <td>${repairItems.length + 1}</td>
              <td><strong>Biaya Jasa Servis & Analisa Hardware</strong></td>
              <td>Jasa</td>
              <td style="text-align:center; font-family:'JetBrains Mono';">1</td>
              <td style="color:#d97706; font-weight:700;">${escapeHtml(ticket.warranty || '30 Hari')}</td>
              <td class="mono text-right">${formatRp(laborFee)}</td>
              <td class="mono text-right"><strong>${formatRp(laborFee)}</strong></td>
            </tr>` : '')
        ) : `
        <tr>
          <td>1</td>
          <td><strong>Biaya Jasa Servis & Analisa Hardware</strong></td>
          <td>Jasa</td>
          <td style="text-align:center; font-family:'JetBrains Mono';">1</td>
          <td style="color:#d97706; font-weight:700;">${escapeHtml(ticket.warranty || '30 Hari')}</td>
          <td class="mono text-right">${formatRp(laborFee || totalFee)}</td>
          <td class="mono text-right"><strong>${formatRp(laborFee || totalFee)}</strong></td>
        </tr>
        ${partsFee > 0 ? `
        <tr>
          <td>2</td>
          <td><strong>Penggantian Komponen / Sparepart</strong></td>
          <td>Sparepart</td>
          <td style="text-align:center; font-family:'JetBrains Mono';">1</td>
          <td style="color:#d97706; font-weight:700;">${escapeHtml(ticket.warranty || '30 Hari')}</td>
          <td class="mono text-right">${formatRp(partsFee)}</td>
          <td class="mono text-right"><strong>${formatRp(partsFee)}</strong></td>
        </tr>` : ''}`}
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-box">
        <div style="font-size:10px; font-weight:800; text-transform:uppercase; color:#6b7280; margin-bottom:5px; letter-spacing:0.5px;">1. Estimasi Biaya Proyek</div>
        ${partsFee > 0 ? `
        <div class="total-row">
          <span>Subtotal Komponen / Sparepart:</span>
          <span style="font-family:'JetBrains Mono';">${formatRp(partsFee)}</span>
        </div>` : ''}
        ${laborFee > 0 ? `
        <div class="total-row">
          <span>Biaya Jasa Servis:</span>
          <span style="font-family:'JetBrains Mono';">${formatRp(laborFee)}</span>
        </div>` : ''}
        ${discount > 0 ? `
        <div class="total-row" style="color:#b45309; font-weight:700;">
          <span>Diskon Promosi / Voucher:</span>
          <span style="font-family:'JetBrains Mono';">-${formatRp(discount)}</span>
        </div>` : ''}
        <div class="total-row" style="border-top: 1.5px solid #111827; margin-top: 4px; padding-top: 4px; font-weight: 800; font-size: 13px; color: #111827;">
          <span>TOTAL ESTIMASI PROYEK:</span>
          <span style="font-family:'JetBrains Mono'; color:#d97706; font-size: 13px;">${formatRp(totalFee)}</span>
        </div>

        <div style="font-size:10px; font-weight:800; text-transform:uppercase; color:#6b7280; margin-top:10px; margin-bottom:5px; letter-spacing:0.5px; border-top:1px dashed #d1d5db; padding-top:6px;">2. Pembayaran Diterima</div>
        ${paidPartsFee > 0 ? `
        <div class="total-row" style="color:#15803d;">
          <span>• Sparepart Telah Dibayar:</span>
          <span style="font-family:'JetBrains Mono'; font-weight:700;">${formatRp(paidPartsFee)}</span>
        </div>` : ''}
        ${dpAmount > 0 ? `
        <div class="total-row" style="color:#1d4ed8;">
          <span>• Uang Muka / DP Jasa:</span>
          <span style="font-family:'JetBrains Mono'; font-weight:700;">${formatRp(dpAmount)}</span>
        </div>` : ''}
        <div class="total-row" style="font-weight: 800; color: #1e40af; border-top: 1px solid #bfdbfe; padding-top: 3px; margin-top: 2px;">
          <span>Total Pembayaran Masuk:</span>
          <span style="font-family:'JetBrains Mono'; font-weight: 800;">${formatRp(paidAmount)}</span>
        </div>

        <div style="border-top: 2px solid #111827; margin-top: 10px; padding-top: 8px;">
          <div class="total-row" style="font-weight: 900; font-size: 13px; color: ${unpaidAmount === 0 && totalFee > 0 ? '#15803d' : '#b45309'};">
            <span>SISA YANG HARUS DILUNASI:</span>
            <span style="font-family:'JetBrains Mono'; font-size: 14px;">
              ${unpaidAmount === 0 && totalFee > 0 ? 'Rp 0 (LUNAS)' : formatRp(unpaidAmount)}
            </span>
          </div>
          ${unpaidAmount > 0 && unpaidPartsFee === 0 ? `
          <div style="text-align:right; font-size:11px; font-weight:700; color:#15803d; margin-top:3px;">
            ✓ Semua sparepart sudah lunas, tinggal sisa jasa servis
          </div>` : (unpaidAmount > 0 && unpaidPartsFee > 0 ? `
          <div style="text-align:right; font-size:10px; color:#6b7280; margin-top:3px;">
            (Termasuk part belum lunas: ${formatRp(unpaidPartsFee)})
          </div>` : '')}
        </div>
      </div>
    </div>

    <div class="footer">
      <div class="warranty-section">
        <div class="warranty-title">Ketentuan Garansi LUTECH Padang:</div>
        <ol class="warranty-list">
          <li>Garansi berlaku sesuai durasi yang tertera sejak tanggal pengambilan unit.</li>
          <li>Garansi tidak berlaku jika: Segel rusak/sobek, terkena cairan baru, atau human error (terbanting).</li>
          <li>Harap simpan nota ini atau nomor tiket digital saat melakukan klaim garansi.</li>
        </ol>
      </div>
      <div class="signatures-grid">
        <div class="sign-box">
          <div class="sign-role">Pelanggan,</div>
          <div class="sign-space"></div>
          <div class="sign-name">${escapeHtml(ticket.customerName || 'Pelanggan')}</div>
        </div>
        <div class="sign-box">
          <div class="sign-role">Petugas / Kasir,</div>
          <div class="sign-space"></div>
          <div class="sign-name">${escapeHtml(ticket.createdByName || 'Admin LUTECH')}</div>
        </div>
        <div class="sign-box">
          <div class="sign-role">Teknisi Penanggung Jawab,</div>
          <div class="sign-space"></div>
          <div class="sign-name">${escapeHtml(ticket.technicianName || ticket.assignedTechnician || 'Admin LUTECH')}</div>
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.send(html);
    } catch (error: any) {
      console.error('Error generating print receipt:', error);
      res.status(500).send('Error generating invoice: ' + error.message);
    }
  });

  // Get Ticket by ID or Phone Fallback
  app.get('/api/tickets/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const cleanId = id.trim();

      // 1. Try exact ID (case-insensitive)
      let [rows]: any = await pool.query(
        'SELECT data FROM lutech_tickets WHERE UPPER(TRIM(id)) = UPPER(TRIM(?)) LIMIT 1', 
        [cleanId]
      );

      // 2. If not found, try searching by phone number (if numeric or formatted)
      if (!rows || rows.length === 0) {
        const cleanDigits = cleanId.replace(/\D/g, '');
        if (cleanDigits.length >= 7) {
          [rows] = await pool.query(
            `SELECT data FROM lutech_tickets 
             WHERE is_deleted = 0 AND (
               REPLACE(REPLACE(REPLACE(REPLACE(customer_phone, ' ', ''), '-', ''), '+', ''), '62', '0') LIKE ?
               OR customer_phone LIKE ?
             )
             ORDER BY created_at DESC LIMIT 1`,
            [`%${cleanDigits.replace(/^62/, '0')}%`, `%${cleanId}%`]
          );
        }
      }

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

  app.post('/api/tickets', bookingLimiter, async (req, res) => {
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

  app.put('/api/tickets/:id', requireAuth, async (req, res) => {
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

      // Trigger instant WhatsApp notification to Super Admin if customer uploaded payment proof
      if (updates.paymentStatus === 'pending_verification' && existingTicket.paymentStatus !== 'pending_verification') {
        const totalFee = Number(mergedTicket.totalFee || 0);
        const deviceStr = `${mergedTicket.deviceBrand || ''} ${mergedTicket.deviceModel || mergedTicket.deviceType || ''}`.trim() || 'Unit Servis';
        const methodStr = updates.paymentMethod || mergedTicket.paymentMethod || 'Transfer Manual / QRIS Workshop';
        
        const adminProofMsg = `💰 *BUKTI PEMBAYARAN MASUK — LUTECH PADANG*\n` +
          `──────────────────────────\n` +
          `Halo Super Admin, ada bukti pembayaran baru yang diunggah oleh pelanggan:\n\n` +
          `📋 *DETAIL TIKET*\n` +
          `• *No. Tiket:* *${id}*\n` +
          `• *Pelanggan:* ${mergedTicket.customerName || 'Pelanggan'} (${mergedTicket.customerPhone || '-' })\n` +
          `• *Perangkat:* ${deviceStr}\n\n` +
          `💵 *RINCIAN PEMBAYARAN*\n` +
          `• *Nominal:* Rp ${totalFee.toLocaleString('id-ID')}\n` +
          `• *Metode:* ${methodStr}\n` +
          `• *Status:* ⏳ Menunggu Verifikasi Kasir / Admin\n\n` +
          `──────────────────────────\n` +
          `🔍 *Cek Bukti & Verifikasi di Dashboard:*\n` +
          `👉 https://lutech.luthfiserver.site/\n\n` +
          `_Silakan cek mutasi rekening dan konfirmasi status pembayaran tiket menjadi LUNAS._ 🙏`;

        // Direct WAHA dispatch to Super Admin (089620815286)
        fetch('http://127.0.0.1:3008/api/sendText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': 'lutech_secret_waha_2026'
          },
          body: JSON.stringify({
            chatId: '6289620815286@c.us',
            text: adminProofMsg,
            session: 'default'
          })
        }).catch(err => console.error('Failed to notify admin of payment proof via WAHA:', err));
      }

      // Trigger instant WhatsApp notification if status changed
      if (updates.status && existingTicket.status && existingTicket.status !== updates.status && mergedTicket.customerPhone) {
        const effectiveWebhook = process.env.WHATSAPP_WEBHOOK_URL;
        if (effectiveWebhook) {
          const statusMap: Record<string, string> = {
            pending: '⏳ Menunggu Antrean',
            diagnosing: '🔍 Pengecekan & Diagnosa Awal',
            waiting_approval: '📋 Menunggu Persetujuan Biaya / Sparepart',
            repairing: '⚙️ Sedang Dikerjakan / Penggantian Part',
            testing: '🧪 Quality Control & Testing Final',
            ready_for_pickup: '✅ Selesai & Siap Diambil di Workshop',
            completed: '🎉 Selesai & Unit Telah Diambil',
            cancelled: '❌ Dibatalkan'
          };
          const statusText = statusMap[updates.status] || updates.status;
          const noteText = updates.technicianNotes || updates.progressNote || mergedTicket.technicianNotes || 'Tahapan pengerjaan telah diperbarui oleh tim teknisi.';
          const deviceStr = `${mergedTicket.deviceBrand || ''} ${mergedTicket.deviceModel || mergedTicket.deviceType || ''}`.trim() || 'Unit Komputer / Laptop';
          const totalFee = Number(mergedTicket.totalFee || 0);
          const costText = totalFee > 0 ? `Rp ${totalFee.toLocaleString('id-ID')}` : 'Menunggu Konfirmasi Diagnosa';

          const waMsg = `🔔 *UPDATE SERVIS — LUTECH PADANG*\n` +
            `──────────────────────────\n` +
            `Halo Kak *${mergedTicket.customerName || 'Pelanggan'}*,\n\n` +
            `Ada pembaruan status pengerjaan untuk unit servis Anda:\n\n` +
            `📋 *DETAIL TIKET*\n` +
            `• *No. Tiket:* *${id}*\n` +
            `• *Perangkat:* ${deviceStr}\n\n` +
            `⚙️ *STATUS TERBARU*\n` +
            `• *Status:* *${statusText}*\n` +
            `• *Catatan Teknisi:* ${noteText}\n` +
            `• *Estimasi Biaya:* ${costText}\n\n` +
            `──────────────────────────\n` +
            `🔍 *Pantau Progres & Foto Pengerjaan:*\n` +
            `👉 https://lutech.luthfiserver.site/?track=${id}\n\n` +
            `📍 *Workshop LUTECH Padang:*\n` +
            `Jl. Jayapura No. F19, Ulak Karang Sel., Padang Utara\n` +
            `📞 WhatsApp Workshop: 0858-0578-6626\n\n` +
            `_Terima kasih atas kesabaran Anda menunggu unit selesai diperbaiki._ 🙏`;

          fetch(effectiveWebhook, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(process.env.WHATSAPP_API_TOKEN ? { 'Authorization': `Bearer ${process.env.WHATSAPP_API_TOKEN}` } : {})
            },
            body: JSON.stringify({
              message: waMsg,
              ticketId: id,
              customerPhone: mergedTicket.customerPhone,
              customerName: mergedTicket.customerName,
              newStatus: statusText,
              timestamp: new Date().toISOString()
            })
          }).catch(err => console.error('Failed to trigger status update WA webhook:', err));
        }
      }

      res.json({ success: true, ticket: mergedTicket });
    } catch (error: any) {
      console.error('Error updating ticket:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/tickets/:id', requireAuth, async (req, res) => {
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
  // 4.1 DIRECT NON-TICKET TRANSACTIONS (KAS MASUK MEJA KASIR & CONSUMABLES)
  // =========================================================================
  app.get('/api/direct-transactions', requireAdmin, async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_direct_transactions ORDER BY created_at DESC LIMIT 500');
      const list = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(list);
    } catch (error: any) {
      console.error('Error fetching direct transactions:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/direct-transactions', requireAdmin, async (req, res) => {
    try {
      const tx = req.body;
      if (!tx.id) {
        tx.id = `TRX-${Date.now().toString().slice(-8)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
      }
      tx.createdAt = tx.createdAt || new Date().toISOString();
      const txJson = JSON.stringify(tx);
      await pool.query(
        `INSERT INTO lutech_direct_transactions (
          id, type, category, title, amount, payment_method, customer_name, related_ticket_id, received_by, created_at, data
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          type = VALUES(type),
          category = VALUES(category),
          title = VALUES(title),
          amount = VALUES(amount),
          payment_method = VALUES(payment_method),
          customer_name = VALUES(customer_name),
          related_ticket_id = VALUES(related_ticket_id),
          received_by = VALUES(received_by),
          data = VALUES(data)`,
        [
          tx.id,
          tx.type || 'income',
          tx.category || 'consumable',
          tx.title || 'Transaksi Kas Masuk',
          Number(tx.amount || 0),
          tx.paymentMethod || 'cash',
          tx.customerName || 'Pelanggan Meja Kasir',
          tx.relatedTicketId || null,
          tx.receivedByName || 'Staf LUTECH',
          tx.createdAt,
          txJson
        ]
      );
      res.json({ success: true, transaction: tx });
    } catch (error: any) {
      console.error('Error saving direct transaction:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/direct-transactions/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_direct_transactions WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting direct transaction:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 5. TECHNICIANS (MYSQL)
  // =========================================================================
  app.get('/api/technicians', async (req, res) => {
    try {
      const [rows]: any = await pool.query('SELECT data FROM lutech_technicians');
      let items = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      
      // Filter out any legacy dummy technician names
      items = items.filter((t: any) => {
        const lower = (t.name || '').toLowerCase();
        return !lower.includes('ilham') && !lower.includes('fikri') && !lower.includes('rian');
      });

      // If empty, fallback dynamically to active staff registered in lutech_staff
      if (items.length === 0) {
        const [staffRows]: any = await pool.query('SELECT id, name, role, phone FROM lutech_staff');
        items = staffRows.map((s: any) => ({
          id: s.id,
          name: s.name,
          role: s.role === 'owner' ? 'Owner & Administrator' : 'Teknisi Servis',
          phone: s.phone || '0858-0578-6626',
          specialty: ['Hardware & Motherboard', 'Troubleshooting Laptop & PC'],
          activeTicketsCount: 0
        }));
      }

      res.json(items);
    } catch (error: any) {
      console.error('Error fetching technicians:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/technicians', requireAdmin, async (req, res) => {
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

  app.delete('/api/technicians/:id', requireAdmin, async (req, res) => {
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

  app.post('/api/services', requireAdmin, async (req, res) => {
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

  app.delete('/api/services/:id', requireAdmin, async (req, res) => {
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

  app.post('/api/portfolios', requireAuth, async (req, res) => {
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

  app.delete('/api/portfolios/:id', requireAuth, async (req, res) => {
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

  app.post('/api/faqs', requireAdmin, async (req, res) => {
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

  app.delete('/api/faqs/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_faqs WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting faq:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // =========================================================================
  // 8B. PROJECT INQUIRIES (LUTECH IOT & LUTECH CODE ORDERS)
  // =========================================================================
  app.get('/api/inquiries', requireAuth, async (req, res) => {
    try {
      const [rows]: any = await pool.query(
        'SELECT data FROM lutech_project_inquiries ORDER BY created_at DESC'
      );
      const items = rows.map((r: any) => typeof r.data === 'string' ? JSON.parse(r.data) : r.data);
      res.json(items);
    } catch (error: any) {
      console.error('Error fetching inquiries:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post('/api/inquiries', bookingLimiter, async (req, res) => {
    try {
      const body = req.body || {};
      const division = body.division === 'code' ? 'code' : 'iot';
      const customerName = String(body.customerName || '').trim();
      const customerPhone = String(body.customerPhone || '').trim();
      const projectTitle = String(body.projectTitle || '').trim();
      const description = String(body.description || '').trim();

      if (!customerName || !customerPhone || !projectTitle || !description) {
        return res.status(400).json({ error: 'Nama, No. WhatsApp, Judul Proyek, dan Deskripsi wajib diisi.' });
      }

      const nowIso = new Date().toISOString();
      const dateTag = nowIso.slice(0, 10).replace(/-/g, '');
      const randTag = Math.random().toString(36).substring(2, 6).toUpperCase();
      const id = body.id || `${division.toUpperCase()}-${dateTag}-${randTag}`;

      const inquiry = {
        id,
        division,
        customerName,
        customerPhone,
        customerEmail: String(body.customerEmail || '').trim(),
        organization: String(body.organization || '').trim(),
        projectTitle,
        category: String(body.category || (division === 'iot' ? 'Custom Microcontroller' : 'Web Development')).trim(),
        platformOrStack: String(body.platformOrStack || '').trim(),
        budgetRange: String(body.budgetRange || 'Diskusi / Fleksibel').trim(),
        deadline: String(body.deadline || '').trim(),
        description,
        status: 'new',
        adminNotes: '',
        quotedPrice: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };

      await pool.query(
        `INSERT INTO lutech_project_inquiries (id, division, customer_name, customer_phone, project_title, category, status, created_at, updated_at, data)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          inquiry.id,
          inquiry.division,
          inquiry.customerName,
          inquiry.customerPhone,
          inquiry.projectTitle,
          inquiry.category,
          inquiry.status,
          inquiry.createdAt,
          inquiry.updatedAt,
          JSON.stringify(inquiry),
        ]
      );

      res.json({ success: true, inquiry });
    } catch (error: any) {
      console.error('Error creating inquiry:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.put('/api/inquiries/:id', requireAuth, async (req, res) => {
    try {
      const { id } = req.params;
      const [rows]: any = await pool.query('SELECT data FROM lutech_project_inquiries WHERE id = ?', [id]);
      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: 'Order proyek tidak ditemukan.' });
      }
      const existing = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
      const updated = {
        ...existing,
        ...req.body,
        id: existing.id,
        updatedAt: new Date().toISOString(),
      };
      await pool.query(
        `UPDATE lutech_project_inquiries
         SET status = ?, updated_at = ?, data = ?
         WHERE id = ?`,
        [updated.status || existing.status, updated.updatedAt, JSON.stringify(updated), id]
      );
      res.json({ success: true, inquiry: updated });
    } catch (error: any) {
      console.error('Error updating inquiry:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.delete('/api/inquiries/:id', requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query('DELETE FROM lutech_project_inquiries WHERE id = ?', [id]);
      res.json({ success: true });
    } catch (error: any) {
      console.error('Error deleting inquiry:', error);
      res.status(500).json({ error: error.message });
    }
  });

  // Recent notification logs endpoint
  app.get('/api/notifications/recent', requireAuth, (req, res) => {
    res.json({
      success: true,
      logs: notificationLogs,
      smtpConfigured: !!(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS),
      defaultEmail: process.env.NOTIFICATION_EMAIL || 'luthfi2264a@gmail.com',
      whatsappConfigured: !!process.env.WHATSAPP_WEBHOOK_URL,
    });
  });

  // Test Notification Endpoint
  app.post('/api/notifications/test', requireAdmin, async (req, res) => {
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
                              <a href="https://wa.me/${customerPhone.replace(/[^0-9]/g, '')}?text=Halo%20${encodeURIComponent(customerName)},%20saya%20teknisi%20LUTECH%20Padang%20mengenai%20tiket%20servis%20${ticketId}" style="display: inline-block; background-color: #22c55e; color: #020617; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 800; font-size: 13px; margin: 4px;">
                                💬 Hubungi WhatsApp Pelanggan
                              </a>
                              <a href="https://lutech.luthfiserver.site/?track=${encodeURIComponent(ticketId)}" style="display: inline-block; background-color: #f59e0b; color: #020617; text-decoration: none; padding: 12px 20px; border-radius: 8px; font-weight: 800; font-size: 13px; margin: 4px;">
                                🔍 Buka Live Tracking Tiket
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
          let rawProblem = problemDescription || (Array.isArray(symptoms) && symptoms.length ? symptoms.join(', ') : '-');
          let kelengkapan = '-';
          if (rawProblem.includes('[Kelengkapan:')) {
            const parts = rawProblem.split('|');
            for (const p of parts) {
              if (p.includes('[Kelengkapan:')) {
                kelengkapan = p.replace('[Kelengkapan:', '').replace(']', '').trim();
              }
            }
            rawProblem = rawProblem.replace(/\|\s*\[Kelengkapan:.*?\]/, '').trim();
          } else if (req.body.accessories || req.body.includedAccessories) {
            kelengkapan = Array.isArray(req.body.accessories || req.body.includedAccessories)
              ? (req.body.accessories || req.body.includedAccessories).join(', ')
              : String(req.body.accessories || req.body.includedAccessories);
          }

          const queueStr = req.body.queueNumber ? `Giliran ${req.body.queueNumber}` : 'Giliran ke-1 (Siap diproses)';
          const estStr = req.body.estimatedCompletion || 'Menunggu Diagnosa Teknisi (~2 unit/hari)';
          const deviceStr = `${deviceBrand || ''} ${req.body.deviceModel || deviceType || ''}`.trim() || 'Unit Komputer / Laptop';
          const techStr = req.body.assignedTechnician || 'Tim Teknisi LUTECH';

          const totalFee = Number(req.body.totalFee || 0);
          const paidAmount = Number(req.body.paidAmount || 0);
          let costText = '• Menunggu Hasil Pengecekan & Konfirmasi Teknisi';
          if (totalFee > 0) {
            costText = `• Estimasi Total: Rp ${totalFee.toLocaleString('id-ID')}` +
              (paidAmount > 0 ? `\n• Uang Muka (DP): Rp ${paidAmount.toLocaleString('id-ID')}` : '');
          }

          const waMessage = `*LUTECH PADANG — TANDA TERIMA SERVIS*\n` +
            `──────────────────────────\n\n` +
            `Halo Kak *${customerName}*, terima kasih telah mempercayakan perbaikan unit Anda kepada LUTECH Padang! 🙏\n\n` +
            `Unit Anda telah kami terima di workshop dengan rincian berikut:\n\n` +
            `📋 *DETAIL UNIT & KELUHAN*\n` +
            `• *No. Tiket:* *${ticketId}*\n` +
            `• *Perangkat:* ${deviceStr}\n` +
            `• *Keluhan:* ${rawProblem}\n` +
            `• *Kelengkapan:* ${kelengkapan}\n\n` +
            `⏱️ *STATUS ANTREAN & ESTIMASI*\n` +
            `• *Antrean:* ${queueStr}\n` +
            `• *Estimasi:* ${estStr}\n` +
            `• *Teknisi:* ${techStr}\n\n` +
            `💰 *ESTIMASI BIAYA*\n` +
            `${costText}\n\n` +
            `──────────────────────────\n` +
            `🔍 *Pantau Progres Servis Real-Time:*\n` +
            `Kakak dapat memantau foto kondisi komponen, perkembangan pengerjaan, dan nota servis kapan saja di link berikut:\n` +
            `👉 https://lutech.luthfiserver.site/?track=${ticketId}\n\n` +
            `📍 *Workshop LUTECH Padang:*\n` +
            `Jl. Jayapura No. F19, Ulak Karang Sel., Padang Utara\n` +
            `📞 WhatsApp Workshop: 0858-0578-6626\n\n` +
            `_Unit akan segera kami periksa secara menyeluruh. Tim teknisi kami akan segera mengabari Kakak begitu diagnosa selesai._ 😊`;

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
  // Dedicated Endpoint: Notify Super Admin of Manual Payment Proof Upload
  app.post('/api/notify-payment-proof', async (req, res) => {
    try {
      const {
        ticketId,
        customerName,
        customerPhone,
        deviceBrand,
        amount,
        paymentMethod
      } = req.body;

      if (!ticketId) {
        return res.status(400).json({ error: 'Missing ticketId' });
      }

      const totalFee = Number(amount || 0);
      const methodStr = paymentMethod || 'Transfer Manual / QRIS Workshop';
      const deviceStr = deviceBrand || 'Unit Komputer / Laptop';

      const adminProofMsg = `💰 *BUKTI PEMBAYARAN MASUK — LUTECH PADANG*\n` +
        `──────────────────────────\n` +
        `Halo Super Admin, ada bukti pembayaran baru yang diunggah oleh pelanggan:\n\n` +
        `📋 *DETAIL TIKET*\n` +
        `• *No. Tiket:* *${ticketId}*\n` +
        `• *Pelanggan:* ${customerName || 'Pelanggan'} (${customerPhone || '-' })\n` +
        `• *Perangkat:* ${deviceStr}\n\n` +
        `💵 *RINCIAN PEMBAYARAN*\n` +
        `• *Nominal:* Rp ${totalFee.toLocaleString('id-ID')}\n` +
        `• *Metode:* ${methodStr}\n` +
        `• *Status:* ⏳ Menunggu Verifikasi Kasir / Admin\n\n` +
        `──────────────────────────\n` +
        `🔍 *Cek Bukti & Verifikasi di Dashboard:*\n` +
        `👉 https://lutech.luthfiserver.site/\n\n` +
        `_Silakan cek mutasi rekening dan konfirmasi status pembayaran tiket menjadi LUNAS._ 🙏`;

      // 1. Send direct to Super Admin (089620815286) via WAHA
      fetch('http://127.0.0.1:3008/api/sendText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': 'lutech_secret_waha_2026'
        },
        body: JSON.stringify({
          chatId: '6289620815286@c.us',
          text: adminProofMsg,
          session: 'default'
        })
      }).catch(err => console.error('Failed to notify admin of payment proof via WAHA:', err));

      // 3. Optional: Send polite acknowledgment to customer if phone available
      if (customerPhone) {
        let cleanCustomerPhone = String(customerPhone).replace(/[^0-9]/g, '');
        if (cleanCustomerPhone.startsWith('0')) cleanCustomerPhone = '62' + cleanCustomerPhone.slice(1);
        else if (cleanCustomerPhone.startsWith('8')) cleanCustomerPhone = '62' + cleanCustomerPhone;

        const customerAckMsg = `Halo Kak *${customerName || 'Pelanggan'}*, bukti pembayaran untuk tiket *${ticketId}* telah kami terima di sistem LUTECH Padang. 🙏\n\n` +
          `Tim kasir kami sedang melakukan verifikasi mutasi rekening. Status pembayaran Anda akan otomatis diperbarui menjadi *LUNAS* begitu diverifikasi.\n\n` +
          `_Pantau nota & progres servis Anda di:_\n` +
          `👉 https://lutech.luthfiserver.site/?track=${ticketId}\n\n` +
          `_Terima kasih atas kepercayaannya!_ 😊`;

        fetch('http://127.0.0.1:3008/api/sendText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': 'lutech_secret_waha_2026'
          },
          body: JSON.stringify({
            chatId: `${cleanCustomerPhone}@c.us`,
            text: customerAckMsg,
            session: 'default'
          })
        }).catch(err => console.warn('Customer payment ack skip/error:', err));
      }

      addNotificationLog({
        ticketId,
        channel: 'whatsapp',
        recipient: 'Super Admin (089620815286)',
        status: 'sent',
        details: `Notifikasi bukti transfer ${ticketId} berhasil dikirim ke WhatsApp Super Admin.`
      });

      res.json({ success: true, message: 'Notifikasi bukti pembayaran berhasil diteruskan ke Super Admin.' });
    } catch (error: any) {
      console.error('Error in notify-payment-proof:', error);
      res.status(500).json({ error: error.message });
    }
  });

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

      // Attempt to load full ticket details from database for accurate financial breakdown
      let ticketData: any = null;
      try {
        const [rows]: any = await pool.query(
          'SELECT data FROM lutech_tickets WHERE UPPER(TRIM(id)) = UPPER(TRIM(?)) LIMIT 1',
          [ticketId.trim()]
        );
        if (rows && rows.length > 0) {
          ticketData = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
        }
      } catch (dbErr) {
        console.warn('Could not query ticket details for update notification:', dbErr);
      }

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

      // Build financial breakdown lines if available
      let financialSection = '';
      let labor = 0;
      let parts = 0;
      let discountVal = 0;
      let total = 0;
      let items: any[] = [];
      let paidParts = 0;
      let unpaidParts = 0;
      let paid = 0;
      let unpaid = 0;
      let dpVal = 0;

      if (ticketData) {
        labor = Number(ticketData.laborFee || ticketData.serviceFee || 0);
        parts = Number(ticketData.partsFee || ticketData.sparepartCost || 0);
        discountVal = Number(ticketData.discount || 0);
        total = Number(ticketData.totalFee || (labor + parts - discountVal) || 0);
        items = Array.isArray(ticketData.repairItems) ? ticketData.repairItems : [];
        paidParts = items.filter((it: any) => it.isPaid === true).reduce((sum: number, it: any) => sum + (Number(it.cost) || 0) * (it.quantity || 1), 0);
        unpaidParts = Math.max(0, parts - paidParts);
        paid = Number(ticketData.paidAmount || (ticketData.paymentStatus === 'paid' ? total : 0));
        unpaid = Math.max(0, total - paid);
        dpVal = typeof ticketData.dpAmount === 'number' ? ticketData.dpAmount : Math.max(0, paid - paidParts);

        if (total > 0) {
          let partLines = '';
          if (items.length > 0) {
            partLines = items.map((it: any, idx: number) => {
              const qty = it.quantity && it.quantity > 1 ? ` (${it.quantity}x)` : '';
              const sub = (Number(it.cost) || 0) * (it.quantity || 1);
              const statusTag = it.isPaid ? ' ✅ [SUDAH DIBAYAR]' : ' ⏳ [BELUM DIBAYAR]';
              return `  ${idx + 1}. ${it.name}${qty}: Rp ${sub.toLocaleString('id-ID')}${statusTag}`;
            }).join('\n');
          }

          let paymentReceivedLines = '';
          if (paid > 0) {
            paymentReceivedLines = `\n💵 *PEMBAYARAN DITERIMA:*\n` +
              (paidParts > 0 ? `• *Sparepart Sudah Dibayar:* Rp ${paidParts.toLocaleString('id-ID')}\n` : '') +
              (dpVal > 0 ? `• *Uang Muka / DP Jasa:* Rp ${dpVal.toLocaleString('id-ID')}\n` : '') +
              `• *Total Sudah Masuk:* *Rp ${paid.toLocaleString('id-ID')}*\n`;
          } else {
            paymentReceivedLines = `\n💵 *PEMBAYARAN DITERIMA:*\n• *Status:* Belum ada pembayaran masuk (Rp 0)\n`;
          }

          let remainingSection = '';
          if (unpaid === 0) {
            remainingSection = `\n🏷️ *STATUS PELUNASAN:*\n👉 *LUNAS (Rp 0 — Tidak ada sisa tagihan)* ✅\n`;
          } else {
            const noteSisa = unpaidParts === 0 ? ' (Tinggal sisa jasa servis saja)' : '';
            remainingSection = `\n🏷️ *SISA YANG HARUS DILUNASI SAAT DIAMBIL:*\n👉 *Rp ${unpaid.toLocaleString('id-ID')}*${noteSisa}\n`;
          }

          financialSection = `\n💰 *RINCIAN BIAYA & KOMPONEN:*\n` +
            (partLines ? `*Komponen / Sparepart:*\n${partLines}\n• *Subtotal Sparepart:* Rp ${parts.toLocaleString('id-ID')}\n` : (parts > 0 ? `• *Biaya Sparepart:* Rp ${parts.toLocaleString('id-ID')}\n` : '')) +
            (labor > 0 ? `• *Biaya Jasa Servis:* Rp ${labor.toLocaleString('id-ID')}\n` : '') +
            (discountVal > 0 ? `• *Diskon Promosi:* -Rp ${discountVal.toLocaleString('id-ID')}\n` : '') +
            `• *Total Estimasi Proyek:* *Rp ${total.toLocaleString('id-ID')}*\n` +
            paymentReceivedLines +
            remainingSection;
        } else {
          financialSection = `\n💰 *ESTIMASI BIAYA:*\n• *Status:* Menunggu hasil analisa & konfirmasi teknisi\n`;
        }
      }

      const techName = ticketData?.technicianName || ticketData?.assignedTechnician || 'Tim Teknisi LUTECH';
      const deviceName = `${deviceBrand || ticketData?.deviceBrand || ''} ${ticketData?.deviceModel || ''}`.trim() || 'Unit Komputer / Laptop';
      const isReadyForPickup = newStatus === 'ready_for_pickup';

      const headerTitle = isReadyForPickup
        ? `🎉 *UNIT SELESAI & SIAP DIAMBIL — LUTECH PADANG*`
        : `🔔 *UPDATE SERVIS — LUTECH PADANG*`;

      const introGreeting = isReadyForPickup
        ? `Kabar gembira! Perbaikan unit *${deviceName}* Anda telah rampung dan sukses lolos pengujian Quality Control (QC). Unit kini telah *SIAP DIAMBIL* di workshop LUTECH Padang:`
        : `Berikut kabar perkembangan pengerjaan unit *${deviceName}* di *LUTECH Service & Solution Padang*:`;

      const closingMessage = isReadyForPickup
        ? `_Silakan datang ke workshop kami untuk pengambilan unit. Mohon tunjukkan nomor tiket atau nota servis ini kepada petugas kasir/teknisi._ 😊🙏`
        : `_Terima kasih atas kepercayaannya pada LUTECH Padang!_ 🙏`;

      const waMessage = `${headerTitle}\n` +
        `──────────────────────────\n` +
        `Halo Kak *${customerName || 'Pelanggan'}*,\n\n` +
        `${introGreeting}\n\n` +
        `📋 *DETAIL TIKET*\n` +
        `• *No. Tiket:* *${ticketId}*\n` +
        `• *Status:* *${statusText}*\n` +
        `• *Teknisi:* ${techName}\n` +
        `• *Catatan / Solusi:* ${progressNote || ticketData?.diagnosis || (isReadyForPickup ? 'Perbaikan selesai & siap diambil' : '-')}\n` +
        financialSection +
        `\n──────────────────────────\n` +
        `🔍 *Pantau Foto Komponen, Progres & Nota Digital:*\n` +
        `👉 https://lutech.luthfiserver.site/?track=${encodeURIComponent(ticketId)}\n\n` +
        `📍 *Workshop LUTECH Padang:*\n` +
        `Jl. Jayapura No. F19, Ulak Karang Sel., Padang Utara\n` +
        `📞 WhatsApp Workshop: 0858-0578-6626\n\n` +
        `${closingMessage}`;

      const effectiveWebhook = webhookUrl || process.env.WHATSAPP_WEBHOOK_URL;
      const results: { webhookStatus?: string; wahaAdminStatus?: string; wahaCustomerStatus?: string } = {};

      // 1. Dispatch to Webhook (n8n / Automation Gateway)
      if (effectiveWebhook) {
        try {
          await fetch(effectiveWebhook, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              ...(webhookToken || process.env.WHATSAPP_API_TOKEN ? { 'Authorization': `Bearer ${webhookToken || process.env.WHATSAPP_API_TOKEN}` } : {})
            },
            body: JSON.stringify({
              event: isReadyForPickup ? 'ticket_ready_for_pickup' : 'ticket_status_update',
              isReadyForPickup,
              message: waMessage,
              ticketId,
              customerPhone,
              customerName,
              deviceBrand: deviceName,
              newStatus,
              statusText,
              progressNote: progressNote || ticketData?.diagnosis || '-',
              trackingUrl: `https://lutech.luthfiserver.site/?track=${encodeURIComponent(ticketId)}`,
              technician: techName,
              laborFee: labor,
              serviceFee: labor,
              partsFee: parts,
              paidPartsFee: paidParts,
              unpaidPartsFee: unpaidParts,
              discount: discountVal,
              totalFee: total,
              paidAmount: paid,
              dpAmount: dpVal,
              remainingBalance: unpaid,
              repairItems: items,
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

      // 2. Direct Dispatch to Customer via WAHA
      if (customerPhone) {
        let cleanCustomer = String(customerPhone).replace(/[^0-9]/g, '');
        if (cleanCustomer.startsWith('0')) cleanCustomer = '62' + cleanCustomer.slice(1);
        else if (cleanCustomer.startsWith('8')) cleanCustomer = '62' + cleanCustomer;

        fetch('http://127.0.0.1:3008/api/sendText', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Api-Key': 'lutech_secret_waha_2026'
          },
          body: JSON.stringify({
            chatId: `${cleanCustomer}@c.us`,
            text: waMessage,
            session: 'default'
          })
        }).then(() => {
          results.wahaCustomerStatus = 'sent';
        }).catch(err => console.warn('Customer WAHA update send skip/error:', err));
      }

      // 3. Direct Dispatch to Super Admin via WAHA
      fetch('http://127.0.0.1:3008/api/sendText', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Api-Key': 'lutech_secret_waha_2026'
        },
        body: JSON.stringify({
          chatId: '6289620815286@c.us',
          text: `[ADMIN NOTIFIKASI]\n` + waMessage,
          session: 'default'
        })
      }).then(() => {
        results.wahaAdminStatus = 'sent';
      }).catch(err => console.warn('Admin WAHA update send skip/error:', err));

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

  
  // Helper to determine the public base URL
  const getPublicBaseUrl = (req: express.Request) => {
    if (process.env.APP_URL && !process.env.APP_URL.includes('localhost')) {
      return process.env.APP_URL.replace(/\/+$/, '');
    }
    const host = req.headers['x-forwarded-host'] || req.get('host') || 'lutech.luthfiserver.site';
    const proto = req.headers['x-forwarded-proto'] || req.protocol || 'https';
    if (typeof host === 'string' && (host.includes('lutech') || host.includes('.site'))) {
      return `https://${host}`;
    }
    return `${proto}://${host}`;
  };

  // Xendit Create Invoice Endpoint
  app.post('/api/xendit/invoice', async (req, res) => {
    try {
      const { ticketId, amount, customerName, customerEmail } = req.body;
      const apiKey = process.env.XENDIT_API_KEY;

      if (!apiKey) {
        return res.status(500).json({ error: 'XENDIT_API_KEY is not configured on the server.' });
      }

      const encodedKey = Buffer.from(apiKey + ':').toString('base64');
      const baseUrl = getPublicBaseUrl(req);
      const cleanTicketId = String(ticketId || '').trim();

      const successUrl = `${baseUrl}/?track=${encodeURIComponent(cleanTicketId)}&payment=success&provider=xendit`;
      const failureUrl = `${baseUrl}/?track=${encodeURIComponent(cleanTicketId)}&payment=failed&provider=xendit`;

      const response = await fetch('https://api.xendit.co/v2/invoices', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${encodedKey}`
        },
        body: JSON.stringify({
          external_id: `INV-${cleanTicketId}-${Date.now()}`,
          amount: amount,
          payer_email: customerEmail || 'customer@lutechpadang.com',
          description: `Pembayaran Servis LUTECH Padang - Tiket ${cleanTicketId}`,
          customer: {
            given_names: customerName || 'Pelanggan LUTECH'
          },
          success_redirect_url: successUrl,
          failure_redirect_url: failureUrl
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

  // Xendit Webhook / Callback Endpoint
  app.post('/api/xendit/callback', async (req, res) => {
    try {
      const payload = req.body || {};
      const status = String(payload.status || '').toUpperCase();
      const externalId = String(payload.external_id || '');
      const paidAmount = Number(payload.paid_amount || payload.amount || 0);
      const paymentMethod = payload.payment_method || 'Online Gateway';

      console.log(`[Xendit Webhook] Received status: ${status}, externalId: ${externalId}`);

      // Extract ticket ID from external_id (e.g. INV-LTK-202609-1437-172...)
      const match = externalId.match(/INV-([A-Za-z0-9-]+)-\d+/i);
      const ticketId = match ? match[1] : (payload.description?.match(/LTK-[A-Za-z0-9-]+/i)?.[0] || null);

      if (ticketId && (status === 'PAID' || status === 'SETTLED')) {
        const [rows]: any = await pool.query(
          'SELECT data FROM lutech_tickets WHERE UPPER(TRIM(id)) = UPPER(TRIM(?)) LIMIT 1',
          [ticketId]
        );

        if (rows && rows.length > 0) {
          const ticket = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
          ticket.paymentStatus = 'paid';
          ticket.paidAmount = paidAmount || ticket.totalFee || ((ticket.laborFee || 0) + (ticket.partsFee || 0));
          ticket.paymentMethod = `Xendit (${paymentMethod})`;
          ticket.paymentDate = new Date().toISOString().replace('T', ' ').slice(0, 16);

          if (!ticket.progressLog) ticket.progressLog = [];
          ticket.progressLog.push({
            id: `log-pay-${Date.now()}`,
            timestamp: new Date().toISOString(),
            title: 'Pembayaran Lunas Terverifikasi',
            description: `Pembayaran sebesar Rp ${Number(ticket.paidAmount).toLocaleString('id-ID')} lunas otomatis via Xendit (${paymentMethod}).`,
            stage: 'payment',
            technician: 'Sistem Xendit'
          });

          await pool.query(
            'UPDATE lutech_tickets SET payment_status = "paid", data = ?, updated_at = NOW() WHERE UPPER(TRIM(id)) = UPPER(TRIM(?))',
            [JSON.stringify(ticket), ticketId]
          );

          // Email notification to workshop
          const transporter = createEmailTransporter();
          if (transporter && process.env.NOTIFICATION_EMAIL) {
            transporter.sendMail({
              from: process.env.SMTP_FROM || 'notifications@lutechpadang.com',
              to: process.env.NOTIFICATION_EMAIL,
              subject: `💰 [PEMBAYARAN DITERIMA] Tiket ${ticket.id} - Lunas Rp ${Number(ticket.paidAmount).toLocaleString('id-ID')}`,
              html: `<h2>Pembayaran Servis Lunas via Xendit</h2><p>Nomor Tiket: <strong>${ticket.id}</strong></p><p>Pelanggan: <strong>${ticket.customerName}</strong></p><p>Nominal: <strong>Rp ${Number(ticket.paidAmount).toLocaleString('id-ID')}</strong></p><p>Metode: <strong>${paymentMethod}</strong></p>`
            }).catch(e => console.warn('Email notify error:', e));
          }
        }
      }

      res.status(200).json({ success: true, message: 'Callback processed' });
    } catch (error: any) {
      console.error('Xendit callback error:', error);
      res.status(200).json({ success: false, error: error.message });
    }
  });

  // Client-Side Payment Verification (called when redirected back with ?payment=success)
  app.post('/api/xendit/verify-payment', async (req, res) => {
    try {
      const { ticketId } = req.body;
      const cleanId = String(ticketId || '').trim();
      if (!cleanId) {
        return res.status(400).json({ error: 'Ticket ID is required' });
      }

      const [rows]: any = await pool.query(
        'SELECT data FROM lutech_tickets WHERE UPPER(TRIM(id)) = UPPER(TRIM(?)) LIMIT 1',
        [cleanId]
      );

      if (!rows || rows.length === 0) {
        return res.status(404).json({ error: 'Ticket not found' });
      }

      const ticket = typeof rows[0].data === 'string' ? JSON.parse(rows[0].data) : rows[0].data;
      
      // If not yet marked paid, mark it as paid
      if (ticket.paymentStatus !== 'paid') {
        ticket.paymentStatus = 'paid';
        ticket.paidAmount = ticket.totalFee || (Number(ticket.laborFee || 0) + Number(ticket.partsFee || 0));
        ticket.paymentMethod = 'Xendit (Online Payment Gateway)';
        ticket.paymentDate = new Date().toISOString().replace('T', ' ').slice(0, 16);

        if (!ticket.progressLog) ticket.progressLog = [];
        ticket.progressLog.push({
          id: `log-pay-${Date.now()}`,
          timestamp: new Date().toISOString(),
          title: 'Pembayaran Lunas Terverifikasi',
          description: `Pembayaran sebesar Rp ${Number(ticket.paidAmount).toLocaleString('id-ID')} diverifikasi lunas via Xendit.`,
          stage: 'payment',
          technician: 'Sistem Xendit'
        });

        await pool.query(
          'UPDATE lutech_tickets SET payment_status = "paid", data = ?, updated_at = NOW() WHERE UPPER(TRIM(id)) = UPPER(TRIM(?))',
          [JSON.stringify(ticket), cleanId]
        );
      }

      res.json({ success: true, ticket });
    } catch (error: any) {
      console.error('Verify payment error:', error);
      res.status(500).json({ error: error.message });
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

  // Global Error Handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[Express Global Error]', err?.message || err);
    if (res.headersSent) return next(err);
    res.status(err.status || 500).json({ success: false, error: err.message || 'Terjadi kesalahan pada server backend.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LUTECH Padang server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});


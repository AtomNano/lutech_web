import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER || 'backendlutech',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || 'LutechPass2026!',
  database: process.env.DB_NAME || 'backendlutech',
  waitForConnections: true,
  connectionLimit: 15,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 10000,
};

export const pool = mysql.createPool(dbConfig);

// Ensure target database exists (when MySQL user has CREATE DATABASE privilege)
export async function ensureDatabaseExists(): Promise<void> {
  const safeDbName = dbConfig.database.replace(/[^a-zA-Z0-9_]/g, '');
  if (!safeDbName) return;
  let conn: mysql.Connection | null = null;
  try {
    conn = await mysql.createConnection({
      host: dbConfig.host,
      port: dbConfig.port,
      user: dbConfig.user,
      password: dbConfig.password,
    });
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log(`[DB] Database "${safeDbName}" verified/created automatically.`);
  } catch (error: any) {
    // On managed panels (aaPanel/cPanel), DB user may not have global CREATE DATABASE privilege.
    console.warn(`[DB] Skipping auto-CREATE DATABASE for "${safeDbName}": ${error?.message || error}`);
  } finally {
    if (conn) await conn.end().catch(() => {});
  }
}

// Test database connection
export async function testDbConnection(): Promise<boolean> {
  await ensureDatabaseExists();
  try {
    const connection = await pool.getConnection();
    await connection.ping();
    connection.release();
    console.log(`[DB] Connected to MySQL database "${dbConfig.database}" at ${dbConfig.host}:${dbConfig.port}`);
    return true;
  } catch (error) {
    console.error(`[DB Error] Could not connect to MySQL database at ${dbConfig.host}:`, error);
    return false;
  }
}

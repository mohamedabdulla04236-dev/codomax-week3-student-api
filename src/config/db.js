import dotenv from "dotenv";
import mysql from "mysql2/promise";

dotenv.config();

const DB_NAME = process.env.DB_NAME || "student_management_db";

function getConnectionConfig(includeDatabase = true) {
  const config = {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };
  if (includeDatabase) {
    config.database = DB_NAME;
  }
  return config;
}

let pool = null;

export function getPool() {
  if (!pool) {
    pool = mysql.createPool(getConnectionConfig(true));
  }
  return pool;
}

export async function initDatabase() {
  const safeDbName = DB_NAME.replace(/[^A-Za-z0-9_]/g, "");
  const bootstrapConn = await mysql.createConnection(getConnectionConfig(false));
  try {
    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${safeDbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
  } finally {
    await bootstrapConn.end();
  }

  const dbPool = getPool();
  await dbPool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      roll_number VARCHAR(20) NOT NULL UNIQUE,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(20) NOT NULL,
      department VARCHAR(100) NOT NULL,
      academic_year VARCHAR(30) NOT NULL,
      gpa DECIMAL(4, 2) NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  await dbPool.query("SELECT 1 AS ok");
  return dbPool;
}

export async function closePool() {
  if (pool) {
    await pool.end();
    pool = null;
  }
}

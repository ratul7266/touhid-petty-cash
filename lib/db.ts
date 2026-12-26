import mysql from 'mysql2/promise';

const g = globalThis as unknown as { __pool?: mysql.Pool };
export const pool: mysql.Pool =
  g.__pool ??
  mysql.createPool({
    host: process.env.DB_HOST ?? '127.0.0.1',
    user: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASS ?? '',
    database: process.env.DB_NAME ?? 'touhid_petty_cash',
    charset: 'utf8mb4',
    connectionLimit: 10,
    dateStrings: true,
  });
if (process.env.NODE_ENV !== 'production') g.__pool = pool;

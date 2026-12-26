import mysql from 'mysql2/promise';
import type { PoolOptions } from 'mysql2/promise';

// Works with a local MySQL (DB_HOST/DB_USER/DB_PASS/DB_NAME) or a cloud MySQL via DATABASE_URL
// (mysql://user:pass@host:3306/dbname). Set DB_SSL=true for cloud databases that require TLS.
export function dbConfig(env: NodeJS.ProcessEnv = process.env): PoolOptions {
  const o: PoolOptions = { charset: 'utf8mb4', dateStrings: true, connectTimeout: 10000, enableKeepAlive: true };
  if (env.DATABASE_URL) {
    const u = new URL(env.DATABASE_URL);
    Object.assign(o, { host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password), database: u.pathname.replace(/^\//, '') });
    if (['true', '1'].includes(u.searchParams.get('ssl') ?? '')) env = { ...env, DB_SSL: 'true' };
  } else {
    Object.assign(o, { host: env.DB_HOST ?? '127.0.0.1', port: Number(env.DB_PORT || 3306), user: env.DB_USER ?? 'root',
      password: env.DB_PASS ?? '', database: env.DB_NAME ?? 'touhid_petty_cash' });
  }
  if (['true', '1'].includes(env.DB_SSL ?? '')) o.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: env.DB_SSL_STRICT !== 'false' };
  return o;
}

const g = globalThis as unknown as { __pool?: mysql.Pool };
// Serverless (Vercel) opens many short-lived instances, so keep each pool small there.
export const pool: mysql.Pool = g.__pool ?? mysql.createPool({ ...dbConfig(), connectionLimit: process.env.VERCEL ? 2 : 10 });
if (process.env.NODE_ENV !== 'production') g.__pool = pool;

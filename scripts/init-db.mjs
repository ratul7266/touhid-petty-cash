// Creates the tables and the default users. Works for local MySQL and cloud MySQL (DATABASE_URL + DB_SSL).
// Usage: npm run db:init
import fs from 'node:fs';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
for (const f of ['.env.local', '.env']) if (fs.existsSync(f))
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }

const env = process.env;
let cfg;
if (env.DATABASE_URL) {
  const u = new URL(env.DATABASE_URL);
  cfg = { host: u.hostname, port: Number(u.port || 3306), user: decodeURIComponent(u.username), password: decodeURIComponent(u.password), database: u.pathname.replace(/^\//, '') };
  if (['true', '1'].includes(u.searchParams.get('ssl') ?? '')) env.DB_SSL = 'true';
} else cfg = { host: env.DB_HOST ?? '127.0.0.1', port: Number(env.DB_PORT || 3306), user: env.DB_USER ?? 'root', password: env.DB_PASS ?? '', database: env.DB_NAME ?? 'touhid_petty_cash' };
cfg.multipleStatements = true; cfg.charset = 'utf8mb4';
if (['true', '1'].includes(env.DB_SSL ?? '')) cfg.ssl = { minVersion: 'TLSv1.2', rejectUnauthorized: env.DB_SSL_STRICT !== 'false' };

let c;
try { c = await mysql.createConnection(cfg); }
catch (e) {
  if (e.code !== 'ER_BAD_DB_ERROR') { console.error('Cannot connect to the database:', e.code || e.message); process.exit(1); }
  const { database, ...rest } = cfg;
  const t = await mysql.createConnection(rest);
  await t.query(`CREATE DATABASE \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`); await t.end();
  c = await mysql.createConnection(cfg);
}
await c.query(fs.readFileSync(new URL('../sql/schema.sql', import.meta.url), 'utf8'));
const [[{ n }]] = await c.query('SELECT COUNT(*) n FROM users');
if (n === 0) {
  for (const [u, p, r] of [['admin', 'admin123', 'admin'], ['staff', 'staff123', 'staff']])
    await c.query('INSERT INTO users (username,pass_hash,role) VALUES (?,?,?)', [u, await bcrypt.hash(p, 10), r]);
  console.log('Created default users: admin/admin123, staff/staff123 (change these after first login!)');
}
console.log('Database ready:', cfg.database);
await c.end();

// Creates the database, tables and the default users. Usage: npm run db:init
import fs from 'node:fs';
import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
for (const f of ['.env.local', '.env']) if (fs.existsSync(f))
  for (const l of fs.readFileSync(f, 'utf8').split('\n')) { const m = l.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/); if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ''); }
const { DB_HOST = '127.0.0.1', DB_USER = 'root', DB_PASS = '', DB_NAME = 'touhid_petty_cash' } = process.env;
const c = await mysql.createConnection({ host: DB_HOST, user: DB_USER, password: DB_PASS, multipleStatements: true });
await c.query(`CREATE DATABASE IF NOT EXISTS \`${DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci; USE \`${DB_NAME}\`;`);
await c.query(fs.readFileSync(new URL('../sql/schema.sql', import.meta.url), 'utf8'));
const [[{ n }]] = await c.query('SELECT COUNT(*) n FROM users');
if (n === 0) {
  for (const [u, p, r] of [['admin', 'admin123', 'admin'], ['staff', 'staff123', 'staff']])
    await c.query('INSERT INTO users (username,pass_hash,role) VALUES (?,?,?)', [u, await bcrypt.hash(p, 10), r]);
  console.log('Created default users: admin/admin123, staff/staff123 (change these after first login!)');
}
console.log('Database ready:', DB_NAME);
await c.end();

import { randomBytes } from 'node:crypto';
import type { RowDataPacket } from 'mysql2';
import { pool } from './db';

export type Role = 'admin' | 'staff';
export interface Sess { token: string; username: string | null; role: Role | null; csrf: string; tries: number }
export const COOKIE = 'tpc';
const TTL_HOURS = 12;

export async function loadSession(token: string | undefined): Promise<Sess | null> {
  if (!token || !/^[a-f0-9]{64}$/.test(token)) return null;
  const [rows] = await pool.query<RowDataPacket[]>(
    'SELECT token,username,role,csrf,tries FROM sessions WHERE token=? AND last_seen > NOW() - INTERVAL ? HOUR', [token, TTL_HOURS]);
  if (!rows[0]) return null;
  await pool.query('UPDATE sessions SET last_seen=NOW() WHERE token=?', [token]);
  return rows[0] as Sess;
}

export async function createSession(username: string | null = null, role: Role | null = null): Promise<Sess> {
  const s: Sess = { token: randomBytes(32).toString('hex'), username, role, csrf: randomBytes(16).toString('hex'), tries: 0 };
  await pool.query('INSERT INTO sessions (token,username,role,csrf) VALUES (?,?,?,?)', [s.token, username, role, s.csrf]);
  if (Math.random() < 0.05) await pool.query('DELETE FROM sessions WHERE last_seen < NOW() - INTERVAL ? HOUR', [TTL_HOURS]);
  return s;
}

export const destroySession = (token: string) => pool.query('DELETE FROM sessions WHERE token=?', [token]);

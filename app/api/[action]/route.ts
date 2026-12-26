import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { pool } from '@/lib/db';
import { COOKIE, Role, Sess, createSession, destroySession, loadSession } from '@/lib/session';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 30;
type Body = Record<string, unknown>;

// Turns low-level database failures into an actionable message (no secrets included).
function dbHint(e: unknown): string | null {
  const x = e as { code?: string; message?: string };
  const c = x?.code ?? '', m = String(x?.message ?? '');
  if (['ECONNREFUSED', 'ENOTFOUND', 'ETIMEDOUT', 'EAI_AGAIN', 'ECONNRESET', 'PROTOCOL_CONNECTION_LOST'].includes(c))
    return 'Database not reachable. On Vercel, localhost MySQL does not work: use a cloud MySQL and set DATABASE_URL (or DB_HOST, DB_USER, DB_PASS, DB_NAME) in Vercel → Settings → Environment Variables, then redeploy.';
  if (c === 'ER_ACCESS_DENIED_ERROR') return 'Database login failed: check DB_USER / DB_PASS (or the user and password in DATABASE_URL).';
  if (c === 'ER_BAD_DB_ERROR') return 'Database name not found: check DB_NAME (or the database name in DATABASE_URL).';
  if (c === 'ER_NO_SUCH_TABLE') return 'Tables are missing: run "npm run db:init" once against this database.';
  if (/ssl|tls|secure transport|certificate/i.test(m + c)) return ['true', '1'].includes(process.env.DB_SSL ?? '') ? 'Secure (SSL) connection to the database failed: check the host/port, or set DB_SSL_STRICT=false if the provider uses a self-signed certificate.' : 'Database requires a secure connection: set DB_SSL=true (and check the host).';
  return null;
}
class ApiError extends Error { constructor(msg: string, public code = 400) { super(msg); } }

const str = (b: Body, k: string, max = 255) => String(b[k] ?? '').trim().slice(0, max);
const validDate = (d: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const t = new Date(d + 'T00:00:00Z');
  return !Number.isNaN(t.getTime()) && t.toISOString().slice(0, 10) === d;
};
const round2 = (n: unknown) => Math.round(Number(n) * 100) / 100;

async function audit(u: string | null, action: string, detail = '') {
  await pool.query('INSERT INTO audit_log (username,action,detail) VALUES (?,?,?)', [u ?? '-', action.slice(0, 60), detail.slice(0, 255)]);
}

async function state(s: Sess) {
  const st: Record<string, unknown> = { ok: true, csrf: s.csrf, user: s.username, role: s.role };
  if (!s.username) return st;
  const [tx] = await pool.query<RowDataPacket[]>('SELECT * FROM transactions ORDER BY tx_date, id');
  st.data = tx.map(x => ({ id: x.id, type: x.type, date: x.tx_date, cat: x.cat, desc: x.descr, amt: Number(x.amount), who: x.who, ref: x.ref, rem: x.rem, method: x.method }));
  const [cs] = await pool.query<RowDataPacket[]>('SELECT k,v FROM settings');
  const c: Record<string, string> = Object.fromEntries(cs.map(r => [r.k, r.v]));
  st.co = { name: c.company_name ?? '', addr: c.company_addr ?? '', phone: c.company_phone ?? '', mail: c.company_mail ?? '' };
  st.ob = Number(c.opening_balance ?? 0);
  if (s.role === 'admin') { const [u] = await pool.query<RowDataPacket[]>('SELECT username,role FROM users ORDER BY id'); st.users = u; }
  else st.users = [{ username: s.username, role: s.role }];
  return st;
}

const needLogin = (s: Sess) => { if (!s.username) throw new ApiError('Login required', 401); return s.username; };
const needAdmin = (s: Sess) => { if (s.role !== 'admin') throw new ApiError('Admin only', 403); return s.username as string; };

async function run(action: string, b: Body, s: Sess, setSession: (n: Sess) => void): Promise<Record<string, unknown>> {
  switch (action) {
    case 'login': {
      if (s.tries >= 8) throw new ApiError('Too many attempts', 429);
      const u = str(b, 'u', 40).toLowerCase();
      const [r] = await pool.query<RowDataPacket[]>('SELECT * FROM users WHERE username=?', [u]);
      const ok = r[0] ? await bcrypt.compare(String(b.p ?? ''), r[0].pass_hash) : await bcrypt.compare('x', '$2b$10$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi');
      if (!r[0] || !ok) {
        await pool.query('UPDATE sessions SET tries=tries+1 WHERE token=?', [s.token]);
        await audit(u, 'Login failed'); throw new ApiError('Invalid login', 401);
      }
      await destroySession(s.token);
      const n = await createSession(r[0].username, r[0].role as Role);
      setSession(n); await audit(n.username, 'Login');
      return await state(n);
    }
    case 'logout': { if (s.username) await audit(s.username, 'Logout'); await destroySession(s.token); setSession({ ...s, token: '' }); return { ok: true }; }
    case 'tx_add': {
      const u = needLogin(s);
      const type = str(b, 'type', 3), date = str(b, 'date', 10), amt = round2(b.amt);
      if (!['inc', 'exp'].includes(type) || !validDate(date) || !(amt > 0) || amt > 999999999999.99) throw new ApiError('Invalid entry');
      const cat = Math.max(0, Math.min(30, Math.trunc(Number(b.cat) || 0)));
      const [res] = await pool.query<ResultSetHeader>(
        'INSERT INTO transactions (type,tx_date,cat,descr,amount,who,ref,rem,method,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)',
        [type, date, cat, str(b, 'desc'), amt, str(b, 'who', 120), str(b, 'ref', 120), str(b, 'rem'), str(b, 'method', 40), u]);
      await audit(u, 'Add', `${type} ${date} ৳${amt} ${str(b, 'desc')}`);
      return { ok: true, id: res.insertId };
    }
    case 'tx_del': {
      const u = needLogin(s); const id = Math.trunc(Number(b.id) || 0);
      const [r] = await pool.query<RowDataPacket[]>('SELECT * FROM transactions WHERE id=?', [id]);
      if (!r[0]) throw new ApiError('Not found', 404);
      await pool.query('DELETE FROM transactions WHERE id=?', [id]);
      await audit(u, 'Delete', `${r[0].type} ${r[0].tx_date} ৳${r[0].amount} ${r[0].descr}`);
      return { ok: true };
    }
    case 'settings_save': {
      const u = needAdmin(s); const ob = round2(b.ob);
      if (!(ob >= 0)) throw new ApiError('Invalid opening balance');
      const kv: [string, string][] = [['company_name', str(b, 'name', 120)], ['company_addr', str(b, 'addr')], ['company_phone', str(b, 'phone', 40)], ['company_mail', str(b, 'mail', 120)], ['opening_balance', String(ob)]];
      for (const [k, v] of kv) await pool.query('REPLACE INTO settings (k,v) VALUES (?,?)', [k, v]);
      await audit(u, 'Settings', 'Company / opening balance');
      return { ok: true };
    }
    case 'user_add': {
      const a = needAdmin(s); const u = str(b, 'u', 40).toLowerCase(); const p = String(b.p ?? ''); const role: Role = b.role === 'admin' ? 'admin' : 'staff';
      if (!/^[a-z0-9_.-]{3,40}$/.test(u) || p.length < 6) throw new ApiError('Invalid user or password too short (min 6)');
      const [ex] = await pool.query<RowDataPacket[]>('SELECT 1 FROM users WHERE username=?', [u]);
      if (ex[0]) throw new ApiError('User exists', 409);
      await pool.query('INSERT INTO users (username,pass_hash,role) VALUES (?,?,?)', [u, await bcrypt.hash(p, 10), role]);
      await audit(a, 'Add user', `${u} (${role})`); return { ok: true };
    }
    case 'user_del': {
      const a = needAdmin(s); const u = str(b, 'u', 40).toLowerCase();
      if (u === 'admin' || u === a) throw new ApiError('Cannot delete this user', 409);
      await pool.query('DELETE FROM users WHERE username=?', [u]); await audit(a, 'Delete user', u); return { ok: true };
    }
    case 'pw_change': {
      const u = needLogin(s);
      const [r] = await pool.query<RowDataPacket[]>('SELECT pass_hash FROM users WHERE username=?', [u]);
      if (!r[0] || !(await bcrypt.compare(String(b.op ?? ''), r[0].pass_hash))) throw new ApiError('Wrong current password', 403);
      const np = String(b.np ?? ''); if (np.length < 6) throw new ApiError('Password too short (min 6)');
      await pool.query('UPDATE users SET pass_hash=? WHERE username=?', [await bcrypt.hash(np, 10), u]);
      await audit(u, 'Password changed'); return { ok: true };
    }
    case 'audit': {
      needAdmin(s);
      const [r] = await pool.query<RowDataPacket[]>('SELECT * FROM audit_log ORDER BY id DESC LIMIT 500');
      return { ok: true, rows: r.map(x => ({ t: String(x.at).slice(0, 16), u: x.username, a: x.action, d: x.detail })) };
    }
    case 'backup': {
      const u = needAdmin(s); const st = await state(s); await audit(u, 'Backup');
      return { ok: true, backup: { v: 1, data: st.data, CO: st.co, ob: st.ob } };
    }
    case 'restore': {
      const u = needAdmin(s); const bk = b.backup as Body | undefined;
      if (!bk || !Array.isArray(bk.data) || bk.data.length > 100000) throw new ApiError('Bad backup');
      const cn: PoolConnection = await pool.getConnection();
      try {
        await cn.beginTransaction();
        await cn.query('DELETE FROM transactions');
        for (const x of bk.data as Body[]) {
          const type = String(x.type ?? ''), date = String(x.date ?? ''), amt = round2(x.amt);
          if (!['inc', 'exp'].includes(type) || !validDate(date) || !(amt > 0)) throw new ApiError('Bad backup row');
          await cn.query('INSERT INTO transactions (type,tx_date,cat,descr,amount,who,ref,rem,method,created_by) VALUES (?,?,?,?,?,?,?,?,?,?)',
            [type, date, Math.max(0, Math.min(30, Math.trunc(Number(x.cat) || 0))), str(x, 'desc'), amt, str(x, 'who', 120), str(x, 'ref', 120), str(x, 'rem'), str(x, 'method', 40), u]);
        }
        const co = (bk.CO ?? {}) as Body;
        for (const [k, f] of [['company_name', 'name'], ['company_addr', 'addr'], ['company_phone', 'phone'], ['company_mail', 'mail']] as const)
          if (co[f] !== undefined) await cn.query('REPLACE INTO settings (k,v) VALUES (?,?)', [k, str(co, f)]);
        await cn.query('REPLACE INTO settings (k,v) VALUES (?,?)', ['opening_balance', String(Math.max(0, round2(bk.ob)))]);
        await cn.commit();
      } catch (e) { await cn.rollback(); throw e; } finally { cn.release(); }
      await audit(u, 'Restore'); return { ok: true };
    }
    default: throw new ApiError('Unknown action', 404);
  }
}

async function handle(req: NextRequest, ctx: { params: Promise<{ action: string }> }, method: 'GET' | 'POST') {
  const { action } = await ctx.params;
  let sess: Sess | null = null;
  let fresh = false, setCookie: string | null = null;
  const respond = (data: Record<string, unknown>, status = 200) => {
    const r = NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
    const tok = setCookie ?? (fresh && sess ? sess.token : null);
    if (tok === '') r.cookies.delete(COOKIE);
    else if (tok) r.cookies.set(COOKIE, tok, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 12 });
    return r;
  };
  try {
    sess = await loadSession(req.cookies.get(COOKIE)?.value);
    if (!sess) { sess = await createSession(); fresh = true; }
    if (action === 'bootstrap' && method === 'GET') return respond(await state(sess));
    if (method !== 'POST') throw new ApiError('POST required', 405);
    if (req.headers.get('x-csrf') !== sess.csrf) throw new ApiError('Bad CSRF token', 403);
    let body: Body = {};
    try { const j = await req.json(); if (j && typeof j === 'object') body = j; } catch { /* empty body */ }
    const out = await run(action, body, sess, n => { setCookie = n.token; sess = n; });
    return respond(out);
  } catch (e) {
    if (e instanceof ApiError) return respond({ ok: false, err: e.message }, e.code);
    console.error('petty-cash:', e);
    return respond({ ok: false, err: dbHint(e) ?? 'Server error' }, 500);
  }
}
export const GET = (r: NextRequest, c: { params: Promise<{ action: string }> }) => handle(r, c, 'GET');
export const POST = (r: NextRequest, c: { params: Promise<{ action: string }> }) => handle(r, c, 'POST');

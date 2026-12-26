# Touhid Enterprise – Petty Cash (Next.js + MySQL)

Next.js 16 (App Router) + TypeScript + MySQL/MariaDB. Same UI/design as the original HTML app.

## Structure
| Path | Purpose |
|---|---|
| `app/page.tsx`, `app/layout.tsx` | Next.js page and layout |
| `app/body.html`, `app/globals.css` | The UI markup and CSS (unchanged design) |
| `client/app.ts` | Front-end logic in TypeScript → compiled to `public/app.js` |
| `app/api/[action]/route.ts` | Backend API (login, transactions, settings, users, audit, backup/restore) |
| `lib/db.ts`, `lib/session.ts` | MySQL pool, DB-backed sessions |
| `sql/schema.sql`, `scripts/init-db.mjs` | Tables + default users |

## Run
```
npm install
cp .env.example .env.local        # edit DB_* values
npm run db:init                   # creates DB, tables, default users
npm run dev                       # http://localhost:3000
# production:
npm run build && npm start
```
Requires Node 20+ and a running MySQL/MariaDB (e.g. XAMPP).

## Default logins (change after first login: Settings → Password)
`admin / admin123`, `staff / staff123`

## Security
bcrypt passwords, prepared statements, httpOnly session cookie (12h, stored in DB), CSRF header on every write, admin-only settings/users/audit/backup/restore. For production use a dedicated MySQL user and HTTPS.

## Note
The UI is the original markup mounted by Next.js, with behaviour in `client/app.ts`. It is not yet split into React components.

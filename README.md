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

## Deploy on Vercel (cloud MySQL needed)
Vercel cannot reach `localhost` MySQL, so the database must be in the cloud (TiDB Cloud Serverless, Aiven, Railway, any MySQL host).

1. Create a MySQL database at your provider and copy its connection string: `mysql://USER:PASSWORD@HOST:PORT/DBNAME`
2. Create the tables **once** from your computer:
   ```
   DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DBNAME" DB_SSL=true npm run db:init
   ```
   (Windows PowerShell: `$env:DATABASE_URL="..."; $env:DB_SSL="true"; npm run db:init`)
3. Push the project to GitHub and import it in Vercel (Framework: Next.js; the build command `npm run build` is picked up automatically).
4. Vercel → Project → Settings → Environment Variables, add:
   - `DATABASE_URL` = the same connection string
   - `DB_SSL` = `true`
   - `DB_SSL_STRICT` = `false` only if the provider uses a self-signed certificate (e.g. Aiven)
5. Redeploy. If login still fails, the red message on the login page now tells you why (database not reachable, wrong password, missing tables, SSL).

## Default logins (change after first login: Settings → Password)
`admin / admin123`, `staff / staff123`

## Security
bcrypt passwords, prepared statements, httpOnly session cookie (12h, stored in DB), CSRF header on every write, admin-only settings/users/audit/backup/restore. For production use a dedicated MySQL user and HTTPS.

## Note
The UI is the original markup mounted by Next.js, with behaviour in `client/app.ts`. It is not yet split into React components.

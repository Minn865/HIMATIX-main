# DEVELOPMENT — HIMATIX

Panduan setup lokal, command, struktur, dan workflow.

---

## 1. Prasyarat

- Node.js LTS (diuji pada Node 24) dan npm 10+.
- MySQL 8 (lokal: Laragon `mysql-8.0.30`; alternatif: Docker Compose).
- Redis 7+ (lokal: Laragon Redis; alternatif: Docker Compose).
- Git.

> MariaDB tidak direkomendasikan karena berbeda dari target production MySQL 8.

## 2. Struktur Repository

```text
himatix/
├── frontend/                  # React + Vite + TypeScript + Tailwind CSS
│   └── src/
│       ├── app/               # provider, router
│       ├── components/        # UI reusable + layout pieces
│       ├── features/          # modul per domain (auth, events)
│       ├── hooks/
│       ├── layouts/           # public, dashboard
│       ├── lib/               # api client, utils, format
│       ├── pages/
│       ├── routes/
│       ├── services/          # pemanggilan API per domain
│       ├── stores/            # state global (auth)
│       └── types/
├── backend/                   # Express + TypeScript
│   ├── src/
│   │   ├── config/            # env, logger
│   │   ├── database/          # knex instance, migrator, seeder
│   │   ├── middleware/        # auth, rbac, error, rate limit, validate
│   │   ├── modules/           # auth, users, events, health
│   │   ├── utils/             # errors, response, tokens
│   │   ├── app.ts
│   │   └── server.ts
│   └── tests/
├── database/
│   ├── migrations/
│   └── seeds/
├── docs/
├── docker-compose.yml
└── package.json               # npm workspaces
```

## 3. Environment

Backend (`backend/.env`) — salin dari `backend/.env.example`:

```env
NODE_ENV=development
PORT=5000
APP_URL=http://localhost:5173
API_URL=http://localhost:5000
CORS_ORIGINS=http://localhost:5173

# Opsi A: DATABASE_URL (menang jika diisi)
DATABASE_URL=
# Opsi B: komponen DB
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=himatix_dev

REDIS_URL=redis://127.0.0.1:6379
JWT_ACCESS_SECRET=<32+ byte acak>
ACCESS_TOKEN_TTL=15m
REFRESH_TOKEN_TTL_DAYS=30
BCRYPT? (tidak dipakai; hashing memakai argon2id)

PAYMENT_PROVIDER=
PAYMENT_API_KEY=
PAYMENT_WEBHOOK_SECRET=
EMAIL_PROVIDER=
EMAIL_API_KEY=
EMAIL_FROM=
STORAGE_ENDPOINT=
STORAGE_REGION=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=
```

Frontend (`frontend/.env`):

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

## 4. Menjalankan Database

### Opsi A — Laragon (dipakai saat ini)

1. Buka Laragon → **Start All** (MySQL + Redis), atau jalankan `mysqld` manual.
2. Pastikan MySQL di port 3306 dan Redis di 6379.
3. Buat database bila belum ada:

```powershell
& "C:\laragon\bin\mysql\mysql-8.0.30-winx64\bin\mysql.exe" -uroot -e "CREATE DATABASE IF NOT EXISTS himatix_dev CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

### Opsi B — Docker Compose

```bash
docker compose up -d
```

MySQL tersedia di **port 3307** (menghindari konflik dengan MySQL lokal), Redis di 6379. Sesuaikan `DB_PORT=3307` dan kredensial pada `backend/.env`.

## 5. Instalasi

```powershell
npm install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Isi secret JWT di `backend/.env` (contoh generate):

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

## 6. Command

Dari root:

| Command | Fungsi |
|---|---|
| `npm run dev` | Jalankan backend (5000) + frontend (5173) bersamaan |
| `npm run dev:api` | Backend saja |
| `npm run dev:web` | Frontend saja |
| `npm run db:migrate` | Jalankan migration |
| `npm run db:rollback` | Rollback batch terakhir |
| `npm run db:seed` | Seed development (hanya `NODE_ENV != production`) |
| `npm run db:reset` | Rollback semua + migrate + seed (development) |
| `npm run lint` | ESLint backend + frontend |
| `npm run typecheck` | `tsc --noEmit` backend + frontend |
| `npm run build` | Build backend + frontend |
| `npm test` | Test backend (Vitest) |
| `npm run format` | Prettier |

## 7. Migration & Seed

- Migration berada di `database/migrations` dengan nama timestamped.
- Seed di `database/seeds`, **ditolak** jika `NODE_ENV=production`.
- Data seed diberi label `isSeed`/keterangan jelas dan hanya untuk development.
- Setiap perubahan schema wajib disertai migration + update `docs/ERD.md`.

## 8. Testing

- Framework: **Vitest** + **Supertest**.
- Test yang membutuhkan database memakai database terpisah (`himatix_test`) yang di-migrate otomatis pada setup.
- Jalankan: `npm test`.
- Test wajib tidak dinonaktifkan untuk membuat pipeline hijau.

## 9. Alur Kerja

1. Baca `AGENT.md`, `README.md`, dan dokumen terkait.
2. Kerjakan per fase; jangan mencampur banyak fase dalam satu perubahan.
3. Jalankan `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` sebelum menyatakan selesai.
4. Perbarui `docs/PROGRESS.md`.

## 10. Troubleshooting

| Gejala | Solusi |
|---|---|
| `ECONNREFUSED 3306` | MySQL belum berjalan; start Laragon/Docker |
| `ER_ACCESS_DENIED_ERROR` | Cek `DB_USER`/`DB_PASSWORD` di `backend/.env` |
| Port 5173/5000 dipakai | Ubah `PORT` (backend) atau `server.port`/`--port` (frontend) |
| Cookie refresh tidak tersimpan | Pastikan frontend dan backend di origin yang diizinkan; `credentials: 'include'` aktif |
| Migration gagal karena FK | Rollback lalu migrate ulang dari database kosong |
| `@node-rs/argon2` gagal install | Pastikan platform win32-x64/linux-x64 didukung; alternatif `bcryptjs` (dokumentasikan perubahan) |

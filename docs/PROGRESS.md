# PROGRESS — HIMATIX

Diperbarui: Phase 2/3 inti (organizer, event, tiket, order, pembayaran simulasi, check-in, admin dasar)

---

## 1. Status Fase

| Fase | Status | Catatan |
|---|---|---|
| 0 — Discovery & desain teknis | Selesai | PRD, ERD, API, SECURITY, DEVELOPMENT, PROGRESS |
| 1 — Project foundation | Selesai | Monorepo, auth/RBAC, design system, app shell, event publik |
| 2 — Organizer & event | Sebagian selesai | CRUD event + tiket oleh organizer, publish/draft; belum ada onboarding mandiri, member CRUD, media, schedule |
| 3 — Ticket inventory & order | Selesai (inti) | Ticket types, order, reservasi kuota, pembatalan, expiry |
| 4 — Payment | Simulasi | QRIS/transfer/e-wallet disimulasikan; belum ada provider/webhook |
| 5 — Ticket delivery | Sebagian | E-ticket QR dan kode manual di aplikasi; belum ada email/PDF |
| 6 — Organizer operations | Belum mulai | Coupon, laporan lanjutan, member management |
| 7 — Check-in | Selesai (inti) | Validasi token/kode, ringkasan, riwayat check-in |
| 8 — Finance | Belum mulai | Payout, refund, ledger |
| 9 — Super Admin | Sebagian | Overview, users, organizer verification; belum ada moderasi event/audit UI/role CRUD |
| 10 — Production readiness | Belum mulai | CI/CD, observability, hardening lanjutan |

## 2. Keputusan Teknis

| Topik | Keputusan | Alasan |
|---|---|---|
| ORM/migration | **Knex + mysql2** | Kontrol SQL eksplisit, migration mature |
| Database dev | **MySQL 8 (Laragon)** | Konsisten dengan target production |
| Auth | JWT access (15m, in-memory) + refresh opaque di cookie httpOnly | Mengurangi dampak XSS vs localStorage |
| Password hashing | Argon2id via `@node-rs/argon2` | Algoritma modern, prebuilt binary |
| Money | Integer rupiah | Menghindari floating point |
| Pembayaran | **Simulasi** (`qris`, `bank_transfer`, `ewallet`) | Belum ada provider; UI diberi label simulasi |
| E-ticket | QR berisi `qr_token` + kode `TIX-...` | Bisa discan atau diinput manual |
| Kuota | `ticket_types.sold_count` mencakup tiket terjual + direservasi | Reservasi 30 menit, dilepas saat cancel/expire |

## 3. Yang Sudah Dibangun

### Dokumentasi
- `docs/PRD.md`, `docs/ERD.md`, `docs/API.md`, `docs/SECURITY.md`, `docs/DEVELOPMENT.md`, `docs/PROGRESS.md`.

### Backend
- Express 5 + TypeScript modular; Zod, Helmet, CORS allowlist, rate limit, error handler terpusat.
- Knex + mysql2; migrator/seed/reset.
- Migration 13 file: users, RBAC, organizers/members, refresh tokens, audit logs, kategori, events, ticket types, orders, order items, tickets.
- Auth lengkap (register/login/refresh rotation/logout/me) + RBAC platform dan scoped organizer.
- Event publik (list/detail/kategori) dengan harga termurah dan tipe tiket.
- Organizer: overview, event CRUD/publish, ticket type CRUD/toggle, pesanan scoped.
- Order: create (reservasi kuota, maks 10 tiket), bayar simulasi, cancel, expiry, daftar/detail.
- Tiket: daftar dan detail milik user, QR token hanya untuk pemilik.
- Check-in: validasi token/kode, ringkasan, riwayat, daftar event.
- Admin: overview statistik nyata, daftar/cari user + status, daftar/verifikasi organizer.
- Audit log untuk order, pembayaran, pembatalan, check-in, aksi admin organizer.
- Seed development idempotent dengan 6 akun demo, 6 event, dan 10 tipe tiket.

### Frontend
- React 19 + Vite + TypeScript + Tailwind v4; React Router v7; TanStack Query v5.
- Design system HIMATIX (Playful Purple, Coral, Sunny, Mint, Sky, Cream, Ink).
- Halaman publik: Home, Events, Event Detail (pemilihan tiket), static pages, Login, Register.
- Customer flow: Checkout, Payment (simulasi), Order Detail + countdown/QR, My Orders, My Tickets.
- Organizer dashboard: overview, event list/create, detail edit/publish, ticket type management, orders + detail.
- Check-in dashboard: ringkasan, filter event, input token/kode, riwayat.
- Admin dashboard: overview nyata, users + status, organizers + verifikasi.
- Route guard `RequireAuth`, `RequireRole`, `RequirePermission`; navigasi publik dan dashboard sesuai peran.
- Error/loading/empty state pada alur utama.

## 4. Migrasi Database

| Migration | Isi |
|---|---|
| `...000100_create_users.ts` | users |
| `...000200_create_rbac.ts` | roles, permissions, role_permissions |
| `...000300_create_organizers.ts` | organizers, organizer_members |
| `...000400_create_user_roles.ts` | user_roles (peran platform) |
| `...000450_create_organizer_member_roles.ts` | organizer_member_roles |
| `...000500_create_refresh_tokens.ts` | refresh_tokens |
| `...000600_create_audit_logs.ts` | audit_logs |
| `...000700_create_event_categories.ts` | event_categories |
| `...000800_create_events.ts` | events |
| `...000900_create_ticket_types.ts` | ticket_types |
| `...001000_create_orders.ts` | orders |
| `...001100_create_order_items.ts` | order_items |
| `...001200_create_tickets.ts` | tickets |

## 5. Endpoint Selesai

Publik: `GET /health`, `GET /events`, `GET /events/:slug`, `GET /event-categories`.

Auth/user: `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `GET /auth/me`, `PATCH /users/me`.

Customer: `POST /orders`, `GET /orders`, `GET /orders/:orderId`, `POST /orders/:orderId/pay`, `POST /orders/:orderId/cancel`, `GET /tickets`, `GET /tickets/:code`.

Organizer: `GET /organizer/overview`, `GET/POST /organizer/events`, `GET/PATCH/DELETE /organizer/events/:eventId`, `GET/POST /organizer/events/:eventId/ticket-types`, `PATCH/DELETE /organizer/events/:eventId/ticket-types/:ticketTypeId`, `GET /organizer/orders`, `GET /organizer/orders/:orderId`.

Check-in: `GET /checkin/events`, `GET /checkin/summary`, `GET /checkin/recent`, `POST /checkin/validate`.

Admin: `GET /admin/overview`, `GET /admin/users`, `PATCH /admin/users/:userId/status`, `GET /admin/organizers`, `PATCH /admin/organizers/:organizerId/status`.

## 6. Pengujian Dijalankan

| Command | Hasil |
|---|---|
| `npm run typecheck --workspace backend` | PASS |
| `npm run typecheck --workspace frontend` | PASS |
| `npm run lint --workspace backend` | PASS (0 error) |
| `npm run lint --workspace frontend` | PASS (0 error, 3 warning react-refresh) |
| `npm test --workspace backend` | PASS, 26 test (auth 8, rbac 4, events 8, ticketing 6) |
| `npm run build --workspace backend` | PASS |
| `npm run build --workspace frontend` | PASS (warning chunk >500 kB) |

Verifikasi API manual: order dibuat → tiket `reserved` → bayar → tiket `valid` → check-in → `checked_in`; pembayaran/check-in ulang menghasilkan 409; scoping organizer dan RBAC admin terverifikasi.

## 7. Known Issues / Keterbatasan

- Pembayaran belum terintegrasi provider; status lunas hanya simulasi.
- Expiry order diproses lazy saat order/pesanan organizer dibaca, belum ada cron job.
- Belum ada email transaksi, PDF tiket, atau pengiriman tiket.
- Belum ada upload media event; banner memakai URL.
- Organizer onboarding/member management belum ada; verifikasi organizer lewat admin.
- Belum ada refund, payout, ledger, laporan finansial.
- Belum ada moderasi event dan UI audit log.
- Rate limiter masih in-memory (belum Redis store).
- Belum ada verifikasi email, reset password, dan 2FA.
- Chunk frontend >500 kB; perlu code splitting bila aplikasi membesar.

## 8. Cara Verifikasi Lokal

```powershell
# 1. Start MySQL + Redis (Laragon, atau docker compose up -d)
# 2. Isi env
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
# 3. Install + migrasi + seed
npm install
npm run db:migrate
npm run db:seed
# 4. Jalankan
npm run dev
# Web: http://localhost:5173  API: http://localhost:5000/api/v1/health
```

Akun seed development (password semua: `Password123!`):
- `customer@himatix.dev` — Customer
- `owner@himatix.dev` — Organizer Owner
- `admin@himatix.dev` — Organizer Admin
- `staff@himatix.dev` — Organizer Staff
- `checkin@himatix.dev` — Check-in Staff
- `superadmin@himatix.dev` — Super Admin

## 9. Blocker / Keputusan Dibutuhkan

- Payment gateway (Phase 4): provider, metode, model settlement, webhook.
- Object storage & email provider (Phase 5).
- Kebijakan komisi platform dan payout (Phase 8).
- Domain email pengirim dan template.

## 10. Langkah Berikutnya

1. Integrasi payment provider sandbox + webhook idempotent.
2. Job expiry order terjadwal + notifikasi.
3. Onboarding organizer dan member management.
4. Upload banner event dan email e-ticket.
5. Refund, payout, ledger, laporan organizer.
6. Moderasi event, audit log UI, role management.

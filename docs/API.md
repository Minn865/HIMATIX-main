# API — HIMATIX

**Versi:** 0.2 (Phase 2/3 inti)
**Base path:** `/api/v1`
**Format:** JSON (`application/json`)
**Auth:** Bearer access token (`Authorization: Bearer <token>`), refresh token di cookie `himatix_rt` (httpOnly).

---

## 1. Konvensi

### 1.1 Response sukses

```json
{ "success": true, "data": {} }
```

Dengan pagination:

```json
{
  "success": true,
  "data": [],
  "meta": { "page": 1, "perPage": 10, "total": 0, "totalPages": 0 }
}
```

### 1.2 Response error

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Data yang dikirim tidak valid.",
    "details": [{ "field": "email", "message": "Format email tidak valid." }]
  }
}
```

Kode: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `CONFLICT`, `RATE_LIMITED`, `INTERNAL_ERROR`.

### 1.3 Aturan umum

- Validasi backend dengan Zod; pesan error ramah pengguna.
- Waktu ISO 8601 UTC; uang integer rupiah.
- Endpoint privat wajib access token valid.
- Endpoint organizer memakai membership + permission; organizerId tidak dipercaya dari client.
- Detail internal/stack trace tidak dikirim di production.

## 2. Health & Auth

| Method | Path | Auth | Rate limit | Keterangan |
|---|---|---|---|---|
| GET | `/health` | publik | — | Status aplikasi + database |
| POST | `/auth/register` | publik | 10/jam/IP | Registrasi customer |
| POST | `/auth/login` | publik | 10/15 menit/IP+email | Login |
| POST | `/auth/refresh` | cookie | 60/15 menit/IP | Rotasi refresh token |
| POST | `/auth/logout` | cookie/access | — | Revoke refresh token |
| GET | `/auth/me` | access | — | Profil + role/permission |
| PATCH | `/users/me` | access | — | Update nama/telepon |

**POST /auth/register**

```json
{ "name": "John Doe", "email": "john@example.com", "password": "Rahasia123!", "phone": "08123456789" }
```

- Password minimal 8 karakter, kombinasi huruf dan angka.
- Response `201`: user publik + access token; cookie refresh diset.

**POST /auth/login**

```json
{ "email": "john@example.com", "password": "Rahasia123!" }
```

Response `200`: user + access token; cookie refresh diset. Gagal `401` dengan pesan generik.

**GET /auth/me** mengembalikan `user`, `roles` (platform + scoped organizer), `permissions`, dan `organizerIds`.

## 3. Event Publik

| Method | Path | Auth | Keterangan |
|---|---|---|---|
| GET | `/events` | publik | Daftar event `published` |
| GET | `/events/:slug` | publik | Detail event + tipe tiket aktif |
| GET | `/event-categories` | publik | Daftar kategori |

Query `/events`: `page`, `perPage` (maks 48), `q`, `category` (slug), `city`, `sort` (`soonest` default, `latest`), `featured` (`true`).

Response item:

```json
{
  "id": "uuid",
  "slug": "summer-fest",
  "title": "Summer Fest",
  "summary": "...",
  "bannerUrl": "https://...",
  "city": "Jakarta",
  "venueName": "GBK Senayan",
  "venueAddress": "...",
  "startsAt": "2026-03-24T10:00:00.000Z",
  "endsAt": "2026-03-24T18:00:00.000Z",
  "timezone": "Asia/Jakarta",
  "isFeatured": true,
  "minPrice": 150000,
  "category": { "id": "uuid", "name": "Konser & Musik", "slug": "konser-musik" },
  "organizer": { "id": "uuid", "name": "Soundwave", "slug": "soundwave" }
}
```

Detail menambahkan `description` dan `ticketTypes`:

```json
{
  "ticketTypes": [
    {
      "id": "uuid",
      "name": "Regular",
      "description": null,
      "price": 150000,
      "quota": 100,
      "remaining": 98,
      "maxPerOrder": 4,
      "salesStart": null,
      "salesEnd": null,
      "status": "active",
      "isOnSale": true
    }
  ]
}
```

## 4. Order & Tiket (Customer)

Semua endpoint wajib login.

| Method | Path | Keterangan |
|---|---|---|
| POST | `/orders` | Buat order; kuota direservasi 30 menit |
| GET | `/orders` | Daftar order milik user (`status`, pagination) |
| GET | `/orders/:orderId` | Detail order + tiket + QR |
| POST | `/orders/:orderId/pay` | Bayar **simulasi** |
| POST | `/orders/:orderId/cancel` | Batalkan order pending |
| GET | `/tickets` | Tiket `valid`/`checked_in` milik user |
| GET | `/tickets/:code` | Detail tiket berdasarkan kode |

**POST /orders**

```json
{
  "eventId": "uuid",
  "items": [
    {
      "ticketTypeId": "uuid",
      "quantity": 2,
      "attendees": [{ "name": "Budi" }, { "name": "Sari" }]
    }
  ],
  "buyer": { "name": "Budi", "email": "budi@example.com", "phone": "0812..." }
}
```

Aturan: maksimal 10 tiket/order; tipe tiket harus milik event; tipe tidak boleh duplikat; jumlah attendee harus sama dengan quantity; kuota harus cukup; event harus `published` dan belum mulai. Service fee Rp2.500/tiket. Tiket dibuat `reserved`.

Response `201`:

```json
{
  "orderId": "uuid",
  "orderNumber": "HTX-260324-ABC12345",
  "status": "pending",
  "subtotal": 300000,
  "serviceFee": 5000,
  "total": 305000,
  "expiresAt": "2026-03-24T10:30:00.000Z"
}
```

**POST /orders/:orderId/pay**

```json
{ "method": "qris" }
```

`method`: `qris`, `bank_transfer`, `ewallet`. Simulasi: order menjadi `paid`, tiket `reserved` menjadi `valid`, `payment_reference` dibuat, audit log `order.pay` dengan `simulated: true`. Belum ada provider/webhook.

Gagal: `409` jika order sudah dibayar/expired/cancelled.

**POST /orders/:orderId/cancel** — hanya `pending`. Kuota dikembalikan, tiket menjadi `void`.

**GET /orders/:orderId** mengembalikan ringkasan, `items`, dan `tickets` (termasuk `qrToken` untuk pemilik). QR hanya ditampilkan frontend saat tiket `valid`/`checked_in`.

## 5. Organizer

Wajib login + membership organizer. Permission: `event:read`, `event:write`, `event:publish`, `order:read`.

| Method | Path | Permission |
|---|---|---|
| GET | `/organizer/overview` | event:read |
| GET | `/organizer/events` | event:read |
| POST | `/organizer/events` | event:write |
| GET | `/organizer/events/:eventId` | event:read |
| PATCH | `/organizer/events/:eventId` | event:write |
| DELETE | `/organizer/events/:eventId` | event:write |
| GET | `/organizer/events/:eventId/ticket-types` | event:read |
| POST | `/organizer/events/:eventId/ticket-types` | event:write |
| PATCH | `/organizer/events/:eventId/ticket-types/:ticketTypeId` | event:write |
| DELETE | `/organizer/events/:eventId/ticket-types/:ticketTypeId` | event:write |
| GET | `/organizer/orders` | order:read |
| GET | `/organizer/orders/:orderId` | order:read |

**Overview** mengembalikan `events`, `publishedEvents`, `draftEvents`, `ticketQuota`, `ticketsReserved`, `ticketsSold`, `paidOrders`, `pendingOrders`, `revenue`, `recentOrders`.

**POST /organizer/events**

```json
{
  "organizerId": "uuid",
  "categoryId": "uuid",
  "title": "Workshop UI",
  "summary": "Ringkasan",
  "description": "Deskripsi",
  "bannerUrl": "https://example.com/banner.jpg",
  "venueName": "Aula",
  "venueAddress": "Jl. Contoh",
  "city": "Bandung",
  "startsAt": "2026-04-01T02:00:00.000Z",
  "endsAt": "2026-04-01T05:00:00.000Z",
  "timezone": "Asia/Jakarta"
}
```

`organizerId` harus organizer yang boleh diakses user. Event baru `draft`.

**PATCH** menerima field yang sama (partial) + `status` (`draft`,`published`,`cancelled`). Publish membutuhkan permission `event:publish`. Event dengan order biasanya tidak boleh dihapus (validasi service).

**POST ticket type**

```json
{
  "name": "Regular",
  "description": "Akses umum",
  "price": 150000,
  "quota": 100,
  "maxPerOrder": 4,
  "salesStart": null,
  "salesEnd": null,
  "status": "active",
  "sortOrder": 0
}
```

`price` integer rupiah 0..100.000.000; `quota` 1..100.000; `maxPerOrder` 1..10.

**GET /organizer/orders**: filter `status`, `eventId`, `q` (nomor order/nama/email pembeli), pagination. Detail organizer tidak menyertakan `qrToken`.

## 6. Check-in

Wajib login + permission `ticket:checkin`. Scope organizer dari membership.

| Method | Path | Keterangan |
|---|---|---|
| GET | `/checkin/events` | Event milik organizer |
| GET | `/checkin/summary?eventId=` | `issued`, `checkedIn`, `remaining` |
| GET | `/checkin/recent?eventId=&limit=` | Check-in terbaru (maks 30) |
| POST | `/checkin/validate` | Validasi token QR atau kode tiket |

**POST /checkin/validate**

```json
{ "token": "qr_token atau TIX-XXXXXXXX" }
```

Response `200`: data tiket dengan `status: "checked_in"` dan `checkedInAt`. Gagal:

- `404` tiket tidak ditemukan.
- `403` tiket milik organizer lain.
- `409` sudah check-in / tiket belum aktif atau void.

Perubahan status memakai transaksi + row lock; audit log `ticket.checkin`.

## 7. Admin

Wajib login. `user:manage` untuk overview/users; `organizer:verify` untuk organizers.

| Method | Path | Permission |
|---|---|---|
| GET | `/admin/overview` | user:manage |
| GET | `/admin/users` | user:manage |
| PATCH | `/admin/users/:userId/status` | user:manage |
| GET | `/admin/organizers` | organizer:verify |
| PATCH | `/admin/organizers/:organizerId/status` | organizer:verify |

**Overview**: `users`, `organizers`, `pendingOrganizers`, `events`, `publishedEvents`, `paidOrders`, `pendingOrders`, `revenue`, `ticketsSold`.

**GET /admin/users**: query `page`, `perPage`, `q` (nama/email), `status` (`active`,`disabled`). Item berisi `roles` platform + organizer-scoped.

**PATCH /admin/users/:userId/status**

```json
{ "status": "disabled" }
```

Admin tidak dapat mengubah status akunnya sendiri (`409`).

**GET /admin/organizers**: daftar organizer + owner, jumlah event, status verifikasi.

**PATCH /admin/organizers/:organizerId/status**

```json
{ "status": "verified" }
```

`status`: `pending`, `verified`, `rejected`. `verified_at` diisi hanya saat verified. Audit log dicatat.

## 8. Permission

| Permission | Peran default |
|---|---|
| `profile:read` / `profile:write` | semua |
| `event:read` | publik / organizer member |
| `event:write` | organizer_owner, organizer_admin |
| `event:publish` | organizer_owner |
| `order:read` | organizer_owner, organizer_admin, organizer_staff |
| `order:manage` | organizer_owner |
| `ticket:checkin` | checkin_staff |
| `user:manage` | super_admin |
| `organizer:verify` | super_admin |
| `audit:read` | super_admin |

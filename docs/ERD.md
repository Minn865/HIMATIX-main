# ERD — HIMATIX

**Versi:** 0.2 (Phase 2/3 inti)
**Database:** MySQL 8 (InnoDB, utf8mb4_unicode_ci)

---

## 1. Konvensi

- **Primary key:** `CHAR(36)` UUID untuk entitas domain; `BIGINT UNSIGNED AUTO_INCREMENT` untuk log append-only.
- **Foreign key:** `RESTRICT` default; `CASCADE` hanya untuk data turunan aman (order items, tiket, membership).
- **Uang:** `INT UNSIGNED`/`BIGINT` integer rupiah. Tidak memakai FLOAT/DOUBLE.
- **Waktu:** `DATETIME(3)` dalam UTC; konversi timezone di layer aplikasi.
- **Soft delete:** `events`, `organizers` via `deleted_at`. Data order/tiket/audit tidak dihapus.
- **Status:** `VARCHAR` + validasi Zod (bukan ENUM database) agar mudah berevolusi.

## 2. Diagram Relasi

```
users 1---N refresh_tokens
users 1---N audit_logs (actor)
users 1---N user_roles N---1 roles
roles 1---N role_permissions N---1 permissions
users 1---N organizer_members N---1 organizers
organizers 1---N organizer_member_roles N---1 roles
organizers 1---N events
event_categories 1---N events
events 1---N ticket_types
events 1---N orders
users 1---N orders
orders 1---N order_items N---1 ticket_types
orders 1---N tickets
order_items 1---N tickets
ticket_types 1---N tickets
users 1---N tickets (pemilik)
```

## 3. Tabel

### 3.1 `users`

| Kolom | Tipe | Constraint |
|---|---|---|
| id | CHAR(36) | PK |
| name | VARCHAR(120) | NOT NULL |
| email | VARCHAR(190) | NOT NULL, UNIQUE |
| password_hash | VARCHAR(255) | NOT NULL |
| phone | VARCHAR(32) | NULL |
| avatar_url | VARCHAR(500) | NULL |
| status | VARCHAR(20) | DEFAULT `active` (`active`,`disabled`) |
| email_verified_at | DATETIME(3) | NULL |
| last_login_at | DATETIME(3) | NULL |
| created_at / updated_at | DATETIME(3) | NOT NULL |

Index: `status`.

### 3.2 `roles`, `permissions`, `role_permissions`

- `roles`: id PK, key UNIQUE (`customer`,`organizer_owner`,`organizer_admin`,`organizer_staff`,`checkin_staff`,`super_admin`), name, description, is_system, timestamps.
- `permissions`: id PK, key UNIQUE (`event:read`,`event:write`,`event:publish`,`order:read`,`order:manage`,`ticket:checkin`,`user:manage`,`organizer:verify`), description, timestamps.
- `role_permissions`: PK komposit (`role_id`,`permission_id`).

### 3.3 `user_roles` (peran platform)

PK komposit (`user_id`,`role_id`). `assigned_by` FK users SET NULL, `created_at`. Organizer scope tidak disimpan di sini.

### 3.4 `organizers` dan `organizer_members`

**organizers:** id PK, owner_user_id FK users, name, slug UNIQUE, description, logo_url, status (`pending`,`verified`,`rejected`,`suspended`), verified_at, timestamps, deleted_at.

**organizer_members:** PK komposit (`organizer_id`,`user_id`), title, created_at. FK cascade ke organizers/users.

**organizer_member_roles:** PK komposit (`organizer_id`,`user_id`,`role_id`). FK ke `organizer_members(organizer_id,user_id)` cascade, role RESTRICT, `assigned_by` SET NULL. Inilah sumber peran organizer yang di-scope.

### 3.5 `refresh_tokens`

id BIGINT PK AI, user_id FK cascade, token_hash CHAR(64) UNIQUE (SHA-256), family_id, user_agent, ip_address, expires_at, revoked_at, replaced_by_id, created_at.

Index: `user_id`, `expires_at`, `family_id`.

### 3.6 `audit_logs`

id BIGINT PK AI, actor_user_id FK users SET NULL, action, target_type, target_id, metadata JSON, ip_address, user_agent, created_at.

Contoh aksi: `auth.login`, `order.create`, `order.pay`, `order.cancel`, `ticket.checkin`, `admin.user.status`, `admin.organizer.status`.

### 3.7 `event_categories`

id PK, name, slug UNIQUE, icon, sort_order, timestamps.

### 3.8 `events`

| Kolom | Tipe | Catatan |
|---|---|---|
| id | CHAR(36) | PK |
| organizer_id | CHAR(36) | FK organizers |
| category_id | CHAR(36) | FK event_categories |
| title | VARCHAR(180) | NOT NULL |
| slug | VARCHAR(200) | UNIQUE |
| summary | VARCHAR(300) | NULL |
| description | TEXT | NULL |
| banner_url | VARCHAR(500) | NULL (URL, belum upload) |
| venue_name / venue_address / city | VARCHAR | NULL |
| starts_at / ends_at | DATETIME(3) | NOT NULL |
| timezone | VARCHAR(64) | DEFAULT `Asia/Jakarta` |
| status | VARCHAR(20) | `draft`,`published`,`cancelled` |
| is_featured | BOOLEAN | DEFAULT false |
| published_at | DATETIME(3) | NULL |
| created_at / updated_at / deleted_at | DATETIME(3) | |

Index: (`status`,`starts_at`), `is_featured`, `category_id`, `organizer_id`, `city`.

### 3.9 `ticket_types`

| Kolom | Tipe | Catatan |
|---|---|---|
| id | CHAR(36) | PK |
| event_id | CHAR(36) | FK events CASCADE |
| name | VARCHAR(100) | |
| description | VARCHAR(300) | NULL |
| price | INT UNSIGNED | Rupiah |
| quota | INT UNSIGNED | Kuota total |
| sold_count | INT UNSIGNED | Terjual + **direservasi** |
| max_per_order | INT UNSIGNED | DEFAULT 4 |
| sales_start / sales_end | DATETIME(3) | NULL |
| status | VARCHAR(20) | `active`,`inactive` |
| sort_order | INT | DEFAULT 0 |
| created_at / updated_at | DATETIME(3) | |

Index: (`event_id`,`status`). Tidak ada kolom `reserved` terpisah; reservasi menambah `sold_count`.

### 3.10 `orders`

| Kolom | Tipe | Catatan |
|---|---|---|
| id | CHAR(36) | PK |
| order_number | VARCHAR(32) | UNIQUE |
| user_id | CHAR(36) | FK users RESTRICT |
| event_id | CHAR(36) | FK events RESTRICT |
| status | VARCHAR(20) | `pending`,`paid`,`cancelled`,`expired`,`refunded` |
| subtotal / service_fee / total | INT UNSIGNED | Rupiah |
| currency | CHAR(3) | DEFAULT `IDR` |
| payment_method | VARCHAR(30) | `qris`,`bank_transfer`,`ewallet` (simulasi) |
| payment_reference | VARCHAR(100) | Referensi simulasi |
| paid_at | DATETIME(3) | NULL |
| expires_at | DATETIME(3) | NOT NULL (TTL 30 menit) |
| created_at / updated_at | DATETIME(3) | |

Index: (`user_id`,`created_at`), (`event_id`,`status`), (`status`,`expires_at`). Tidak ada snapshot buyer; nama/email pemesan dibaca dari `users`.

### 3.11 `order_items`

id PK, order_id FK cascade, ticket_type_id FK RESTRICT, ticket_type_name (snapshot), unit_price, quantity, subtotal, created_at.

Snapshot nama/harga menjaga riwayat saat tipe tiket berubah.

### 3.12 `tickets`

| Kolom | Tipe | Catatan |
|---|---|---|
| id | CHAR(36) | PK |
| order_id | CHAR(36) | FK orders CASCADE |
| order_item_id | CHAR(36) | FK order_items CASCADE |
| event_id | CHAR(36) | FK events RESTRICT |
| ticket_type_id | CHAR(36) | FK ticket_types RESTRICT |
| user_id | CHAR(36) | FK users RESTRICT |
| code | VARCHAR(32) | UNIQUE, kode manual `TIX-...` |
| qr_token | VARCHAR(80) | UNIQUE, isi QR |
| attendee_name | VARCHAR(120) | NOT NULL |
| attendee_email | VARCHAR(190) | NULL |
| status | VARCHAR(20) | `reserved`,`valid`,`checked_in`,`void` |
| checked_in_at | DATETIME(3) | NULL |
| checked_in_by | CHAR(36) | FK users SET NULL |
| created_at / updated_at | DATETIME(3) | |

Index: (`event_id`,`status`), `order_id`, (`user_id`,`status`), `ticket_type_id`.

## 4. Alur Status

```
order: pending -> paid
       pending -> cancelled (user)
       pending -> expired (lazy expiry)
ticket: reserved -> valid (order paid)
        reserved -> void (cancel/expire)
        valid -> checked_in (check-in)
```

Kuota: `sold_count + qty` saat order dibuat; `sold_count - qty` saat cancel/expire. Tiket hanya dapat check-in saat `valid`, dan perubahan status dilakukan dalam transaksi dengan row lock.

## 5. Tabel Belum Ada

| Fase | Tabel rencana |
|---|---|
| 2 lanjutan | schedules, speakers, registration_fields, media event |
| 4 | payments, payment_webhook_events |
| 5 | notifications, email outbox |
| 6 | coupons, coupon_redemptions |
| 8 | organizer_bank_accounts, payouts, refunds, ledger_entries |
| 9 | support_tickets, platform_settings |

## 6. Catatan Penting

- QR memakai `qr_token` acak; kode manual memakai `code`. Keduanya divalidasi server.
- `tickets.qr_token` disimpan polos saat ini (belum hash); lihat docs/SECURITY.md untuk hardening.
- Belum ada tabel `payments`; pembayaran hanya mengubah status order dan tiket.
- Expiry berjalan lazy saat daftar/detail order dibaca, bukan cron.

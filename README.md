# HIMATIX

**HIMATIX** adalah platform ticketing event multi-organizer yang memungkinkan penyelenggara membuat dan mengelola event, menjual tiket secara online, memantau transaksi, serta melakukan check-in peserta menggunakan QR code.

Platform ini dirancang untuk berbagai jenis acara, mulai dari seminar, konser, festival, workshop, kompetisi, pameran, hingga acara komunitas.

> **Status proyek:** Pengembangan bertahap menuju aplikasi production-ready. Fitur yang belum terhubung ke backend, payment gateway, email provider, atau layanan eksternal tidak boleh ditampilkan seolah-olah sudah berfungsi.

---

## 1. Tujuan Produk

Membangun platform ticketing yang:
- Memungkinkan banyak organizer mengelola event dari satu platform.
- Memudahkan pengunjung menemukan event dan membeli tiket.
- Mendukung pembayaran digital Indonesia melalui payment gateway.
- Menghasilkan tiket elektronik dengan QR code unik.
- Memungkinkan petugas memvalidasi tiket saat check-in.
- Menyediakan pengelolaan transaksi, refund, komisi, dan pencairan dana.
- Menyediakan panel Super Admin untuk mengelola keseluruhan platform.

## 2. Pengguna dan Hak Akses

| Peran | Tanggung jawab |
|---|---|
| Customer | Menjelajahi event, memesan tiket, membayar, melihat tiket, dan mengelola profil |
| Organizer Owner | Mengelola organisasi, anggota, event, tiket, transaksi, dan laporan |
| Organizer Admin | Mengelola operasional organisasi sesuai izin |
| Organizer Staff | Mengakses tugas operasional yang diberikan |
| Check-in Staff | Memindai QR dan memvalidasi tiket pada event yang ditugaskan |
| Super Admin | Mengelola pengguna, organizer, event, pembayaran, refund, payout, dan konfigurasi platform |

Gunakan Role-Based Access Control (RBAC). Semua akses data organizer harus dibatasi berdasarkan keanggotaan dan izin pengguna pada organizer tersebut.

## 3. Fitur Utama

### Website Customer
- Homepage dan event pilihan.
- Pencarian, kategori, filter, dan pengurutan event.
- Halaman detail event, jadwal, lokasi, organizer, dan tipe tiket.
- Registrasi, login, dan pemulihan akun.
- Checkout dan pembayaran.
- Riwayat pesanan dan status pembayaran.
- Dompet/daftar tiket elektronik.
- QR code tiket dan detail peserta.
- Profil, notifikasi, bantuan, serta halaman legal.

### Dashboard Organizer
- Ringkasan performa event dan penjualan.
- Membuat, mengubah, menerbitkan, menjadwalkan, dan mengarsipkan event.
- Mengelola tipe tiket, harga, kuota, periode penjualan, dan batas pembelian.
- Formulir pendaftaran khusus.
- Mengelola pesanan dan peserta.
- Kupon dan diskon.
- Anggota tim dan petugas check-in.
- Statistik penjualan, kehadiran, dan laporan.
- Informasi saldo, komisi, refund, dan pencairan dana sesuai dukungan payment provider.

### Dashboard Check-in Staff
- Daftar event yang ditugaskan.
- Pemindai QR melalui kamera perangkat.
- Pencarian tiket manual sebagai alternatif.
- Validasi status tiket.
- Riwayat check-in.
- Penanganan tiket sudah digunakan, dibatalkan, atau tidak valid.

### Dashboard Super Admin
- Pengelolaan pengguna dan role.
- Verifikasi organizer.
- Moderasi event dan kategori.
- Monitoring order, pembayaran, webhook, dan refund.
- Pengelolaan komisi dan payout.
- Pengelolaan tiket bantuan.
- Audit log dan pengaturan platform.

## 4. Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React, Vite, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express, TypeScript |
| Database | MySQL 8 |
| Queue dan cache | Redis + BullMQ |
| Penyimpanan file | Object storage yang kompatibel S3 |
| Pembayaran | Payment gateway dengan adapter/provider abstraction |
| QR ticket | Library QR generation dan QR scanner |
| Email | Email provider melalui adapter |
| API | REST API dengan prefix `/api/v1` |

### Keputusan teknis yang wajib ditetapkan sebelum implementasi database

Pilih satu ORM/query builder dan migration tool, dokumentasikan alasannya, lalu gunakan konsisten. Kandidat yang dapat dievaluasi: Prisma, Drizzle, atau Knex. Jangan mencampur beberapa ORM tanpa alasan arsitektural.

## 5. Prinsip Desain

Karakter visual HIMATIX:
- Playful, colorful, energik, dan modern.
- Tetap mudah dibaca dan nyaman digunakan.
- Memiliki hierarki visual yang jelas.
- Responsif untuk mobile, tablet, dan desktop.
- Menggunakan komponen UI konsisten.
- Memiliki loading, empty, success, dan error state yang dirancang dengan baik.
- Mengutamakan aksesibilitas, kontras, dan navigasi yang jelas.

Hindari tampilan dashboard generik yang hanya berisi kartu statistik. Setiap halaman harus dirancang sesuai kebutuhan dan alur kerja penggunanya.

## 6. Arsitektur Repository

Struktur awal yang disarankan:

```text
himatix/
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── lib/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── stores/
│   │   ├── types/
│   │   └── main.tsx
│   ├── public/
│   ├── .env.example
│   └── package.json
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── database/
│   │   ├── middleware/
│   │   ├── modules/
│   │   ├── queues/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── tests/
│   ├── .env.example
│   └── package.json
├── database/
│   ├── migrations/
│   └── seeds/
├── docs/
│   ├── PRD.md
│   ├── ERD.md
│   ├── API.md
│   ├── SECURITY.md
│   ├── DEVELOPMENT.md
│   └── PROGRESS.md
├── infrastructure/
├── docker-compose.yml
├── .gitignore
├── AGENT.md
└── README.md
```

Struktur ini adalah pedoman awal. Agent boleh mengusulkan perubahan berdasarkan kebutuhan nyata, tetapi harus menjelaskan alasannya dan memperbarui dokumentasi.

## 7. Modul Data Inti

Rancang skema database yang ternormalisasi dan memiliki foreign key, unique constraint, index, serta timestamp yang sesuai.

Entitas awal:
- `users`, `roles`, `permissions`, `role_permissions`, `user_roles`
- `organizers`, `organizer_members`
- `event_categories`, `events`, `speakers`, `schedules`
- `ticket_types`, `ticket_reservations`, `reservation_items`
- `registration_fields`, `attendee_answers`
- `orders`, `order_items`, `payments`, `payment_webhook_events`
- `refunds`, `tickets`, `event_staff`, `check_ins`
- `coupons`, `coupon_redemptions`
- `organizer_bank_accounts`, `payouts`, `ledger_entries`
- `notifications`, `audit_logs`, `support_tickets`

Nama tabel dan relasi final harus ditentukan dalam `docs/ERD.md` sebelum migration utama dibuat.

## 8. Persyaratan Bisnis Kritis

### Reservasi dan stok tiket
- Gunakan reservasi sementara dengan waktu kedaluwarsa.
- Cegah overselling menggunakan transaksi database, row locking, atau strategi atomic update yang terbukti aman untuk konkurensi.
- Stok harus dilepas kembali ketika reservasi kedaluwarsa atau pembayaran gagal.
- Jangan hanya mengandalkan validasi stok di frontend.

### Pembayaran
- Integrasikan payment gateway melalui adapter agar provider dapat diganti tanpa menulis ulang alur order.
- Gunakan sandbox selama pengembangan.
- Verifikasi signature webhook.
- Terapkan idempotency untuk mencegah pemrosesan event pembayaran berulang.
- Jangan menerbitkan tiket hanya berdasarkan redirect atau klaim sukses dari frontend.
- Status pembayaran harus berasal dari callback/webhook terverifikasi atau pemeriksaan server-to-server yang didukung provider.
- Simpan payload webhook yang diperlukan secara aman untuk audit, dengan menyaring data sensitif.

### Tiket dan check-in
- Setiap tiket memiliki token acak yang sulit ditebak dan unik.
- Jangan menggunakan ID database berurutan sebagai satu-satunya rahasia QR.
- Terapkan validasi server-side.
- Check-in harus atomic agar satu tiket tidak dapat digunakan dua kali.
- Simpan petugas, waktu, event, dan hasil validasi dalam riwayat check-in.

### Keuangan
- Gunakan ledger transaksi yang append-only untuk pencatatan finansial.
- Pisahkan nilai bruto, biaya payment gateway, komisi platform, refund, kewajiban organizer, dan payout.
- Jangan mengubah atau menghapus catatan ledger yang sudah final; gunakan entri koreksi.
- Dukungan split settlement atau payout otomatis harus mengikuti kemampuan dan ketentuan provider serta hasil kajian legal/operasional. Jangan mengasumsikan fitur tersebut tersedia.

## 9. Menjalankan Proyek

### Prasyarat
- Node.js versi LTS yang didukung proyek.
- npm.
- MySQL 8.
- Redis.
- Git.
- Docker Desktop (opsional, jika memakai Docker Compose).

### Instalasi

```bash
git clone <URL_REPOSITORY>
cd himatix
```

Instalasi frontend dan backend dilakukan sesuai `package.json` masing-masing:

```bash
cd frontend
npm install
```

```bash
cd ../backend
npm install
```

Buat file environment dari contoh:

```bash
# Windows PowerShell
Copy-Item frontend/.env.example frontend/.env
Copy-Item backend/.env.example backend/.env
```

Isi konfigurasi lokal sesuai layanan yang benar-benar digunakan. Jangan commit file `.env`.

Jalankan migration dan seed hanya setelah script serta tool database telah dibuat dan ditinjau:

```bash
# Jalankan dari folder backend setelah script tersedia
npm run db:migrate
npm run db:seed
```

Jalankan aplikasi menggunakan script yang didefinisikan dalam `package.json`:

```bash
# Terminal frontend
npm run dev

# Terminal backend
npm run dev
```

> Perintah migration, seed, test, dan development di atas merupakan target script yang harus disediakan oleh implementasi. Jangan menganggapnya sudah tersedia sebelum memeriksa `package.json`.

## 10. Environment Variables

Buat `.env.example` tanpa secret sungguhan. Contoh nama konfigurasi:

### Backend

```env
NODE_ENV=development
PORT=5000
APP_URL=http://localhost:5173
API_URL=http://localhost:5000

DATABASE_URL=
REDIS_URL=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=

STORAGE_ENDPOINT=
STORAGE_REGION=
STORAGE_BUCKET=
STORAGE_ACCESS_KEY=
STORAGE_SECRET_KEY=

PAYMENT_PROVIDER=
PAYMENT_API_KEY=
PAYMENT_WEBHOOK_SECRET=

EMAIL_PROVIDER=
EMAIL_API_KEY=
EMAIL_FROM=
```

### Frontend

```env
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

Sesuaikan nama variabel dengan implementasi final. Secret hanya disimpan di environment backend/secret manager, tidak pernah di bundle frontend.

## 11. API Convention

- Prefix: `/api/v1`
- Format respons konsisten.
- Validasi request dilakukan di backend.
- Gunakan HTTP status code yang tepat.
- Terapkan pagination, filter, dan sorting untuk daftar data.
- Dokumentasikan request, response, error, dan permission pada `docs/API.md`.
- Endpoint webhook harus memiliki verifikasi signature dan idempotency.

Kelompok endpoint awal:
- `/auth`
- `/users`
- `/events`
- `/organizers`
- `/reservations`
- `/orders`
- `/payments`
- `/webhooks`
- `/tickets`
- `/check-ins`
- `/coupons`
- `/reports`
- `/payouts`
- `/admin`

## 12. Testing dan Quality Gate

Minimal siapkan:
- Unit test untuk business logic.
- Integration test untuk API dan database.
- Test otorisasi dan isolasi data antar-organizer.
- Test reservasi bersamaan untuk memastikan tidak overselling.
- Test webhook duplikat, tidak valid, dan terlambat.
- Test penerbitan tiket setelah pembayaran terverifikasi.
- Test check-in ganda.
- Test refund dan ledger.
- End-to-end test untuk alur customer dan organizer.
- Lint, typecheck, dan build.

Jangan menandai fase selesai jika test penting gagal atau alur utama belum dapat dijalankan.

## 13. Roadmap Pengembangan

| Fase | Fokus | Hasil yang diharapkan |
|---|---|---|
| 0 | Audit kebutuhan dan arsitektur | PRD, ERD, API plan, keputusan stack |
| 1 | Fondasi proyek, database, auth, RBAC | Aplikasi dapat dijalankan dan akses terproteksi |
| 2 | Organizer dan event management | Organizer dapat mengelola event |
| 3 | Tiket, reservasi, order, checkout | Stok dan pesanan berjalan aman |
| 4 | Payment gateway dan webhook | Pembayaran sandbox terverifikasi |
| 5 | E-ticket, QR, email, customer area | Tiket diterbitkan dan dapat diakses |
| 6 | Organizer operations dan analytics | Peserta, transaksi, kupon, laporan |
| 7 | QR scanner dan check-in | Validasi tiket berjalan |
| 8 | Refund, ledger, payout | Alur keuangan terdokumentasi |
| 9 | Super Admin | Operasional platform terkelola |
| 10 | Hardening dan deployment | Security review, monitoring, backup, deployment |

Fase dapat dipecah menjadi task lebih kecil. Jangan melewati dependency penting demi mengejar tampilan.

## 14. Dokumentasi Wajib

Dokumen yang harus selalu diperbarui:
- `docs/PRD.md` — kebutuhan produk dan acceptance criteria.
- `docs/ERD.md` — tabel, relasi, constraint, dan indeks.
- `docs/API.md` — kontrak API.
- `docs/SECURITY.md` — autentikasi, otorisasi, threat model, secret, dan perlindungan data.
- `docs/DEVELOPMENT.md` — setup lokal, command, dan workflow.
- `docs/PROGRESS.md` — status fase, task, test, keputusan, dan blocker.

## 15. Aturan Kontribusi

1. Baca `AGENT.md` sebelum melakukan perubahan.
2. Jangan menghapus fitur atau file yang sudah ada tanpa alasan dan persetujuan.
3. Jangan membuat tombol, form, atau menu palsu.
4. Jangan menaruh secret di source code atau repository.
5. Jangan memakai data dummy sebagai pengganti integrasi yang diklaim selesai.
6. Perubahan schema harus disertai migration dan dokumentasi.
7. Setiap endpoint harus memiliki validasi dan authorization yang sesuai.
8. Jalankan lint, typecheck, test, dan build yang tersedia sebelum menyatakan selesai.
9. Laporkan file yang diubah, hasil test, cara mencoba, dan pekerjaan yang belum selesai.
10. Kerjakan bertahap dan pastikan aplikasi tetap dapat dijalankan setelah setiap fase.

---

**HIMATIX — Discover Events. Get Your Ticket. Be There.**

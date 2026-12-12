# PRD — HIMATIX

**Versi:** 0.1 (Phase 0)
**Status:** Baseline requirement untuk Phase 0–1. Akan diperbarui per fase.
**Produk:** HIMATIX — platform ticketing event multi-organizer.
**Tagline:** Discover Events. Get Your Ticket. Be There.

---

## 1. Ringkasan Produk

HIMATIX menghubungkan penyelenggara event (organizer) dengan audiens dalam satu platform: discovery event, pembelian tiket, pembayaran digital, tiket elektronik ber-QR, check-in di lokasi, serta pengelolaan transaksi dan keuangan bagi organizer.

Karakter visual: playful, colorful, energik, modern, tetap profesional dan mudah dibaca. Palet dan komponen mengikuti `Panduan Desain Colorful HIMATIX.png`.

## 2. Tujuan

1. Menyediakan kanal penjualan tiket yang aman dan mudah bagi organizer.
2. Memberi pengalaman discovery dan checkout yang cepat bagi customer.
3. Menjamin integritas stok tiket (tanpa overselling) dan status pembayaran.
4. Menyediakan validasi tiket check-in yang tidak dapat dipakai dua kali.
5. Menyediakan laporan penjualan, kehadiran, dan keuangan yang dapat diaudit.

## 3. Persona dan Peran

| Peran | Ringkasan |
|---|---|
| Customer | Menjelajah event, membeli tiket, membayar, menyimpan tiket, mengelola profil |
| Organizer Owner | Pemilik organisasi; akses penuh atas data organizer |
| Organizer Admin | Operasional organizer sesuai izin |
| Organizer Staff | Tugas terbatas (mis. melihat pesanan, mengelola konten) |
| Check-in Staff | Memindai/mencari tiket dan validasi check-in pada event yang ditugaskan |
| Super Admin | Moderasi platform, pengguna, organizer, pembayaran, refund, payout, audit |

Prinsip: RBAC + least privilege. Semua data organizer diisolasi berdasarkan membership dan permission. Otorisasi wajib di backend.

## 4. Modul dan Acceptance Criteria

### 4.1 Customer Website

| Fitur | Acceptance criteria |
|---|---|
| Homepage | Menampilkan hero, kategori, event populer dari API; loading/empty/error state nyata; responsif |
| Discovery & search | Pencarian, filter kategori, sorting; pagination; hasil dari backend |
| Event detail | Info event, jadwal, venue, organizer, tipe tiket dengan harga & kuota real-time |
| Autentikasi | Register, login, logout, refresh sesi; validasi dan pesan error jelas |
| Checkout | Reservasi tiket dengan expiry, ringkasan harga server-side, batas pembelian |
| Pembayaran | Hanya metode yang didukung provider; sukses ditentukan webhook terverifikasi |
| Orders | Riwayat pesanan + status; detail pesanan |
| E-ticket | Token unik ber-entropi tinggi, QR, status tiket |
| Profil & notifikasi | Edit profil; daftar notifikasi |
| Bantuan & legal | Halaman statis informatif |

### 4.2 Organizer Dashboard

| Fitur | Acceptance criteria |
|---|---|
| Overview | Ringkasan penjualan, tiket terjual, peserta, event aktif dari data nyata |
| Event CRUD | Draft → publish/unpublish → archive; validasi field wajib |
| Wizard event | Langkah info, jadwal/venue, tipe tiket, formulir, review |
| Ticket types | Harga, kuota, periode jual, batas pembelian; konsisten dengan inventori |
| Formulir pendaftaran | Field kustom per event; jawaban peserta tersimpan |
| Orders & attendees | Daftar, filter, detail, export |
| Kupon | Kode unik, diskon, kuota, periode, batas pemakaian |
| Tim & staff | Undang anggota, atur peran/permission, tugaskan check-in |
| Analytics & laporan | Penjualan, kehadiran, sumber; filter periode |
| Finance | Saldo, komisi, refund, payout sesuai kemampuan provider |

### 4.3 Check-in Staff

| Fitur | Acceptance criteria |
|---|---|
| Event ditugaskan | Hanya event yang ditugaskan |
| QR scanner | Validasi via backend; tidak mengandalkan hasil scan lokal |
| Pencarian manual | Cari berdasarkan kode/email/nomor pesanan |
| Validasi tiket | Tolak tiket belum valid/refund/batal/sudah dipakai |
| Riwayat check-in | Menyimpan event, tiket, staff, waktu, hasil |

### 4.4 Super Admin

Pengguna & role, verifikasi organizer, moderasi event/kategori, monitoring order/pembayaran/webhook/refund, komisi & payout, support ticket, audit log, pengaturan platform.

## 5. Alur Utama

### 5.1 Customer checkout (target Phase 3–5)
1. Customer memilih tipe tiket dan jumlah.
2. Server membuat reservasi dengan expiry dan mengunci stok secara atomik.
3. Customer melanjutkan ke pembayaran; server membuat transaksi di provider.
4. Provider mengirim webhook; server memverifikasi signature + idempotency.
5. Jika sukses, order paid dan tiket diterbitkan; jika gagal/expired, stok dilepas.
6. Customer menerima e-ticket dan email.

### 5.2 Check-in (target Phase 7)
1. Staff membuka event yang ditugaskan.
2. Scan QR / cari manual.
3. Server memvalidasi token dan status tiket secara atomik.
4. Hasil sukses/gagal ditampilkan dan dicatat.

## 6. Non-Functional Requirements

- **Keamanan:** password hashing modern, token lifecycle aman, rate limiting, validasi input, CORS allowlist, security headers, audit log, tenant isolation.
- **Integritas data:** uang disimpan sebagai integer satuan terkecil (rupiah) tanpa floating point; timestamp UTC di database.
- **Aksesibilitas:** semantic HTML, fokus keyboard terlihat, kontras memadai, label form.
- **Responsif:** mobile-first, diuji pada 360px, 768px, 1280px.
- **Observability:** request logging terstruktur, health check, error terpusat.
- **Testing:** unit, integration, RBAC/IDOR, konkurensi stok, webhook, check-in ganda, ledger.

## 7. Ruang Lingkup Phase 1 (sesi ini)

Termasuk:
- Fondasi monorepo frontend + backend.
- Database MySQL 8 + Knex migration untuk users, roles, permissions, auth session, audit log, kategori & event (read-only publik).
- Autentikasi JWT access + refresh (cookie httpOnly), argon2id.
- RBAC dasar dan middleware otorisasi.
- Design system (token warna/typography dari panduan desain), komponen UI inti.
- App shell: navbar publik, footer, layout dashboard per peran, halaman login/register.
- Homepage sesuai panduan desain dengan data event dari API (seed development berlabel).
- Lint, typecheck, build, dan test dasar.

Tidak termasuk (fase berikutnya): checkout & pembayaran nyata, webhook, QR ticket, check-in, refund/ledger/payout, analytics lanjutan, email provider.

## 8. Metrik Keberhasilan Awal

- Aplikasi frontend & backend berjalan lokal tanpa error.
- Register → login → refresh → logout berfungsi dan teruji.
- Endpoint privat menolak akses tanpa token/peran yang sesuai.
- Migration dapat dijalankan ulang dari database kosong.
- Lint, typecheck, build, dan test lulus.

## 9. Asumsi dan Batasan

- Payment gateway, storage, dan email provider belum dipilih. Tidak ada integrasi provider-spesifik sampai keputusan dibuat.
- Data seed hanya untuk development/test dan diberi label jelas.
- Payout otomatis/split settlement belum dijanjikan.

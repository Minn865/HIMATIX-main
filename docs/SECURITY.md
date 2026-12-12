# SECURITY — HIMATIX

**Versi:** 0.2 (Phase 2/3 inti)
**Status:** Baseline. Wajib diperbarui setiap ada perubahan auth, data, atau integrasi.

---

## 1. Prinsip

- Least privilege dan defense in depth.
- Jangan percaya input client: `user_id`, `organizer_id`, `role`, harga, diskon, status pembayaran divalidasi di server.
- Secret hanya di environment backend/secret manager; tidak pernah di source, frontend bundle, atau log.
- Otorisasi di backend, bukan hanya menyembunyikan UI.

## 2. Autentikasi

| Aspek | Keputusan |
|---|---|
| Password hashing | Argon2id (`@node-rs/argon2`), parameter default library yang aman |
| Access token | JWT HS256, TTL 15 menit, disimpan di memori frontend (tidak di localStorage) |
| Refresh token | Opaque random 32 byte, disimpan sebagai **hash SHA-256** di DB, di cookie `himatix_rt` |
| Cookie refresh | `httpOnly`, `secure` (production), `sameSite=lax`, `path=/api/v1/auth` |
| Rotasi | Setiap refresh menerbitkan token baru dan me-revoke yang lama |
| Reuse detection | Refresh token yang sudah dipakai → revoke seluruh family (`family_id`) |
| Logout | Revoke token aktif + hapus cookie |
| Session limit | Token kedaluwarsa dibersihkan; revoke massal dimungkinkan via family |

Catatan: access token hanya di memori berarti reload halaman memicu `/auth/refresh` untuk memulihkan sesi. Ini mengurangi risiko XSS mencuri token permanen.

## 3. Otorisasi

- RBAC: `roles`, `permissions`, `role_permissions`, `user_roles` untuk peran platform.
- Peran organizer di-scope lewat `organizer_member_roles` (+ `organizer_members`); bukan `user_roles`.
- Middleware `authorize(permission)` memeriksa permission efektif user untuk organizer yang menjadi anggota.
- Tenant isolation: setiap query data organizer wajib difilter `organizer_id` dari membership, bukan dari input client.
- Cegah IDOR: lookup resource + cek kepemilikan, jangan hanya cek keberadaan ID.
- Aksi administratif (publish, pay, cancel, check-in, verify, user status) dicatat di `audit_logs`.

## 4. Pencegahan Penyalahgunaan

- **Rate limiting:** auth, pembuatan order/pembayaran, dan validasi check-in dibatasi per IP/user. Endpoint publik berat dibatasi lebih longgar.
- **Validasi input:** Zod di setiap endpoint; body/query/params dibatasi panjang dan tipe.
- **Kuota & pembayaran:** kuota direservasi dalam transaksi dengan row lock; status order/tiket hanya berubah di server.
- **Check-in:** token/kode divalidasi terhadap organizer scope, status tiket, dan row lock; check-in ganda ditolak.
- **Error handling:** pesan generik untuk login gagal; detail internal hanya di log server.
- **CORS:** allowlist origin dari `CORS_ORIGINS`; `credentials: true` hanya untuk origin terdaftar.
- **Security headers:** Helmet (CSP disesuaikan, HSTS di production, `X-Content-Type-Options`, `Referrer-Policy`).
- **Body size limit:** 1 MB untuk JSON (kecuali upload yang akan ditangani terpisah).

## 5. Perlindungan Data

- Tidak menyimpan data kartu; pembayaran saat ini **disimulasikan** dan belum melalui gateway.
- `qr_token` tiket saat ini disimpan polos dan berfungsi sebagai bearer credential; jangan diekspos di luar pemilik tiket.
- Data sensitif di log disaring (password, token, cookie, authorization header).
- `audit_logs` tidak menyimpan secret; metadata dibatasi.
- PII minimal: hanya yang dibutuhkan operasional.
- Backup dan restore: prosedur akan ditetapkan di Phase 10.
- Retensi: token kedaluwarsa dibersihkan periodik; log audit dipertahankan sesuai kebutuhan.

## 6. Threat Model Ringkas (Phase 2/3)

| Ancaman | Mitigasi |
|---|---|
| Credential stuffing | Rate limit, pesan generik, argon2id, deteksi reuse refresh |
| Token theft (XSS) | Access token in-memory, refresh httpOnly + sameSite, CSP |
| CSRF pada refresh | Refresh hanya POST, cookie sameSite=lax, origin check |
| IDOR antar organizer | Query difilter membership + permission |
| Overselling / kuota bocor | Transaksi + row lock; kuota dilepas saat cancel/expire |
| Check-in ganda | Status `valid` + row lock; konflik 409 |
| QR tiket dicuri | QR hanya dikirim ke pemilik order; validasi organizer scope |
| SQL injection | Knex parameterized query, tanpa string concat input |
| Mass assignment | Schema Zod eksplisit; field server-controlled diabaikan |
| Enumeration email | Pesan login/register seragam |
| Brute force token/kode | Rate limit check-in + kode acak |

## 7. Secret Management

- `.env` tidak di-commit; hanya `.env.example`.
- `JWT_ACCESS_SECRET` minimal 32 byte acak; berbeda per environment.
- Secret rotation: access secret dapat dirotasi dengan masa transisi; refresh token di DB sehingga tidak terdampak.
- Secret tidak muncul di response, log, maupun error.

## 8. Checklist Sebelum Production (Phase 10)

- [ ] HTTPS + HSTS + secure cookie.
- [ ] Review CORS dan CSP final.
- [ ] Dependency audit (`npm audit`) dan pembaruan.
- [ ] Rate limit terdistribusi (Redis) untuk multi-instance.
- [ ] Uji beban endpoint kritis.
- [ ] Backup otomatis + uji restore.
- [ ] Monitoring, alerting, dan log retention.
- [ ] Review otorisasi seluruh endpoint dan uji cross-tenant.
- [ ] Webhook signature + idempotency (Phase 4).
- [ ] Prosedur insiden dan rotasi secret.

## 9. Known Risks / Keterbatasan Saat Ini

- Rate limiter default in-memory; pada multi-instance perlu store Redis (disiapkan Phase 10).
- Belum ada verifikasi email (akan ditambahkan bersama modul notifikasi).
- Belum ada 2FA.
- Webhook/payment belum ada; pembayaran masih simulasi tanpa signature.
- `qr_token` tiket belum di-hash; rencana hardening: hash + rotasi/revoke token.
- Expiry order diproses lazy, belum ada job terjadwal; risiko kuota tertahan sementara sampai order dibaca.
- CSP masih permisif untuk aset gambar eksternal; akan diperketat saat storage final ditentukan.

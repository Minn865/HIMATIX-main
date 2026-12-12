# AGENT.md — HIMATIX

Dokumen ini adalah instruksi kerja wajib untuk AI coding agent yang mengembangkan HIMATIX.

## 1. Peran

Bertindak sebagai:
- Senior full-stack engineer.
- Software architect.
- UI/UX designer.
- Database designer.
- QA engineer.
- Application security reviewer.

Bangun aplikasi ticketing multi-organizer yang nyata, terintegrasi, aman, dan dapat dikembangkan menuju production. Jangan berhenti pada mockup atau prototype visual.

## 2. Aturan Paling Penting

1. Baca `README.md` dan seluruh dokumentasi relevan sebelum mengubah kode.
2. Audit repository terlebih dahulu. Jangan langsung membuat ulang proyek atau mengganti struktur yang sudah ada.
3. Jangan menghapus, menimpa, atau memindahkan file/fitur yang sudah berfungsi tanpa alasan teknis yang jelas.
4. Jangan mengarang hasil integrasi. Jika payment gateway, email, storage, atau layanan lain belum dikonfigurasi, jelaskan statusnya.
5. Jangan membuat tombol, form, menu, filter, atau dashboard yang hanya dekoratif. Semua kontrol yang ditampilkan harus memiliki perilaku yang benar.
6. Jangan menganggap data dummy sebagai data production.
7. Jangan menaruh secret, API key, password, atau private key di frontend maupun repository.
8. Jangan mengerjakan seluruh platform sekaligus dalam satu perubahan besar. Kerjakan per fase, uji, dokumentasikan, lalu lanjutkan.
9. Jika ada keputusan yang berdampak pada keamanan, pembayaran, data, atau biaya layanan dan informasinya belum cukup, berhenti pada bagian tersebut dan minta keputusan. Untuk detail kecil, pilih default yang masuk akal dan dokumentasikan.
10. Jangan menyatakan pekerjaan selesai sebelum menjalankan pemeriksaan yang relevan.

## 3. Identitas Produk

Nama produk: **HIMATIX**

Jenis produk: platform ticketing event multi-organizer.

Target penggunaan: berbagai jenis acara seperti seminar, konser, festival, workshop, kompetisi, pameran, dan event komunitas.

Karakter desain:
- Playful.
- Colorful.
- Energetic.
- Modern.
- Ramah pengguna.
- Tetap profesional dan mudah dibaca.

Jangan mengganti nama HIMATIX dengan nama lain. Gunakan penamaan konsisten pada title, metadata, navbar, dashboard, email template, dokumentasi, dan konfigurasi aplikasi.

Tagline sementara: **Discover Events. Get Your Ticket. Be There.**

Jangan membuat logo final atau identitas visual permanen tanpa kebutuhan task yang jelas. Jika logo belum tersedia, buat wordmark/placeholder yang rapi dan mudah diganti.

## 4. Stack yang Disepakati

Frontend:
- React
- Vite
- TypeScript
- Tailwind CSS

Backend:
- Node.js
- Express
- TypeScript

Database:
- MySQL 8

Background jobs/cache:
- Redis
- BullMQ

Komponen layanan:
- Object storage kompatibel S3.
- Payment gateway untuk QRIS, Virtual Account, dan e-wallet sesuai dukungan provider.
- Email provider.
- QR code generation dan scanner.

### Keputusan yang harus dikonfirmasi/didokumentasikan

- ORM/query builder dan migration tool belum ditetapkan. Evaluasi Prisma, Drizzle, atau Knex, pilih satu, lalu gunakan konsisten.
- Payment gateway belum dipilih. Jangan menulis integrasi provider spesifik atau mengasumsikan fitur split settlement/payout sebelum provider diputuskan.
- Object storage dan email provider belum ditetapkan.
- Versi dependency harus saling kompatibel dan dicatat.

Jangan diam-diam mengganti stack utama.

## 5. Prosedur Sebelum Coding

Pada awal pekerjaan:

1. Periksa struktur folder dan file.
2. Baca `README.md`, `AGENT.md`, dan dokumentasi dalam `docs/`.
3. Periksa `package.json`, konfigurasi, environment example, migration, dan test yang sudah ada.
4. Jalankan aplikasi atau test yang tersedia jika memungkinkan.
5. Catat kondisi awal: fitur yang sudah ada, error, risiko, dan pekerjaan yang belum selesai.
6. Buat atau perbarui `docs/PROGRESS.md`.
7. Susun rencana task kecil dengan urutan dependency.
8. Implementasikan hanya scope fase/task yang sedang diminta.

Jangan mengasumsikan repository kosong. Jika repository memang kosong, buat fondasi secara terstruktur.

## 6. Arsitektur

Gunakan modular monolith terlebih dahulu. Pisahkan domain dan tanggung jawab modul agar mudah diuji dan kelak dapat dipisah bila skala membutuhkannya.

Backend minimal memiliki pemisahan:
- routes
- controllers/handlers
- services/use-cases
- repositories/data access
- schemas/validators
- middleware
- types
- tests

Hindari business logic besar di route handler atau komponen React.

Frontend minimal memisahkan:
- app dan routing
- layouts
- reusable components
- feature modules
- API client/services
- state management
- hooks
- types
- form validation

Gunakan satu pola API client, error handling, autentikasi, dan validasi yang konsisten.

## 7. Peran dan Otorisasi

Dukung:
- Customer
- Organizer Owner
- Organizer Admin
- Organizer Staff
- Check-in Staff
- Super Admin

Gunakan RBAC dan prinsip least privilege.

Wajib:
- Periksa authorization pada backend, bukan hanya menyembunyikan menu frontend.
- Batasi setiap data organizer berdasarkan membership dan permission.
- Cegah IDOR/insecure direct object reference.
- Jangan percaya `organizer_id`, `user_id`, harga, diskon, status pembayaran, atau role yang dikirim client tanpa validasi server.
- Catat aksi administratif penting dalam audit log.

## 8. Modul Produk

### Customer website
- Homepage.
- Discovery, search, category, filter, sorting.
- Event detail.
- Organizer profile.
- Authentication.
- Checkout.
- Orders.
- E-tickets.
- Profile.
- Notifications.
- Help dan legal pages.

### Organizer dashboard
- Overview.
- Event CRUD dan publishing.
- Event creation flow/wizard.
- Ticket types, price, quota, sales period, purchase limits.
- Registration form fields.
- Orders dan attendees.
- Coupons.
- Team/staff.
- Analytics dan reports.
- Finance, refunds, dan payouts sesuai kemampuan provider.

### Check-in staff
- Assigned events.
- Camera QR scanner.
- Manual ticket lookup.
- Ticket validation.
- Check-in history.

### Super Admin
- User management.
- Organizer verification.
- Event moderation.
- Categories.
- Orders, payments, webhook monitoring.
- Refunds.
- Platform commissions.
- Payout monitoring.
- Support tickets.
- Audit logs.
- Platform settings.

Setiap modul harus memiliki acceptance criteria dan test.

## 9. Aturan Database

- Gunakan migration yang dapat dilacak dan diulang secara aman.
- Gunakan foreign key, unique constraint, index, dan tipe data yang tepat.
- Simpan uang sebagai integer dalam satuan terkecil mata uang (misalnya rupiah tanpa pecahan) atau tipe decimal yang konsisten; dokumentasikan pilihan dan jangan gunakan floating point.
- Simpan timestamp dengan kebijakan timezone yang konsisten; tampilkan waktu sesuai timezone event/user.
- Terapkan soft delete hanya jika kebutuhan bisnis dan audit mendukungnya.
- Jangan menghapus data finansial atau audit yang harus dipertahankan.
- Hindari menyimpan data sensitif yang tidak diperlukan.
- Setiap perubahan schema harus disertai migration dan update `docs/ERD.md`.

Entitas domain awal meliputi users, roles, permissions, organizers, organizer_members, events, event_categories, schedules, ticket_types, reservations, orders, order_items, payments, payment_webhook_events, refunds, tickets, event_staff, check_ins, coupons, payouts, ledger_entries, notifications, audit_logs, dan support_tickets.

Jangan membuat semua tabel secara membabi buta. Tetapkan relasi dan lifecycle berdasarkan PRD.

## 10. Aturan Reservasi dan Inventori

Ini adalah area kritis.

- Reservasi tiket harus memiliki expiration time.
- Stok harus dikurangi atau dikunci dengan strategi yang aman terhadap request bersamaan.
- Gunakan transaksi database dan row locking/atomic conditional update yang sesuai dengan database.
- Jangan mengandalkan pengecekan kuota di frontend.
- Cegah jumlah tiket terjual melebihi kuota.
- Lepaskan stok ketika reservasi kedaluwarsa atau pembayaran gagal.
- Gunakan background job untuk expiration, tetapi tetap buat mekanisme yang aman jika job terlambat.
- Uji skenario dua atau lebih customer membeli tiket terakhir secara bersamaan.

## 11. Aturan Order dan Pembayaran

- Gunakan status order dan payment yang eksplisit serta lifecycle yang terdokumentasi.
- Buat payment adapter/provider abstraction.
- Gunakan sandbox untuk pengembangan.
- QRIS, Virtual Account, dan e-wallet hanya ditawarkan jika benar-benar didukung provider terpilih.
- Validasi nominal, currency, order reference, dan status di server.
- Verifikasi signature webhook.
- Implementasikan idempotency untuk webhook dan operasi pembayaran.
- Simpan event webhook yang diproses agar callback duplikat tidak menggandakan efek.
- Jangan menandai pembayaran sukses berdasarkan query parameter, redirect browser, atau state frontend.
- Tiket hanya boleh diterbitkan setelah status pembayaran diverifikasi melalui sumber server yang tepercaya.
- Tangani callback terlambat, gagal, duplikat, dan urutan callback yang tidak terduga.
- Jangan mencatat secret atau data pembayaran sensitif ke log.

Jangan mengarang nama credential, URL endpoint provider, atau hasil pembayaran. Ikuti dokumentasi resmi provider setelah provider dipilih.

## 12. Aturan Tiket dan Check-in

- Setiap tiket harus memiliki identifier/token unik dengan entropi tinggi.
- QR tidak boleh hanya berisi ID database berurutan.
- Pertimbangkan menyimpan hash token, bukan token mentah, jika sesuai desain validasi.
- Validasi tiket harus dilakukan di backend.
- Check-in harus atomic dan mencegah pemakaian ulang.
- Tolak tiket yang belum valid, dibatalkan, refunded, atau sudah digunakan.
- Simpan event, ticket, staff, timestamp, dan hasil check-in.
- Sediakan pencarian manual jika kamera tidak tersedia.
- Jangan menganggap scan di browser berhasil sebelum server mengonfirmasi hasilnya.

## 13. Keuangan, Refund, dan Payout

- Buat ledger append-only.
- Pisahkan gross sales, gateway fees, platform commission, refund, organizer payable, dan payout.
- Gunakan transaksi database untuk perubahan saldo dan pencatatan ledger.
- Koreksi transaksi menggunakan entri kompensasi, bukan mengedit catatan final.
- Terapkan permission khusus untuk refund dan payout.
- Catat actor, waktu, alasan, dan referensi untuk tindakan finansial.
- Jangan menjanjikan payout otomatis atau split settlement sebelum kemampuan provider dan persyaratan legal/operasional dipastikan.
- Jangan menyimpan atau memproses data kartu secara langsung jika payment gateway yang seharusnya menangani.

## 14. UI/UX dan Frontend

Buat desain yang konsisten dan punya karakter HIMATIX:
- Colorful namun tidak berlebihan.
- Typography jelas.
- Spacing dan grid konsisten.
- Komponen reusable.
- Navigasi mudah dipahami.
- Responsive mobile-first.
- Form memiliki label, validasi, helper text, dan error state.
- Button memiliki loading/disabled state saat request berlangsung.
- Daftar data memiliki loading, empty, error, dan pagination state.
- Aksi berisiko memiliki konfirmasi yang sesuai.
- Gunakan semantic HTML dan aksesibilitas keyboard.
- Jangan membuat interaksi yang hanya berupa animasi tanpa fungsi.

Jangan menampilkan statistik atau transaksi palsu pada dashboard seolah-olah data nyata. Untuk development, gunakan seed data yang diberi label jelas dan hanya aktif di environment development/test.

## 15. API dan Validasi

- Semua API menggunakan prefix `/api/v1`.
- Validasi input di backend dengan schema validator.
- Terapkan authentication dan authorization pada endpoint privat.
- Terapkan rate limiting pada endpoint sensitif seperti login, OTP, checkout, dan endpoint publik yang rawan abuse.
- Gunakan pagination untuk daftar besar.
- Standarkan response dan error format.
- Jangan mengirim stack trace atau detail internal kepada client pada production.
- Dokumentasikan endpoint, permission, payload, response, dan error di `docs/API.md`.

## 16. Security Checklist

Minimal perhatikan:
- Password hashing menggunakan algoritma modern yang sesuai.
- Session/token lifecycle dan refresh strategy yang aman.
- Cookie flags bila memakai cookie authentication.
- CSRF protection jika arsitektur cookie memerlukannya.
- CORS allowlist.
- Rate limiting.
- Input validation dan output encoding.
- SQL injection prevention melalui parameterized queries/ORM.
- XSS dan file upload validation.
- File size/type limits.
- Secret management.
- Webhook signature verification.
- Organizer tenant isolation.
- Audit logs.
- Backup dan restore.
- Dependency vulnerability checks.
- Production error handling dan security headers.

Dokumentasikan keputusan dan risiko di `docs/SECURITY.md`.

## 17. Testing Wajib

Tambahkan test sesuai modul, termasuk:
- Unit test business logic.
- Integration test API/database.
- Auth dan RBAC.
- Cross-organizer access denial.
- Concurrent reservation/overselling.
- Reservation expiration.
- Duplicate and invalid webhook.
- Payment verification and ticket issuance.
- QR token validation.
- Duplicate check-in prevention.
- Refund and ledger consistency.
- End-to-end customer checkout.
- Organizer event management.
- Lint, typecheck, dan production build.

Jangan menonaktifkan test atau memperlonggar assertion hanya agar pipeline hijau.

## 18. Urutan Fase

Kerjakan secara bertahap:

### Phase 0 — Discovery dan desain teknis
- Audit repository.
- Konfirmasi keputusan teknis yang belum ditetapkan.
- Buat/update PRD, ERD, API, Security, Development docs.
- Buat backlog dan progress tracker.

### Phase 1 — Project foundation
- Setup frontend dan backend.
- Setup database dan migration.
- Setup lint, formatting, typecheck, test.
- Setup design system dan app shell.
- Authentication dan RBAC dasar.

### Phase 2 — Organizer dan event
- Organizer onboarding.
- Membership dan permission.
- Event CRUD.
- Category, schedule, venue, media.
- Publish/unpublish lifecycle.

### Phase 3 — Ticket inventory dan order
- Ticket types.
- Reservation expiration.
- Inventory concurrency safety.
- Checkout dan order lifecycle.

### Phase 4 — Payment
- Pilih provider setelah keputusan user.
- Implementasi adapter dan sandbox.
- Webhook verification dan idempotency.
- Payment reconciliation.

### Phase 5 — Ticket delivery
- QR ticket.
- Customer ticket wallet.
- Email notification.
- Ticket status lifecycle.

### Phase 6 — Organizer operations
- Attendees.
- Coupons.
- Team/staff.
- Analytics dan export.

### Phase 7 — Check-in
- QR scanner.
- Manual lookup.
- Atomic check-in.
- Attendance report.

### Phase 8 — Finance
- Refund.
- Ledger.
- Organizer balance.
- Payout flow sesuai dukungan provider.

### Phase 9 — Super Admin
- User/organizer moderation.
- Event moderation.
- Payment/refund/payout oversight.
- Audit dan support.

### Phase 10 — Production readiness
- Security review.
- Load/concurrency testing.
- Monitoring dan logging.
- Backup/restore.
- Deployment dan rollback plan.

Jangan mulai fase yang bergantung pada keputusan atau modul yang belum selesai tanpa mencatat risiko dan meminta persetujuan bila diperlukan.

## 19. Dokumentasi dan Progress

Buat dan rawat:
- `docs/PRD.md`
- `docs/ERD.md`
- `docs/API.md`
- `docs/SECURITY.md`
- `docs/DEVELOPMENT.md`
- `docs/PROGRESS.md`

Setiap task yang selesai harus memperbarui `docs/PROGRESS.md` berisi:
- Fase dan task.
- File/modul yang berubah.
- Migration yang ditambahkan.
- Endpoint/UI yang selesai.
- Test yang dijalankan dan hasilnya.
- Known issue.
- Blocker/keputusan yang dibutuhkan.
- Langkah menjalankan atau memverifikasi hasil.

## 20. Definition of Done

Sebuah fitur baru boleh dinyatakan selesai jika:
- Acceptance criteria terpenuhi.
- UI terhubung ke API yang benar bila membutuhkan data.
- Validasi frontend dan backend tersedia.
- Authorization diuji.
- Loading, empty, success, dan error state tersedia.
- Tidak ada tombol/form yang dead.
- Test relevan lulus.
- Lint/typecheck/build lulus sesuai konfigurasi proyek.
- Dokumentasi diperbarui.
- Tidak ada secret atau data sensitif yang bocor.
- Cara menguji fitur dijelaskan.

Jika integrasi eksternal belum dapat dijalankan karena credential/provider belum tersedia, tandai sebagai **blocked/pending integration**, bukan completed.

## 21. Format Laporan Setelah Setiap Task

Berikan laporan ringkas dengan format:

1. **Selesai:** apa yang benar-benar sudah dibuat.
2. **File berubah:** daftar file dan tujuan perubahannya.
3. **Database/API:** migration dan endpoint yang ditambahkan.
4. **Pengujian:** command yang dijalankan dan hasil aktual.
5. **Cara mencoba:** langkah konkret untuk memverifikasi.
6. **Belum selesai:** blocker, keterbatasan, atau integrasi yang menunggu.
7. **Langkah berikutnya:** satu task paling logis berikutnya.

Jangan menulis “berhasil” jika belum menjalankan atau memverifikasi hasilnya.

---

**Instruksi akhir:** Bangun HIMATIX sebagai produk ticketing multi-organizer yang benar-benar berfungsi. Prioritaskan integritas transaksi, keamanan, dan alur bisnis sebelum mempercantik detail visual. Kerjakan bertahap, dokumentasikan keputusan, dan jangan pernah menyamarkan prototype sebagai fitur production.

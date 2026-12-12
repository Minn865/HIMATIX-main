import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';
import { Badge } from '@/components/ui/Badge';
import { Card, SectionHeading } from '@/components/ui/Card';
import { Icon, type IconName } from '@/components/Icon';

const faqs = [
  {
    question: 'Apakah saya perlu akun untuk membeli tiket?',
    answer:
      'Ya. Akun HIMATIX digunakan untuk menyimpan data pemesanan, status pembayaran, dan tiket elektronik kamu. Saat ini pendaftaran akun sudah tersedia, sedangkan alur pembelian tiket sedang disiapkan pada fase berikutnya.',
  },
  {
    question: 'Kenapa tiket belum bisa dibeli di halaman event?',
    answer:
      'Modul tipe tiket, reservasi, dan pembayaran sedang dalam pengembangan bertahap. Halaman event saat ini menampilkan informasi event dan akan menampilkan tipe tiket setelah modul tersebut aktif.',
  },
  {
    question: 'Bagaimana cara menjadi organizer di HIMATIX?',
    answer:
      'Pendaftaran organizer mandiri dan verifikasi sedang disiapkan. Untuk saat ini, akun organizer dibuat melalui admin platform. Lihat halaman "Untuk Organizer" untuk gambaran alurnya.',
  },
  {
    question: 'Apakah data saya aman?',
    answer:
      'Password disimpan menggunakan hash Argon2id, sesi login menggunakan access token jangka pendek dan refresh token yang dapat dicabut, serta endpoint dibatasi dengan rate limit. Detail lainnya ada di Kebijakan Privasi.',
  },
  {
    question: 'Bagaimana jika saya lupa password?',
    answer:
      'Fitur pemulihan password belum tersedia pada fase ini. Fitur tersebut akan ditambahkan bersama modul notifikasi email. Sementara itu, hubungi admin platform melalui kanal resmi HIMATIX.',
  },
];

export function HelpPage() {
  return (
    <Container className="py-12 lg:py-16">
      <div className="max-w-2xl">
        <Badge variant="sky" icon="alert">
          Pusat Bantuan
        </Badge>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-ink sm:text-4xl">
          Ada yang bisa kami bantu?
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-soft">
          Temukan jawaban untuk pertanyaan umum seputar akun, event, dan status fitur HIMATIX.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-3">
          {faqs.map((faq) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-ink/5 bg-white p-5 shadow-soft"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-sm font-bold text-ink">
                {faq.question}
                <Icon
                  name="chevron-right"
                  className="h-4 w-4 shrink-0 text-brand transition group-open:rotate-90"
                />
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{faq.answer}</p>
            </details>
          ))}
        </div>

        <aside className="space-y-4">
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink">Status fitur saat ini</h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-soft">
              {[
                ['Akun & sesi', true],
                ['Jelajahi event', true],
                ['Detail event', true],
                ['Pembelian tiket', false],
                ['Tiket elektronik & QR', false],
                ['Dashboard organizer', false],
              ].map(([label, ready]) => (
                <li key={String(label)} className="flex items-center justify-between gap-3">
                  <span>{label}</span>
                  <span
                    className={
                      ready
                        ? 'inline-flex items-center gap-1 rounded-full bg-mint-soft px-2 py-0.5 text-[11px] font-bold text-[#0f8a52]'
                        : 'inline-flex items-center gap-1 rounded-full bg-ink/5 px-2 py-0.5 text-[11px] font-bold text-ink-soft'
                    }
                  >
                    <Icon name={ready ? 'check' : 'clock'} className="h-3 w-3" />
                    {ready ? 'Tersedia' : 'Segera'}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink">Butuh bantuan lain?</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              Untuk pertanyaan spesifik event, hubungi organizer penyelenggara. Untuk kendala
              platform, gunakan kanal dukungan resmi HIMATIX yang akan diumumkan.
            </p>
            <LinkButton to="/events" variant="outline" className="mt-4 w-full">
              Jelajahi Event
            </LinkButton>
          </Card>
        </aside>
      </div>
    </Container>
  );
}

const organizerFeatures: Array<{
  icon: IconName;
  title: string;
  description: string;
  phase: string;
}> = [
  {
    icon: 'grid',
    title: 'Kelola event',
    description: 'Buat, sunting, publikasikan, dan arsipkan event dari dashboard organizer.',
    phase: 'Fase 2',
  },
  {
    icon: 'ticket',
    title: 'Tipe tiket & kuota',
    description: 'Atur harga, kuota, periode penjualan, dan batas pembelian dengan aman.',
    phase: 'Fase 3',
  },
  {
    icon: 'users',
    title: 'Peserta & tim',
    description: 'Kelola pesanan, peserta, anggota tim, dan petugas check-in.',
    phase: 'Fase 6',
  },
  {
    icon: 'shield',
    title: 'Check-in QR',
    description: 'Validasi tiket di lokasi dengan token unik server-side.',
    phase: 'Fase 7',
  },
  {
    icon: 'star',
    title: 'Laporan & keuangan',
    description: 'Pantau penjualan, kehadiran, refund, dan pencairan dana.',
    phase: 'Fase 8',
  },
  {
    icon: 'sparkles',
    title: 'Kupon & analytics',
    description: 'Jalankan promo dan pahami performa event dari data nyata.',
    phase: 'Fase 6',
  },
];

export function ForOrganizerPage() {
  return (
    <>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-brand/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative grid items-center gap-10 py-14 lg:grid-cols-[1.2fr_1fr] lg:py-20">
          <div>
            <Badge variant="coral" icon="star">
              Untuk Organizer
            </Badge>
            <h1 className="mt-4 font-display text-3xl font-extrabold leading-tight text-ink sm:text-5xl">
              Bawa eventmu ke lebih banyak orang.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-ink-soft sm:text-base">
              HIMATIX menyatukan penjualan tiket, data peserta, check-in, dan laporan dalam satu
              platform. Modul organizer dikembangkan bertahap dengan mengutamakan integritas
              transaksi dan keamanan data.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <LinkButton to="/masuk" size="lg">
                Masuk ke Dashboard
              </LinkButton>
              <LinkButton to="/bantuan" variant="outline" size="lg">
                Pelajari lebih lanjut
              </LinkButton>
            </div>
            <p className="mt-5 max-w-lg rounded-2xl border border-dashed border-ink/15 bg-white/70 px-4 py-3 text-xs leading-relaxed text-ink-soft">
              Catatan fase: pendaftaran organizer mandiri dan verifikasi belum dibuka. Akun
              organizer saat ini dibuat melalui admin platform.
            </p>
          </div>

          <div className="relative">
            <div className="rounded-[36px] bg-gradient-to-br from-brand to-sky p-6 text-white shadow-lift">
              <div className="flex items-center justify-between">
                <p className="font-display text-lg font-extrabold">Event Overview</p>
                <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold">
                  Pratinjau
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                {['Penjualan', 'Peserta', 'Check-in', 'Laporan'].map((label) => (
                  <div key={label} className="rounded-2xl bg-white/10 p-4 backdrop-blur-sm">
                    <p className="text-[11px] font-semibold text-white/70">{label}</p>
                    <p className="mt-2 font-display text-lg font-extrabold">—</p>
                    <p className="text-[10px] text-white/60">Aktif setelah modul siap</p>
                  </div>
                ))}
              </div>
              <p className="mt-4 text-[11px] leading-relaxed text-white/70">
                Pratinjau ini bukan data nyata. HIMATIX tidak menampilkan statistik palsu pada
                dashboard.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <section>
        <Container>
          <SectionHeading
            eyebrow="Fitur"
            title="Dirancang untuk operasional event"
            description="Setiap modul dibangun dengan validasi server, otorisasi, dan audit yang jelas."
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {organizerFeatures.map((feature) => (
              <Card key={feature.title} className="p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                  <Icon name={feature.icon} className="h-5 w-5" />
                </span>
                <div className="mt-4 flex items-center justify-between gap-2">
                  <h3 className="font-display text-base font-bold text-ink">{feature.title}</h3>
                  <Badge variant="neutral">{feature.phase}</Badge>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{feature.description}</p>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}

export function PrivacyPage() {
  return (
    <Container className="py-12 lg:py-16">
      <div className="max-w-3xl">
        <Badge variant="neutral" icon="shield">
          Legal
        </Badge>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">Kebijakan Privasi</h1>
        <p className="mt-2 text-sm text-ink-soft">Terakhir diperbarui: draf awal.</p>

        <div className="mt-6 space-y-5 rounded-3xl border border-ink/5 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8">
          <p className="rounded-2xl bg-sunny-soft px-4 py-3 text-[#8a6400]">
            Dokumen ini masih berupa draf untuk pengembangan. Kebijakan final akan ditinjau sebelum
            platform digunakan secara production.
          </p>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Data yang dikumpulkan</h2>
            <p className="mt-1.5">
              Saat ini HIMATIX menyimpan nama, email, nomor telepon (opsional), password hash, dan
              data sesi login. Password tidak pernah disimpan dalam bentuk teks asli.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Penggunaan data</h2>
            <p className="mt-1.5">
              Data digunakan untuk autentikasi, keamanan akun, dan operasional platform. Data tidak
              dijual kepada pihak ketiga.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Keamanan</h2>
            <p className="mt-1.5">
              Password di-hash dengan Argon2id. Sesi menggunakan access token jangka pendek dan
              refresh token yang disimpan sebagai hash serta dapat dicabut. Aksi administratif
              penting dicatat pada audit log.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Hak pengguna</h2>
            <p className="mt-1.5">
              Kamu dapat memperbarui nama dan nomor telepon melalui halaman Profil Saya. Permintaan
              penghapusan akun akan diproses melalui kanal dukungan resmi yang ditetapkan kemudian.
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}

export function TermsPage() {
  return (
    <Container className="py-12 lg:py-16">
      <div className="max-w-3xl">
        <Badge variant="neutral" icon="alert">
          Legal
        </Badge>
        <h1 className="mt-4 font-display text-3xl font-extrabold text-ink">
          Syarat &amp; Ketentuan
        </h1>
        <p className="mt-2 text-sm text-ink-soft">Terakhir diperbarui: draf awal.</p>

        <div className="mt-6 space-y-5 rounded-3xl border border-ink/5 bg-white p-6 text-sm leading-relaxed text-ink-soft shadow-soft sm:p-8">
          <p className="rounded-2xl bg-sunny-soft px-4 py-3 text-[#8a6400]">
            Dokumen ini masih berupa draf untuk pengembangan dan akan diselesaikan sebelum platform
            beroperasi secara production.
          </p>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Penggunaan layanan</h2>
            <p className="mt-1.5">
              Kamu bertanggung jawab menjaga kerahasiaan kredensial akun dan seluruh aktivitas yang
              dilakukan melalui akunmu.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Status fitur</h2>
            <p className="mt-1.5">
              HIMATIX dikembangkan bertahap. Fitur yang belum tersedia akan ditandai dengan jelas
              dan tidak ditampilkan seolah-olah sudah berfungsi.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Transaksi tiket</h2>
            <p className="mt-1.5">
              Ketentuan pembelian, pembayaran, refund, dan check-in akan diatur saat modul terkait
              aktif, mengikuti kebijakan payment gateway dan organizer.
            </p>
          </div>
          <div>
            <h2 className="font-display text-base font-bold text-ink">Larangan</h2>
            <p className="mt-1.5">
              Dilarang menyalahgunakan platform, mengakses data tanpa izin, atau mencoba mengganggu
              keamanan layanan.
            </p>
          </div>
        </div>
      </div>
    </Container>
  );
}

export function NotFoundPage() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-display text-7xl font-extrabold text-brand/20">404</p>
      <h1 className="mt-2 font-display text-2xl font-extrabold text-ink">
        Halaman tidak ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink-soft">
        Halaman yang kamu cari mungkin sudah dipindahkan atau tautannya tidak lagi berlaku.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <LinkButton to="/">Kembali ke Beranda</LinkButton>
        <LinkButton to="/events" variant="outline">
          Jelajahi Event
        </LinkButton>
      </div>
    </Container>
  );
}

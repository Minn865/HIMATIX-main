import { Link } from 'react-router-dom';
import { Logo } from './ui/Logo';
import { Container } from './ui/Container';
import { Icon } from './Icon';

const columns = [
  {
    title: 'Jelajahi',
    links: [
      { to: '/events', label: 'Semua Event' },
      { to: '/events#kategori', label: 'Kategori' },
      { to: '/events?sort=latest', label: 'Event Terbaru' },
    ],
  },
  {
    title: 'Untuk Organizer',
    links: [
      { to: '/untuk-organizer', label: 'Tentang HIMATIX untuk Organizer' },
      { to: '/masuk', label: 'Masuk Dashboard' },
      { to: '/bantuan', label: 'Pusat Bantuan' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { to: '/privasi', label: 'Kebijakan Privasi' },
      { to: '/syarat', label: 'Syarat & Ketentuan' },
      { to: '/bantuan', label: 'Hubungi Kami' },
    ],
  },
];

export function PublicFooter() {
  return (
    <footer className="relative mt-20 overflow-hidden bg-ink text-white">
      <div
        className="pointer-events-none absolute -left-24 top-0 h-64 w-64 rounded-full opacity-30 blur-3xl"
        style={{ background: 'radial-gradient(circle,#7656F6,transparent 70%)' }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle,#FF6B6B,transparent 70%)' }}
        aria-hidden="true"
      />

      <Container className="relative py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <Logo variant="light" withTagline />
            <p className="mt-5 text-sm leading-relaxed text-white/70">
              Platform ticketing event multi-organizer. Temukan event favoritmu, dapatkan tiket, dan
              hadir di momen yang paling berkesan.
            </p>
            <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80">
              <Icon name="sparkles" className="h-3.5 w-3.5 text-sunny" />
              Make Every Event a Happy Memory
            </p>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-white/60">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.to + link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-white/80 transition hover:text-sunny"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} HIMATIX. Semua hak dilindungi.</p>
          <p className="flex items-center gap-1.5">
            Dibuat dengan
            <Icon name="star" className="h-3.5 w-3.5 text-sunny" />
            untuk komunitas event Indonesia.
          </p>
        </div>
      </Container>
    </footer>
  );
}

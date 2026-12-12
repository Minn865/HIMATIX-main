import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { Icon } from '@/components/Icon';
import { Logo } from '@/components/ui/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { Container } from '@/components/ui/Container';

const navItems = [
  { to: '/events', label: 'Jelajahi Event' },
  { to: '/events#kategori', label: 'Kategori' },
  { to: '/untuk-organizer', label: 'Untuk Organizer' },
  { to: '/bantuan', label: 'Bantuan' },
];

export function PublicNavbar() {
  const { status, user, dashboardPath } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setOpen(false);
  }, [location.pathname, location.hash]);

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = query.trim();
    navigate(trimmed ? `/events?q=${encodeURIComponent(trimmed)}` : '/events');
    setOpen(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-white/60 backdrop-blur-md">
      <Container>
        <div className="flex h-16 items-center justify-between gap-4 lg:h-18">
          <div className="flex items-center gap-8">
            <Logo />
            <nav className="hidden items-center gap-6 lg:flex" aria-label="Navigasi utama">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="text-sm font-semibold text-ink-soft transition hover:text-brand"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <form
              onSubmit={submitSearch}
              className="hidden items-center rounded-xl border border-ink/10 bg-white pl-3 md:flex"
              role="search"
            >
              <Icon name="search" className="h-4 w-4 text-ink-soft" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari event, artis, atau kota"
                aria-label="Cari event"
                className="h-10 w-44 bg-transparent px-2 text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none xl:w-56"
              />
            </form>

            {status === 'authenticated' && user ? (
              <>
                <Link
                  to="/tiket-saya"
                  className="hidden h-10 items-center rounded-xl px-3 text-sm font-semibold text-ink transition hover:bg-ink/5 md:inline-flex"
                >
                  Tiket Saya
                </Link>
                <Link
                  to="/pesanan"
                  className="hidden h-10 items-center rounded-xl px-3 text-sm font-semibold text-ink transition hover:bg-ink/5 md:inline-flex"
                >
                  Pesanan
                </Link>
                <Link
                  to={dashboardPath}
                  className="flex items-center gap-2 rounded-xl px-2 py-1.5 transition hover:bg-ink/5"
                >
                  <Avatar name={user.name} size="sm" />
                  <span className="hidden max-w-[120px] truncate text-sm font-semibold text-ink sm:block">
                    {user.name}
                  </span>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/masuk"
                  className="hidden h-10 items-center rounded-xl px-4 text-sm font-semibold text-ink transition hover:bg-ink/5 sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link
                  to="/daftar"
                  className="hidden h-10 items-center rounded-xl bg-brand px-4 text-sm font-semibold text-white shadow-[0_12px_24px_-12px_rgba(118,86,246,0.9)] transition hover:bg-brand-dark sm:inline-flex"
                >
                  Daftar
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-white text-ink lg:hidden"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={open}
            >
              <Icon name={open ? 'close' : 'menu'} className="h-5 w-5" />
            </button>
          </div>
        </div>
      </Container>

      {open ? (
        <div className="border-t border-ink/5 bg-cream lg:hidden">
          <Container className="space-y-4 py-4">
            <form onSubmit={submitSearch} className="flex items-center rounded-xl border border-ink/10 bg-white pl-3" role="search">
              <Icon name="search" className="h-4 w-4 text-ink-soft" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari event, artis, atau kota"
                aria-label="Cari event"
                className="h-11 w-full bg-transparent px-2 text-sm focus:outline-none"
              />
            </form>
            <nav className="grid gap-1" aria-label="Navigasi mobile">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink transition hover:bg-white"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            {status === 'authenticated' && user ? (
              <div className="grid gap-2">
                <Link
                  to={dashboardPath}
                  className="flex items-center gap-2 rounded-xl bg-white px-3 py-2.5 text-sm font-semibold text-ink"
                >
                  <Avatar name={user.name} size="sm" /> Buka dashboard
                </Link>
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/tiket-saya"
                    className="inline-flex h-11 items-center justify-center rounded-xl border-2 border-brand text-sm font-semibold text-brand"
                  >
                    Tiket Saya
                  </Link>
                  <Link
                    to="/pesanan"
                    className="inline-flex h-11 items-center justify-center rounded-xl border-2 border-brand text-sm font-semibold text-brand"
                  >
                    Pesanan
                  </Link>
                </div>
              </div>
            ) : (
              <div className={cn('grid grid-cols-2 gap-2')}>
                <Link
                  to="/masuk"
                  className="inline-flex h-11 items-center justify-center rounded-xl border-2 border-brand text-sm font-semibold text-brand"
                >
                  Masuk
                </Link>
                <Link
                  to="/daftar"
                  className="inline-flex h-11 items-center justify-center rounded-xl bg-brand text-sm font-semibold text-white"
                >
                  Daftar
                </Link>
              </div>
            )}
          </Container>
        </div>
      ) : null}
    </header>
  );
}

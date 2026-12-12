import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { useAuth } from '@/features/auth/AuthProvider';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Logo } from '@/components/ui/Logo';
import { Icon } from '@/components/Icon';
import { SiteBackground } from '@/components/SiteBackground';

const highlights = [
  'Jelajahi event dari berbagai organizer dalam satu platform.',
  'Akun aman dengan sesi yang dikelola dan dapat dicabut.',
  'Dirancang untuk pengunjung, organizer, dan petugas check-in.',
];

export function AuthLayout() {
  // Halaman masuk: form di kiri. Halaman daftar: form di kanan.
  const { pathname } = useLocation();
  const formOnLeft = pathname.startsWith('/masuk');
  const { status, user, dashboardPath, logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const alreadyLoggedIn = status === 'authenticated' && user !== null;

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <div
      className={cn(
        'relative min-h-screen lg:grid',
        formOnLeft ? 'lg:grid-cols-[1fr_1.05fr]' : 'lg:grid-cols-[1.05fr_1fr]',
      )}
    >
      <SiteBackground veil="light" />
      <aside
        className={cn(
          'relative hidden overflow-hidden bg-ink/80 p-12 text-white lg:flex lg:flex-col lg:justify-between',
          formOnLeft && 'lg:order-2',
        )}
      >
        <div
          className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full opacity-40 blur-3xl"
          style={{ background: 'radial-gradient(circle,#7656F6,transparent 70%)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full opacity-30 blur-3xl"
          style={{ background: 'radial-gradient(circle,#FF6B6B,transparent 70%)' }}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute right-16 top-24 h-16 w-16 rounded-2xl bg-sunny/80 rotate-12" aria-hidden="true" />
        <div className="pointer-events-none absolute left-20 bottom-40 h-10 w-10 rounded-full bg-mint/80" aria-hidden="true" />

        <Logo variant="light" withTagline className="relative" />

        <div className="relative max-w-lg">
          <h1 className="font-display text-4xl font-extrabold leading-tight">
            Satu akun untuk semua{' '}
            <span className="bg-gradient-to-r from-sunny to-coral bg-clip-text text-transparent">
              momen seru.
            </span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Masuk untuk mengelola akun, menjelajahi event, dan menyiapkan pengalaman HIMATIX kamu.
          </p>

          <ul className="mt-8 space-y-3">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white/85">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint/20 text-mint">
                  <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-white/40">
          Make Every Event a Happy Memory
        </p>
      </aside>

      <main
        className={cn(
          'flex min-h-screen flex-col bg-white/60 px-5 py-7 sm:px-10',
          formOnLeft && 'lg:order-1',
        )}
      >
        <div className="flex items-center justify-between">
          <Logo className="lg:hidden" />
          <nav
            aria-label="Masuk atau daftar"
            className="ml-auto inline-flex rounded-full border border-ink/10 bg-white/80 p-1 shadow-soft"
          >
            {[
              { to: '/masuk', label: 'Masuk' },
              { to: '/daftar', label: 'Daftar' },
            ].map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-5 py-1.5 text-sm font-bold transition',
                    isActive
                      ? 'bg-brand text-white shadow-[0_8px_16px_-10px_rgba(118,86,246,0.9)]'
                      : 'text-ink-soft hover:text-brand',
                  )
                }
              >
                {tab.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="flex flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            {alreadyLoggedIn ? (
              <div className="rounded-3xl border border-ink/10 bg-white/85 p-7 text-center shadow-soft">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-mint/20 text-mint">
                  <Icon name="check" className="h-6 w-6" strokeWidth={3} />
                </span>
                <h2 className="mt-4 font-display text-2xl font-extrabold">Kamu sudah masuk</h2>
                <p className="mt-1 text-sm text-ink-soft">
                  Masuk sebagai <span className="font-bold text-ink">{user?.name}</span>
                  <br />
                  <span className="text-xs">{user?.email}</span>
                </p>
                <div className="mt-6 space-y-3">
                  <Link to={dashboardPath} className={buttonClasses('primary', 'lg', 'w-full')}>
                    Kembali ke dashboard
                  </Link>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full"
                    loading={loggingOut}
                    onClick={() => void handleLogout()}
                  >
                    Keluar &amp; ganti akun
                  </Button>
                </div>
              </div>
            ) : (
              <Outlet />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import { cn } from '@/lib/cn';
import { Icon, type IconName } from '@/components/Icon';
import { Logo, LogoMark } from '@/components/ui/Logo';
import { Avatar } from '@/components/ui/Avatar';
import { Container } from '@/components/ui/Container';
import { SiteBackground } from '@/components/SiteBackground';

const roleLabels: Record<string, string> = {
  customer: 'Customer',
  organizer_owner: 'Organizer Owner',
  organizer_admin: 'Organizer Admin',
  organizer_staff: 'Organizer Staff',
  checkin_staff: 'Check-in Staff',
  super_admin: 'Super Admin',
};

const rolePriority = [
  'super_admin',
  'organizer_owner',
  'organizer_admin',
  'organizer_staff',
  'checkin_staff',
  'customer',
];

function primaryRole(roles: { key: string }[]): string {
  const keys = new Set(roles.map((role) => role.key));
  return rolePriority.find((key) => keys.has(key)) ?? 'customer';
}

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
}

export function DashboardLayout() {
  const { user, roles, hasRole, hasPermission, logout, dashboardPath } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const roleKey = primaryRole(roles);
  const navItems: NavItem[] = [
    { to: '/tiket-saya', label: 'Tiket Saya', icon: 'ticket' },
    { to: '/pesanan', label: 'Pesanan Saya', icon: 'grid' },
    { to: '/dashboard/profil', label: 'Profil Saya', icon: 'user' },
  ];

  if (hasPermission('user:manage')) {
    navItems.unshift(
      { to: '/dashboard/admin/organizers', label: 'Organizer', icon: 'users' },
      { to: '/dashboard/admin/users', label: 'Pengguna', icon: 'user' },
      { to: '/dashboard/admin', label: 'Ringkasan Admin', icon: 'shield' },
    );
  }
  if (hasRole('organizer_owner', 'organizer_admin', 'organizer_staff')) {
    navItems.unshift(
      { to: '/dashboard/organizer/orders', label: 'Pesanan Organizer', icon: 'grid' },
      { to: '/dashboard/organizer/events', label: 'Event Saya', icon: 'calendar' },
      { to: '/dashboard/organizer', label: 'Ringkasan Organizer', icon: 'star' },
    );
  }
  if (hasRole('checkin_staff')) {
    navItems.unshift({ to: '/dashboard/checkin', label: 'Check-in', icon: 'shield' });
  }

  async function handleLogout() {
    await logout();
    navigate('/', { replace: true });
  }

  const sidebar = (
    <div className="flex h-full flex-col gap-6 p-5">
      <Logo withTagline />
      <nav className="flex-1 space-y-1" aria-label="Navigasi dashboard">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition',
                isActive
                  ? 'bg-brand text-white shadow-[0_10px_20px_-12px_rgba(118,86,246,0.9)]'
                  : 'text-ink-soft hover:bg-brand-soft hover:text-brand',
              )
            }
          >
            <Icon name={item.icon} className="h-4.5 w-4.5" />
            {item.label}
          </NavLink>
        ))}

        <Link
          to="/"
          className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-ink-soft transition hover:bg-ink/5 hover:text-ink"
        >
          <Icon name="home" className="h-4.5 w-4.5" />
          Kembali ke situs
        </Link>
      </nav>

      <div className="rounded-2xl border border-ink/5 bg-cream p-3.5">
        <div className="flex items-center gap-3">
          <Avatar name={user?.name ?? 'H'} />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-ink">{user?.name}</p>
            <p className="truncate text-xs text-ink-soft">{roleLabels[roleKey]}</p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-ink/10 bg-white py-2 text-xs font-bold text-ink-soft transition hover:border-coral/40 hover:text-coral"
        >
          <Icon name="logout" className="h-3.5 w-3.5" /> Keluar
        </button>
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen">
      <SiteBackground veil="strong" />
      <div className="mx-auto flex max-w-[1500px]">
        <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r border-ink/5 bg-white/70 lg:block">
          {sidebar}
        </aside>

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-ink/5 bg-white/70 backdrop-blur-md">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSidebarOpen(true)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ink/10 bg-white text-ink lg:hidden"
                  aria-label="Buka menu dashboard"
                >
                  <Icon name="menu" className="h-5 w-5" />
                </button>
                <span className="hidden items-center gap-2 text-sm font-semibold text-ink-soft sm:flex">
                  <LogoMark className="h-6 w-6" /> Dashboard
                </span>
                <span className="flex items-center gap-2 text-sm font-semibold text-ink-soft sm:hidden">
                  <LogoMark className="h-6 w-6" /> HIMATIX
                </span>
              </div>

              <Link
                to={dashboardPath}
                className="flex items-center gap-2 rounded-xl px-1.5 py-1 transition hover:bg-ink/5"
              >
                <Avatar name={user?.name ?? 'H'} size="sm" />
                <span className="hidden text-sm font-semibold text-ink sm:block">{user?.name}</span>
              </Link>
            </div>
          </header>

          <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Container>
              <Outlet />
            </Container>
          </main>
        </div>
      </div>

      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/40 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup menu"
          />
          <div className="relative h-full w-72 max-w-[85vw] bg-white shadow-lift">{sidebar}</div>
        </div>
      ) : null}
    </div>
  );
}

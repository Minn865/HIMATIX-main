import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { fetchAdminOverview } from '@/services/events.api';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Icon, type IconName } from '@/components/Icon';
import { getErrorMessage } from '@/lib/errors';
import { formatRupiah } from '@/lib/format';

interface StatConfig {
  key:
    | 'users'
    | 'organizers'
    | 'events'
    | 'publishedEvents'
    | 'pendingOrganizers'
    | 'paidOrders'
    | 'ticketsSold'
    | 'revenue';
  label: string;
  helper: string;
  icon: IconName;
  tint: string;
  money?: boolean;
}

const stats: StatConfig[] = [
  {
    key: 'users',
    label: 'Total pengguna',
    helper: 'Semua akun terdaftar',
    icon: 'users',
    tint: 'bg-brand-soft text-brand',
  },
  {
    key: 'organizers',
    label: 'Organizer',
    helper: 'Organizer aktif di platform',
    icon: 'grid',
    tint: 'bg-sky-soft text-[#1d73c4]',
  },
  {
    key: 'events',
    label: 'Total event',
    helper: 'Seluruh event tersimpan',
    icon: 'calendar',
    tint: 'bg-coral-soft text-coral',
  },
  {
    key: 'publishedEvents',
    label: 'Event publik',
    helper: 'Berstatus published',
    icon: 'star',
    tint: 'bg-mint-soft text-[#0f8a52]',
  },
  {
    key: 'pendingOrganizers',
    label: 'Menunggu verifikasi',
    helper: 'Organizer berstatus pending',
    icon: 'clock',
    tint: 'bg-sunny-soft text-[#a87a00]',
  },
  {
    key: 'paidOrders',
    label: 'Pesanan lunas',
    helper: 'Seluruh platform',
    icon: 'ticket',
    tint: 'bg-brand-soft text-brand',
  },
  {
    key: 'ticketsSold',
    label: 'Tiket terjual',
    helper: 'Dari pesanan lunas',
    icon: 'check',
    tint: 'bg-mint-soft text-[#0f8a52]',
  },
  {
    key: 'revenue',
    label: 'Nilai transaksi',
    helper: 'Total pesanan lunas',
    icon: 'trophy',
    tint: 'bg-coral-soft text-coral',
    money: true,
  },
];

export function AdminOverviewPage() {
  const overviewQuery = useQuery({
    queryKey: ['admin', 'overview'],
    queryFn: fetchAdminOverview,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Admin</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Ringkasan Platform
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Angka diambil langsung dari database melalui endpoint admin.
          </p>
        </div>
        <Badge variant="brand" icon="shield">
          Akses: user:manage
        </Badge>
      </div>

      {overviewQuery.isError ? (
        <Alert variant="error" title="Gagal memuat ringkasan">
          <p>{getErrorMessage(overviewQuery.error)}</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => void overviewQuery.refetch()}
          >
            <Icon name="refresh" className="h-4 w-4" /> Coba lagi
          </Button>
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.key} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                  {stat.label}
                </p>
                {overviewQuery.isLoading ? (
                  <Skeleton className="mt-2 h-8 w-20" />
                ) : (
                  <p className="mt-2 font-display text-3xl font-extrabold text-ink">
                    {stat.money
                      ? formatRupiah(overviewQuery.data?.[stat.key] ?? 0)
                      : (overviewQuery.data?.[stat.key] ?? 0).toLocaleString('id-ID')}
                  </p>
                )}
                <p className="mt-1 text-xs text-ink-soft">{stat.helper}</p>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${stat.tint}`}
              >
                <Icon name={stat.icon} className="h-5 w-5" />
              </span>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold text-ink">Aksi admin</h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          Kelola akun pengguna dan verifikasi organizer. Setiap perubahan tercatat pada audit log.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            to="/dashboard/admin/users"
            className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-3 transition hover:border-brand/40"
          >
            <span>
              <span className="block text-sm font-bold text-ink">Manajemen pengguna</span>
              <span className="block text-xs text-ink-soft">Cari akun dan atur status akses</span>
            </span>
            <Icon name="arrow-right" className="h-4 w-4 text-brand" />
          </Link>
          <Link
            to="/dashboard/admin/organizers"
            className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-3 transition hover:border-brand/40"
          >
            <span>
              <span className="block text-sm font-bold text-ink">Verifikasi organizer</span>
              <span className="block text-xs text-ink-soft">
                Tinjau dan ubah status organizer
              </span>
            </span>
            <Icon name="arrow-right" className="h-4 w-4 text-brand" />
          </Link>
        </div>
      </Card>
    </div>
  );
}

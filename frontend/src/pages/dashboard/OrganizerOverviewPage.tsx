import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/AuthProvider';
import { fetchOrganizerOverview } from '@/services/organizer.api';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { LinkButton } from '@/components/ui/LinkButton';
import { Icon, type IconName } from '@/components/Icon';
import { formatRupiah } from '@/lib/format';
import { formatDateTime, orderStatusLabels, orderStatusVariant } from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';
import type { OrderStatus, OrganizerOverview } from '@/types/ticketing';

interface StatConfig {
  key: keyof Pick<
    OrganizerOverview,
    | 'events'
    | 'publishedEvents'
    | 'ticketQuota'
    | 'ticketsSold'
    | 'paidOrders'
    | 'pendingOrders'
    | 'revenue'
  >;
  label: string;
  helper: string;
  icon: IconName;
  tint: string;
  money?: boolean;
}

const stats: StatConfig[] = [
  {
    key: 'events',
    label: 'Total event',
    helper: 'Termasuk draft dan terbit',
    icon: 'calendar',
    tint: 'bg-brand-soft text-brand',
  },
  {
    key: 'publishedEvents',
    label: 'Event publik',
    helper: 'Tampil di halaman jelajah',
    icon: 'star',
    tint: 'bg-mint-soft text-[#0f8a52]',
  },
  {
    key: 'ticketQuota',
    label: 'Kuota tiket',
    helper: 'Total kuota seluruh tipe',
    icon: 'ticket',
    tint: 'bg-sky-soft text-[#1d73c4]',
  },
  {
    key: 'ticketsSold',
    label: 'Tiket terjual',
    helper: 'Dari pesanan lunas',
    icon: 'check',
    tint: 'bg-mint-soft text-[#0f8a52]',
  },
  {
    key: 'paidOrders',
    label: 'Pesanan lunas',
    helper: 'Pembayaran berhasil',
    icon: 'shield',
    tint: 'bg-brand-soft text-brand',
  },
  {
    key: 'pendingOrders',
    label: 'Menunggu bayar',
    helper: 'Belum diselesaikan',
    icon: 'clock',
    tint: 'bg-sunny-soft text-[#a87a00]',
  },
  {
    key: 'revenue',
    label: 'Pendapatan',
    helper: 'Total pesanan lunas',
    icon: 'trophy',
    tint: 'bg-coral-soft text-coral',
    money: true,
  },
];

export function OrganizerOverviewPage() {
  const { user } = useAuth();
  const overviewQuery = useQuery({
    queryKey: ['organizer', 'overview'],
    queryFn: fetchOrganizerOverview,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Ringkasan Organizer
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Halo {user?.name ?? 'Organizer'}, data di bawah berasal dari event dan pesanan nyata.
          </p>
        </div>
        <div className="flex gap-2">
          <LinkButton to="/dashboard/organizer/events" size="sm" variant="outline">
            Kelola event
          </LinkButton>
          <LinkButton to="/dashboard/organizer/orders" size="sm">
            Pesanan
          </LinkButton>
        </div>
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
                  <p className="mt-2 font-display text-2xl font-extrabold text-ink">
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">Pesanan terbaru</h2>
          <Link
            to="/dashboard/organizer/orders"
            className="text-xs font-bold text-brand hover:underline"
          >
            Lihat semua
          </Link>
        </div>
        {overviewQuery.isLoading ? (
          <Skeleton className="mt-4 h-32 rounded-2xl" />
        ) : overviewQuery.data?.recentOrders.length === 0 ? (
          <p className="mt-3 text-sm text-ink-soft">
            Belum ada pesanan. Pesanan akan muncul setelah event dipublikasikan dan ada pembeli.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-line">
            {overviewQuery.data?.recentOrders.map((order) => (
              <Link
                key={order.id}
                to={`/dashboard/organizer/orders/${order.id}`}
                className="flex flex-wrap items-center justify-between gap-2 py-3 transition hover:text-brand"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">
                    {order.eventTitle} · {order.buyerName}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {order.orderNumber} · {formatDateTime(order.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={orderStatusVariant(order.status as OrderStatus)}>
                    {orderStatusLabels[order.status as OrderStatus] ?? order.status}
                  </Badge>
                  <span className="text-sm font-bold text-brand">{formatRupiah(order.total)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold text-ink">Akses check-in</h2>
        <p className="mt-1.5 text-sm text-ink-soft">
          Petugas check-in memakai akun dengan izin ticket:checkin. Bagikan kode tiket atau tautan
          halaman check-in kepada petugas yang bertugas di venue.
        </p>
      </Card>
    </div>
  );
}

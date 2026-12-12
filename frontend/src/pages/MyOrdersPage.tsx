import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { Icon } from '@/components/Icon';
import { fetchMyOrders } from '@/services/orders.api';
import { formatRupiah } from '@/lib/format';
import { formatDateTime, orderStatusLabels, orderStatusVariant } from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';
import type { OrderStatus } from '@/types/ticketing';

const filters: Array<{ value?: OrderStatus; label: string }> = [
  { label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'paid', label: 'Dibayar' },
  { value: 'cancelled', label: 'Dibatalkan' },
  { value: 'expired', label: 'Kedaluwarsa' },
];

export function MyOrdersPage() {
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [page, setPage] = useState(1);

  const ordersQuery = useQuery({
    queryKey: ['orders', status, page],
    queryFn: () => fetchMyOrders({ status, page }),
  });

  return (
    <Container className="py-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Akun</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Pesanan Saya
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Riwayat pesanan tiket dan status pembayarannya.
          </p>
        </div>
        <LinkButton to="/tiket-saya" variant="outline" size="sm">
          <Icon name="ticket" className="h-4 w-4" /> Tiket saya
        </LinkButton>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => {
              setStatus(filter.value);
              setPage(1);
            }}
            className={
              status === filter.value
                ? 'rounded-full bg-brand px-4 py-1.5 text-xs font-bold text-white'
                : 'rounded-full border border-ink/10 bg-white px-4 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand/40'
            }
          >
            {filter.label}
          </button>
        ))}
      </div>

      <div className="mt-6 space-y-4">
        {ordersQuery.isLoading ? (
          Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-32 rounded-3xl" />
          ))
        ) : ordersQuery.isError ? (
          <Alert variant="error" title="Gagal memuat pesanan">
            <p>{getErrorMessage(ordersQuery.error)}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void ordersQuery.refetch()}
            >
              Coba lagi
            </Button>
          </Alert>
        ) : ordersQuery.data?.items.length === 0 ? (
          <EmptyState
            icon="ticket"
            title="Belum ada pesanan"
            description="Pesanan yang kamu buat akan muncul di sini beserta status pembayarannya."
            action={<LinkButton to="/events">Jelajahi event</LinkButton>}
          />
        ) : (
          ordersQuery.data?.items.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={orderStatusVariant(order.status)}>
                      {orderStatusLabels[order.status]}
                    </Badge>
                    <span className="text-xs font-semibold text-ink-soft">{order.orderNumber}</span>
                  </div>
                  <Link
                    to={`/pesanan/${order.id}`}
                    className="mt-2 block font-display text-lg font-bold text-ink hover:text-brand"
                  >
                    {order.event.title}
                  </Link>
                  <p className="mt-1 text-xs text-ink-soft">
                    {formatDateTime(order.event.startsAt, order.event.timezone)} ·{' '}
                    {order.event.venueName ?? 'Venue menyusul'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-extrabold text-brand">
                    {formatRupiah(order.total)}
                  </p>
                  <p className="text-xs text-ink-soft">{order.itemCount} tiket</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
                <LinkButton to={`/pesanan/${order.id}`} size="sm" variant="outline">
                  Lihat pesanan
                </LinkButton>
                {order.status === 'pending' ? (
                  <LinkButton to={`/pesanan/${order.id}/bayar`} size="sm" variant="sunny">
                    Bayar sekarang
                  </LinkButton>
                ) : null}
                {order.status === 'paid' ? (
                  <LinkButton to="/tiket-saya" size="sm">
                    Buka tiket
                  </LinkButton>
                ) : null}
              </div>
            </Card>
          ))
        )}
      </div>

      {ordersQuery.data && ordersQuery.data.meta && ordersQuery.data.meta.totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-ink-soft">
            Halaman {ordersQuery.data.meta.page} dari {ordersQuery.data.meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= ordersQuery.data.meta.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Berikutnya
          </Button>
        </div>
      ) : null}
    </Container>
  );
}

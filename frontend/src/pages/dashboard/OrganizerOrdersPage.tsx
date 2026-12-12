import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { fetchOrganizerOrder, fetchOrganizerOrders } from '@/services/organizer.api';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { Icon } from '@/components/Icon';
import { formatRupiah } from '@/lib/format';
import {
  formatDateTime,
  orderStatusLabels,
  orderStatusVariant,
  paymentMethodLabels,
  ticketStatusLabels,
  ticketStatusVariant,
} from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';
import type { OrderStatus } from '@/types/ticketing';

const filters: Array<{ value?: OrderStatus; label: string }> = [
  { label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'paid', label: 'Lunas' },
  { value: 'cancelled', label: 'Dibatalkan' },
  { value: 'expired', label: 'Kedaluwarsa' },
];

export function OrganizerOrdersPage() {
  const [searchParams] = useSearchParams();
  const eventId = searchParams.get('eventId') ?? undefined;
  const [status, setStatus] = useState<OrderStatus | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const ordersQuery = useQuery({
    queryKey: ['organizer', 'orders', status, search, eventId, page],
    queryFn: () => fetchOrganizerOrders({ status, q: search || undefined, eventId, page }),
  });
  const meta = ordersQuery.data?.meta;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Organizer</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Pesanan
          </h1>
          <p className="mt-1.5 text-sm text-ink-soft">
            Hanya pesanan untuk event milik organizer kamu.
            {eventId ? ' Filter event aktif.' : ''}
          </p>
        </div>
        <LinkButton to="/dashboard/organizer/events" size="sm" variant="outline">
          Event saya
        </LinkButton>
      </div>

      <div className="flex flex-wrap gap-2">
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
        <input
          type="search"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value);
            setPage(1);
          }}
          placeholder="Cari nomor pesanan atau pembeli"
          className="ml-auto h-9 rounded-xl border border-ink/10 bg-white px-3 text-sm focus:border-brand focus:outline-none"
        />
      </div>

      {ordersQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-24 rounded-3xl" />
          ))}
        </div>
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
          description="Pesanan akan muncul setelah pembeli memesan tiket event kamu."
        />
      ) : (
        <div className="space-y-3">
          {ordersQuery.data?.items.map((order) => (
            <Card key={order.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={orderStatusVariant(order.status)}>
                      {orderStatusLabels[order.status]}
                    </Badge>
                    <span className="text-xs font-semibold text-ink-soft">
                      {order.orderNumber}
                    </span>
                  </div>
                  <Link
                    to={`/dashboard/organizer/orders/${order.id}`}
                    className="mt-1.5 block font-display text-base font-bold text-ink hover:text-brand"
                  >
                    {order.event.title}
                  </Link>
                  <p className="text-xs text-ink-soft">
                    {order.buyer.name} · {order.buyer.email}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {formatDateTime(order.createdAt, order.event.timezone)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-extrabold text-brand">
                    {formatRupiah(order.total)}
                  </p>
                  <p className="text-xs text-ink-soft">{order.itemCount} tiket</p>
                  <Link
                    to={`/dashboard/organizer/orders/${order.id}`}
                    className="mt-1 inline-block text-xs font-bold text-brand hover:underline"
                  >
                    Detail pesanan
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {meta && meta.totalPages > 1 ? (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Sebelumnya
          </Button>
          <span className="text-xs font-semibold text-ink-soft">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Berikutnya
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function OrganizerOrderDetailPage() {
  const { orderId = '' } = useParams();
  const orderQuery = useQuery({
    queryKey: ['organizer', 'order', orderId],
    queryFn: () => fetchOrganizerOrder(orderId),
    enabled: Boolean(orderId),
  });

  if (orderQuery.isLoading) {
    return <Skeleton className="h-64 rounded-3xl" />;
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <Alert variant="error" title="Pesanan tidak ditemukan">
        <p>{getErrorMessage(orderQuery.error)}</p>
        <LinkButton to="/dashboard/organizer/orders" size="sm" className="mt-3">
          Kembali ke pesanan
        </LinkButton>
      </Alert>
    );
  }

  const order = orderQuery.data;

  return (
    <div className="space-y-6">
      <Link
        to="/dashboard/organizer/orders"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brand"
      >
        <Icon name="arrow-left" className="h-4 w-4" /> Semua pesanan
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            {order.orderNumber}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            {order.event.title}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {order.buyer.name} · {order.buyer.email}
          </p>
        </div>
        <Badge variant={orderStatusVariant(order.status)}>
          {orderStatusLabels[order.status]}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-display text-sm font-bold text-ink">Pembayaran</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Metode</dt>
              <dd className="font-semibold text-ink">
                {order.paymentMethod ? paymentMethodLabels[order.paymentMethod] : 'Belum dipilih'}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-ink-soft">Dibuat</dt>
              <dd className="font-semibold text-ink">{formatDateTime(order.createdAt)}</dd>
            </div>
            {order.paidAt ? (
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Dibayar</dt>
                <dd className="font-semibold text-ink">{formatDateTime(order.paidAt)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between gap-3 border-t border-line pt-2">
              <dt className="font-bold text-ink">Total</dt>
              <dd className="font-extrabold text-brand">{formatRupiah(order.total)}</dd>
            </div>
          </dl>
        </Card>

        <Card className="p-5">
          <h2 className="font-display text-sm font-bold text-ink">Rincian tiket</h2>
          <div className="mt-3 space-y-2 text-sm">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between gap-3">
                <span className="text-ink-soft">
                  {item.ticketTypeName} x{item.quantity}
                </span>
                <span className="font-semibold text-ink">{formatRupiah(item.subtotal)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="p-6">
        <h2 className="font-display text-lg font-bold text-ink">Peserta</h2>
        <div className="mt-3 divide-y divide-line">
          {order.tickets.map((ticket) => (
            <div
              key={ticket.id}
              className="flex flex-wrap items-center justify-between gap-2 py-3"
            >
              <div>
                <p className="text-sm font-bold text-ink">{ticket.attendeeName}</p>
                <p className="text-xs text-ink-soft">
                  {ticket.ticketTypeName} · {ticket.code}
                  {ticket.attendeeEmail ? ` · ${ticket.attendeeEmail}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {ticket.checkedInAt ? (
                  <span className="text-xs text-ink-soft">
                    Check-in {formatDateTime(ticket.checkedInAt)}
                  </span>
                ) : null}
                <Badge variant={ticketStatusVariant(ticket.status)}>
                  {ticketStatusLabels[ticket.status]}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

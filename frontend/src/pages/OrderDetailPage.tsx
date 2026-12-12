import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { Icon } from '@/components/Icon';
import { TicketQr } from '@/components/TicketQr';
import { fetchOrderDetail, cancelOrder } from '@/services/orders.api';
import { formatRupiah } from '@/lib/format';
import {
  formatCountdown,
  formatDateTime,
  orderStatusLabels,
  orderStatusVariant,
  paymentMethodLabels,
  ticketStatusLabels,
  ticketStatusVariant,
} from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';

export function OrderDetailPage() {
  const { orderId = '' } = useParams();
  const queryClient = useQueryClient();
  const [now, setNow] = useState(Date.now());
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const orderQuery = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => fetchOrderDetail(orderId),
    enabled: Boolean(orderId),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelOrder(orderId),
    onSuccess: (order) => {
      queryClient.setQueryData(['order', orderId], order);
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      setConfirmCancel(false);
    },
    onError: (error) => setActionError(getErrorMessage(error)),
  });

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (orderQuery.isLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-80 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </Container>
    );
  }

  if (orderQuery.isError || !orderQuery.data) {
    return (
      <Container className="py-12">
        <Alert variant="error" title="Pesanan tidak ditemukan">
          <p>{getErrorMessage(orderQuery.error)}</p>
          <LinkButton to="/pesanan" size="sm" className="mt-3">
            Lihat semua pesanan
          </LinkButton>
        </Alert>
      </Container>
    );
  }

  const order = orderQuery.data;
  const pending = order.status === 'pending';
  const paid = order.status === 'paid';

  return (
    <Container className="py-8 lg:py-12">
      <Link
        to="/pesanan"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brand"
      >
        <Icon name="arrow-left" className="h-4 w-4" /> Semua pesanan
      </Link>

      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">
            {order.orderNumber}
          </p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            {order.event.title}
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            {formatDateTime(order.event.startsAt, order.event.timezone)} ·{' '}
            {order.event.venueName ?? 'Venue menyusul'}
          </p>
        </div>
        <Badge variant={orderStatusVariant(order.status)}>
          {orderStatusLabels[order.status]}
        </Badge>
      </div>

      {pending ? (
        <div className="mt-5 rounded-2xl border border-sunny/60 bg-sunny-soft p-4">
          <p className="text-sm font-bold text-[#7a5800]">
            Selesaikan pembayaran dalam {formatCountdown(order.expiresAt, now)}
          </p>
          <p className="mt-1 text-xs text-[#7a5800]/80">
            Kuota tiket dikunci sampai batas waktu ini. Setelah lewat, pesanan kedaluwarsa dan tiket
            dilepas otomatis.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <LinkButton to={`/pesanan/${order.id}/bayar`} size="sm" variant="sunny">
              <Icon name="ticket" className="h-4 w-4" /> Bayar sekarang
            </LinkButton>
            {confirmCancel ? (
              <>
                <Button
                  size="sm"
                  variant="secondary"
                  loading={cancelMutation.isPending}
                  onClick={() => cancelMutation.mutate()}
                >
                  Ya, batalkan pesanan
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setConfirmCancel(false)}>
                  Tidak
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setConfirmCancel(true)}>
                Batalkan pesanan
              </Button>
            )}
          </div>
          {actionError ? (
            <p className="mt-2 text-xs font-semibold text-[#d94848]">{actionError}</p>
          ) : null}
        </div>
      ) : null}

      {paid ? (
        <div className="mt-5 rounded-2xl border border-mint/50 bg-mint-soft p-4">
          <p className="text-sm font-bold text-[#0f6b41]">Pembayaran berhasil diterima.</p>
          <p className="mt-1 text-xs text-[#0f6b41]/80">
            Tunjukkan kode QR di bawah saat check-in. Setiap tiket hanya dapat dipakai satu kali.
          </p>
          <LinkButton to="/tiket-saya" size="sm" variant="outline" className="mt-3">
            Buka tiket saya
          </LinkButton>
        </div>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink">Tiket</h2>
            <div className="mt-4 space-y-4">
              {order.tickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="flex flex-col gap-4 rounded-2xl border border-ink/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-display text-sm font-bold text-ink">
                        {ticket.attendeeName}
                      </p>
                      <Badge variant={ticketStatusVariant(ticket.status)}>
                        {ticketStatusLabels[ticket.status]}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-ink-soft">
                      {ticket.ticketTypeName} · {ticket.code}
                    </p>
                    {ticket.checkedInAt ? (
                      <p className="mt-1 text-xs text-[#0f8a52]">
                        Check-in {formatDateTime(ticket.checkedInAt, order.event.timezone)}
                      </p>
                    ) : null}
                  </div>
                  {ticket.qrToken && (ticket.status === 'valid' || ticket.status === 'checked_in') ? (
                    <TicketQr value={ticket.qrToken} size={112} />
                  ) : (
                    <p className="text-xs text-ink-soft">
                      QR tersedia setelah pembayaran berhasil.
                    </p>
                  )}
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink">Rincian tiket</h2>
            <div className="mt-4 space-y-2">
              {order.items.map((item) => (
                <div key={item.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-ink-soft">
                    {item.ticketTypeName} x{item.quantity}
                  </span>
                  <span className="font-semibold text-ink">{formatRupiah(item.subtotal)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-semibold text-ink">{formatRupiah(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Biaya layanan</span>
                <span className="font-semibold text-ink">{formatRupiah(order.serviceFee)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base">
                <span className="font-bold text-ink">Total</span>
                <span className="font-extrabold text-brand">{formatRupiah(order.total)}</span>
              </div>
            </div>
          </Card>
        </div>

        <aside className="space-y-5">
          <Card className="p-5">
            <h2 className="font-display text-sm font-bold text-ink">Informasi pesanan</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Nomor</dt>
                <dd className="font-semibold text-ink">{order.orderNumber}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Dibuat</dt>
                <dd className="font-semibold text-ink">
                  {formatDateTime(order.createdAt, order.event.timezone)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-soft">Metode</dt>
                <dd className="font-semibold text-ink">
                  {order.paymentMethod ? paymentMethodLabels[order.paymentMethod] : 'Belum dipilih'}
                </dd>
              </div>
              {order.paidAt ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Dibayar</dt>
                  <dd className="font-semibold text-ink">
                    {formatDateTime(order.paidAt, order.event.timezone)}
                  </dd>
                </div>
              ) : null}
              {order.paymentReference ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-soft">Referensi</dt>
                  <dd className="font-semibold text-ink">{order.paymentReference}</dd>
                </div>
              ) : null}
            </dl>
          </Card>

          <Card className="p-5">
            <h2 className="font-display text-sm font-bold text-ink">Pemesan</h2>
            <p className="mt-2 text-sm font-semibold text-ink">{order.buyer.name}</p>
            <p className="text-xs text-ink-soft">{order.buyer.email}</p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}

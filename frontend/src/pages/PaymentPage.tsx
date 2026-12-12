import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { Icon } from '@/components/Icon';
import { fetchOrderDetail, payOrder } from '@/services/orders.api';
import { formatRupiah } from '@/lib/format';
import { formatCountdown, paymentMethodLabels } from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/cn';
import type { PaymentMethod } from '@/types/ticketing';

const methods: Array<{ id: PaymentMethod; hint: string }> = [
  { id: 'qris', hint: 'Pindai kode QRIS dengan aplikasi pembayaran.' },
  { id: 'bank_transfer', hint: 'Virtual account simulasi untuk transfer bank.' },
  { id: 'ewallet', hint: 'Pembayaran simulasi melalui e-wallet.' },
];

export function PaymentPage() {
  const { orderId = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [method, setMethod] = useState<PaymentMethod>('qris');
  const [error, setError] = useState<string | null>(null);

  const orderQuery = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => fetchOrderDetail(orderId),
    enabled: Boolean(orderId),
  });

  const payMutation = useMutation({
    mutationFn: () => payOrder(orderId, method),
    onSuccess: (order) => {
      queryClient.setQueryData(['order', orderId], order);
      void queryClient.invalidateQueries({ queryKey: ['orders'] });
      void queryClient.invalidateQueries({ queryKey: ['tickets'] });
      navigate(`/pesanan/${orderId}`, { replace: true });
    },
    onError: (mutationError) => setError(getErrorMessage(mutationError)),
  });

  if (orderQuery.isLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-72 rounded-3xl" />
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

  if (order.status === 'paid') {
    return (
      <Container className="py-12">
        <Alert variant="success" title="Pesanan sudah dibayar">
          <p>Pembayaran pesanan {order.orderNumber} sudah tercatat.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <LinkButton to={`/pesanan/${order.id}`} size="sm">
              Lihat tiket
            </LinkButton>
            <LinkButton to="/tiket-saya" size="sm" variant="outline">
              Tiket saya
            </LinkButton>
          </div>
        </Alert>
      </Container>
    );
  }

  if (order.status !== 'pending') {
    return (
      <Container className="py-12">
        <Alert variant="warning" title="Pesanan tidak bisa dibayar">
          <p>
            Status pesanan {order.orderNumber} saat ini adalah {order.status}. Buat pesanan baru
            untuk mendapatkan tiket.
          </p>
          <LinkButton to={`/events/${order.event.slug}`} size="sm" className="mt-3">
            Kembali ke event
          </LinkButton>
        </Alert>
      </Container>
    );
  }

  return (
    <Container className="py-8 lg:py-12">
      <Link
        to={`/pesanan/${order.id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brand"
      >
        <Icon name="arrow-left" className="h-4 w-4" /> Kembali ke pesanan
      </Link>

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Pembayaran</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Pilih metode pembayaran
        </h1>
        <p className="mt-1 text-sm text-ink-soft">{order.event.title}</p>
      </div>

      <div className="mt-5 rounded-2xl border border-sunny/60 bg-sunny-soft p-4 text-sm text-[#7a5800]">
        <p className="font-bold">Simulasi pembayaran</p>
        <p className="mt-1 text-xs leading-relaxed">
          HIMATIX belum terhubung ke payment gateway. Tombol bayar di bawah akan menandai pesanan
          sebagai lunas secara langsung tanpa transaksi nyata. Batas waktu:{' '}
          {formatCountdown(order.expiresAt)}.
        </p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-ink">Metode</h2>
          <div className="mt-4 space-y-3">
            {methods.map((item) => (
              <label
                key={item.id}
                className={cn(
                  'flex cursor-pointer items-start gap-3 rounded-2xl border-2 p-4 transition',
                  method === item.id
                    ? 'border-brand bg-brand-soft/60'
                    : 'border-ink/10 hover:border-brand/40',
                )}
              >
                <input
                  type="radio"
                  name="payment-method"
                  value={item.id}
                  checked={method === item.id}
                  onChange={() => setMethod(item.id)}
                  className="mt-1 h-4 w-4 accent-brand"
                />
                <span>
                  <span className="block text-sm font-bold text-ink">
                    {paymentMethodLabels[item.id]}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-soft">{item.hint}</span>
                </span>
              </label>
            ))}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-soft">
            Metode pembayaran dicatat pada pesanan agar riwayat dan laporan organizer tetap
            konsisten. Tidak ada data kartu atau rekening yang diminta.
          </p>
        </Card>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Total</h2>
              <Badge variant="sunny">{order.orderNumber}</Badge>
            </div>
            <p className="mt-3 font-display text-3xl font-extrabold text-brand">
              {formatRupiah(order.total)}
            </p>
            <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Tiket</span>
                <span className="font-semibold text-ink">{order.itemCount} tiket</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Biaya layanan</span>
                <span className="font-semibold text-ink">{formatRupiah(order.serviceFee)}</span>
              </div>
            </div>

            {error ? (
              <p className="mt-4 rounded-xl bg-coral-soft px-3 py-2 text-xs font-semibold text-[#d94848]">
                {error}
              </p>
            ) : null}

            <Button
              size="lg"
              className="mt-4 w-full"
              loading={payMutation.isPending}
              onClick={() => {
                setError(null);
                payMutation.mutate();
              }}
            >
              Bayar {formatRupiah(order.total)}
            </Button>
            <p className="mt-2 text-center text-xs text-ink-soft">
              Tombol ini mensimulasikan pembayaran berhasil.
            </p>
          </Card>
        </aside>
      </div>
    </Container>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/Icon';
import { useAuth } from '@/features/auth/AuthProvider';
import { fetchEventDetail } from '@/services/events.api';
import { createOrder } from '@/services/orders.api';
import { formatEventDate, formatEventTime, formatRupiah } from '@/lib/format';
import { getErrorMessage } from '@/lib/errors';
import type { TicketType } from '@/types/event';

const SERVICE_FEE = 2500;

interface Selection {
  type: TicketType;
  quantity: number;
}

function parseItems(raw: string | null): Array<{ id: string; quantity: number }> {
  if (!raw) {
    return [];
  }
  return raw
    .split(',')
    .map((part) => part.split(':'))
    .filter((parts) => parts.length === 2)
    .map(([id, quantity]) => ({
      id: id ?? '',
      quantity: Math.max(1, Math.min(10, Number(quantity) || 0)),
    }))
    .filter((item) => item.id && item.quantity > 0);
}

export function CheckoutPage() {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const eventQuery = useQuery({
    queryKey: ['event', slug],
    queryFn: () => fetchEventDetail(slug),
    enabled: Boolean(slug),
  });

  const [buyer, setBuyer] = useState({
    name: user?.name ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
  });
  const [attendees, setAttendees] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (result) => {
      navigate(`/pesanan/${result.orderId}`, { replace: true });
    },
  });

  if (eventQuery.isLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-8 w-56" />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <Skeleton className="h-96 rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </Container>
    );
  }

  if (eventQuery.isError || !eventQuery.data) {
    return (
      <Container className="py-12">
        <Alert variant="error" title="Gagal memuat event">
          <p>{getErrorMessage(eventQuery.error)}</p>
          <Link to="/events" className="mt-3 inline-block text-sm font-bold text-brand">
            Kembali ke daftar event
          </Link>
        </Alert>
      </Container>
    );
  }

  const event = eventQuery.data;
  const requested = parseItems(searchParams.get('items'));
  const selections: Selection[] = requested
    .map((item) => {
      const type = event.ticketTypes.find((candidate) => candidate.id === item.id);
      return type ? { type, quantity: item.quantity } : null;
    })
    .filter((entry): entry is Selection => Boolean(entry));
  const ticketCount = selections.reduce((sum, entry) => sum + entry.quantity, 0);
  const subtotal = selections.reduce(
    (sum, entry) => sum + entry.type.price * entry.quantity,
    0,
  );
  const total = subtotal + SERVICE_FEE * ticketCount;

  if (selections.length === 0 || ticketCount === 0) {
    return (
      <Container className="py-12">
        <Alert variant="warning" title="Belum ada tiket yang dipilih">
          <p>Pilih jumlah tiket pada halaman event sebelum melanjutkan ke pemesanan.</p>
          <Link to={`/events/${event.slug}`} className="mt-3 inline-block text-sm font-bold text-brand">
            Kembali ke halaman event
          </Link>
        </Alert>
      </Container>
    );
  }

  function attendeeKey(typeId: string, index: number): string {
    return `${typeId}:${index}`;
  }

  async function handleSubmit(formEvent: React.FormEvent) {
    formEvent.preventDefault();
    setFormError(null);

    if (buyer.name.trim().length < 2 || !buyer.email.includes('@')) {
      setFormError('Lengkapi nama dan email pemesan yang valid.');
      return;
    }

    const items = selections.map((selection) => ({
      ticketTypeId: selection.type.id,
      quantity: selection.quantity,
      attendees: Array.from({ length: selection.quantity }, (_, index) => {
        const name =
          attendees[attendeeKey(selection.type.id, index)]?.trim() || buyer.name.trim();
        return { name };
      }),
    }));

    const invalid = items.some((item) => item.attendees.some((attendee) => attendee.name.length < 2));
    if (invalid) {
      setFormError('Nama setiap peserta minimal 2 karakter.');
      return;
    }

    try {
      await mutation.mutateAsync({
        eventId: event.id,
        items,
        buyer: {
          name: buyer.name.trim(),
          email: buyer.email.trim(),
          phone: buyer.phone.trim() || undefined,
        },
      });
    } catch (error) {
      setFormError(getErrorMessage(error));
    }
  }

  return (
    <Container className="py-8 lg:py-12">
      <Link
        to={`/events/${event.slug}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-brand"
      >
        <Icon name="arrow-left" className="h-4 w-4" /> Kembali ke event
      </Link>

      <div className="mt-4">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Pemesanan</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Lengkapi data tiket
        </h1>
        <p className="mt-1 text-sm text-ink-soft">{event.title}</p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5">
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink">Data pemesan</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input
                label="Nama lengkap"
                required
                value={buyer.name}
                onChange={(changeEvent) =>
                  setBuyer((current) => ({ ...current, name: changeEvent.target.value }))
                }
              />
              <Input
                label="Email"
                type="email"
                required
                value={buyer.email}
                onChange={(changeEvent) =>
                  setBuyer((current) => ({ ...current, email: changeEvent.target.value }))
                }
              />
              <Input
                label="Nomor HP"
                hint="Opsional, untuk informasi penting dari organizer."
                value={buyer.phone}
                onChange={(changeEvent) =>
                  setBuyer((current) => ({ ...current, phone: changeEvent.target.value }))
                }
              />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-bold text-ink">Data peserta</h2>
              <Badge variant="brand">{ticketCount} tiket</Badge>
            </div>
            <p className="mt-1 text-xs text-ink-soft">
              Nama peserta akan tercetak pada tiket elektronik. Kosongkan untuk memakai nama
              pemesan.
            </p>
            <div className="mt-4 space-y-4">
              {selections.map((selection) => (
                <div key={selection.type.id}>
                  <p className="text-sm font-bold text-ink">
                    {selection.type.name} · {selection.quantity} tiket
                  </p>
                  <div className="mt-2 grid gap-3 sm:grid-cols-2">
                    {Array.from({ length: selection.quantity }, (_, index) => {
                      const key = attendeeKey(selection.type.id, index);
                      return (
                        <Input
                          key={key}
                          label={`Nama peserta ${index + 1}`}
                          placeholder={buyer.name}
                          value={attendees[key] ?? ''}
                          onChange={(changeEvent) =>
                            setAttendees((current) => ({
                              ...current,
                              [key]: changeEvent.target.value,
                            }))
                          }
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <Card className="p-6">
            <h2 className="font-display text-lg font-bold text-ink">Ringkasan pesanan</h2>
            <div className="mt-4 space-y-2">
              {selections.map((selection) => (
                <div key={selection.type.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-ink-soft">
                    {selection.type.name} x{selection.quantity}
                  </span>
                  <span className="font-semibold text-ink">
                    {formatRupiah(selection.type.price * selection.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-soft">Subtotal</span>
                <span className="font-semibold text-ink">{formatRupiah(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-soft">Biaya layanan ({ticketCount} tiket)</span>
                <span className="font-semibold text-ink">
                  {formatRupiah(SERVICE_FEE * ticketCount)}
                </span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base">
                <span className="font-bold text-ink">Total</span>
                <span className="font-extrabold text-brand">{formatRupiah(total)}</span>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-cream p-3 text-xs leading-relaxed text-ink-soft">
              <p className="font-semibold text-ink">
                {formatEventDate(event.startsAt, event.timezone)} ·{' '}
                {formatEventTime(event.startsAt, event.timezone)} WIB
              </p>
              <p>
                {event.venueName ?? 'Venue menyusul'} · {event.city ?? 'Indonesia'}
              </p>
            </div>

            {formError ? (
              <p className="mt-4 rounded-xl bg-coral-soft px-3 py-2 text-xs font-semibold text-[#d94848]">
                {formError}
              </p>
            ) : null}

            <Button
              type="submit"
              size="lg"
              className="mt-4 w-full"
              loading={mutation.isPending}
            >
              Buat pesanan
            </Button>
            <p className="mt-2 text-center text-xs text-ink-soft">
              Kuota dikunci 30 menit sampai pembayaran diselesaikan.
            </p>
          </Card>
        </aside>
      </form>
    </Container>
  );
}

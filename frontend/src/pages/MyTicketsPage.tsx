import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Card, EmptyState, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { TicketQr } from '@/components/TicketQr';
import { fetchMyTickets } from '@/services/orders.api';
import { formatDateTime, ticketStatusLabels, ticketStatusVariant } from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';
import type { TicketStatus } from '@/types/ticketing';

const filters: Array<{ value?: TicketStatus; label: string }> = [
  { label: 'Semua' },
  { value: 'valid', label: 'Aktif' },
  { value: 'checked_in', label: 'Sudah check-in' },
];

export function MyTicketsPage() {
  const [status, setStatus] = useState<TicketStatus | undefined>(undefined);

  const ticketsQuery = useQuery({
    queryKey: ['tickets', status],
    queryFn: () => fetchMyTickets({ status }),
  });

  return (
    <Container className="py-8 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Akun</p>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
            Tiket Saya
          </h1>
          <p className="mt-1 text-sm text-ink-soft">
            Tunjukkan QR tiket ini kepada petugas saat masuk ke venue.
          </p>
        </div>
        <LinkButton to="/pesanan" variant="outline" size="sm">
          <IconReceipt /> Pesanan saya
        </LinkButton>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((filter) => (
          <button
            key={filter.label}
            type="button"
            onClick={() => setStatus(filter.value)}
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
        {ticketsQuery.isLoading ? (
          Array.from({ length: 2 }, (_, index) => (
            <Skeleton key={index} className="h-56 rounded-3xl" />
          ))
        ) : ticketsQuery.isError ? (
          <Alert variant="error" title="Gagal memuat tiket">
            <p>{getErrorMessage(ticketsQuery.error)}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void ticketsQuery.refetch()}
            >
              Coba lagi
            </Button>
          </Alert>
        ) : ticketsQuery.data?.length === 0 ? (
          <EmptyState
            icon="ticket"
            title="Belum ada tiket"
            description="Tiket aktif akan muncul setelah pembayaran pesanan berhasil."
            action={<LinkButton to="/events">Cari event</LinkButton>}
          />
        ) : (
          ticketsQuery.data?.map((ticket) => (
            <Card key={ticket.id} className="overflow-hidden">
              <div className="grid gap-5 p-5 md:grid-cols-[auto_1fr]">
                <div className="flex flex-col items-center gap-2">
                  <TicketQr value={ticket.qrToken} size={180} />
                  <p className="text-xs font-bold tracking-wider text-ink">{ticket.code}</p>
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={ticketStatusVariant(ticket.status)}>
                      {ticketStatusLabels[ticket.status]}
                    </Badge>
                    <span className="text-xs font-semibold text-ink-soft">
                      {ticket.ticketTypeName}
                    </span>
                  </div>
                  <Link
                    to={`/events/${ticket.event.slug}`}
                    className="mt-2 block font-display text-xl font-extrabold text-ink hover:text-brand"
                  >
                    {ticket.event.title}
                  </Link>
                  <p className="mt-1 text-sm text-ink-soft">
                    {formatDateTime(ticket.event.startsAt, ticket.event.timezone)}
                  </p>
                  <p className="text-sm text-ink-soft">
                    {ticket.event.venueName ?? 'Venue menyusul'} ·{' '}
                    {ticket.event.city ?? 'Indonesia'}
                  </p>

                  <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                        Peserta
                      </dt>
                      <dd className="font-bold text-ink">{ticket.attendeeName}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                        Nomor pesanan
                      </dt>
                      <dd className="font-bold text-ink">{ticket.orderNumber}</dd>
                    </div>
                  </dl>

                  {ticket.checkedInAt ? (
                    <p className="mt-3 rounded-xl bg-mint-soft px-3 py-2 text-xs font-semibold text-[#0f6b41]">
                      Check-in tercatat {formatDateTime(ticket.checkedInAt, ticket.event.timezone)}
                    </p>
                  ) : (
                    <p className="mt-3 rounded-xl bg-cream px-3 py-2 text-xs leading-relaxed text-ink-soft">
                      Satu tiket hanya berlaku untuk satu orang dan satu kali check-in. Jangan
                      bagikan kode QR ini.
                    </p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </Container>
  );
}

function IconReceipt() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Z" />
      <path d="M9 8h6M9 12h6" />
    </svg>
  );
}

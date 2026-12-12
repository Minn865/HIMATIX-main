import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchCheckinEvents,
  fetchCheckinRecent,
  fetchCheckinSummary,
  validateTicket,
} from '@/services/checkin.api';
import { Card, Skeleton } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Input';
import { Icon } from '@/components/Icon';
import { formatDateTime, ticketStatusLabels, ticketStatusVariant } from '@/lib/ticketing';
import { getErrorMessage } from '@/lib/errors';
import type { CheckinTicket, TicketStatus } from '@/types/ticketing';

export function CheckinOverviewPage() {
  const queryClient = useQueryClient();
  const [eventId, setEventId] = useState('');
  const [token, setToken] = useState('');
  const [result, setResult] = useState<CheckinTicket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const eventsQuery = useQuery({
    queryKey: ['checkin', 'events'],
    queryFn: fetchCheckinEvents,
  });

  const summaryQuery = useQuery({
    queryKey: ['checkin', 'summary', eventId],
    queryFn: () => fetchCheckinSummary(eventId || undefined),
  });

  const recentQuery = useQuery({
    queryKey: ['checkin', 'recent', eventId],
    queryFn: () => fetchCheckinRecent(eventId || undefined),
  });

  async function handleValidate(submitEvent: React.FormEvent) {
    submitEvent.preventDefault();
    setError(null);
    setResult(null);
    if (token.trim().length < 4) {
      setError('Masukkan kode tiket atau token QR yang valid.');
      return;
    }
    setLoading(true);
    try {
      const ticket = await validateTicket(token.trim());
      if (eventId && ticket.event.id !== eventId) {
        setError('Tiket ini bukan untuk event yang sedang dipilih.');
      } else {
        setResult(ticket);
        setToken('');
        void queryClient.invalidateQueries({ queryKey: ['checkin'] });
      }
    } catch (validationError) {
      setError(getErrorMessage(validationError));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand">Check-in</p>
        <h1 className="mt-1 font-display text-2xl font-extrabold text-ink sm:text-3xl">
          Validasi Tiket
        </h1>
        <p className="mt-1.5 text-sm text-ink-soft">
          Masukkan token QR atau kode tiket. Validasi dilakukan di server dan hanya untuk event
          organizer kamu.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Tiket terbit', value: summaryQuery.data?.issued ?? 0, icon: 'ticket' as const },
          {
            label: 'Sudah check-in',
            value: summaryQuery.data?.checkedIn ?? 0,
            icon: 'check' as const,
          },
          {
            label: 'Belum check-in',
            value: summaryQuery.data?.remaining ?? 0,
            icon: 'clock' as const,
          },
        ].map((stat) => (
          <Card key={stat.label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
                {stat.label}
              </p>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon name={stat.icon} className="h-4 w-4" />
              </span>
            </div>
            {summaryQuery.isLoading ? (
              <Skeleton className="mt-2 h-8 w-16" />
            ) : (
              <p className="mt-2 font-display text-3xl font-extrabold text-ink">
                {stat.value.toLocaleString('id-ID')}
              </p>
            )}
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-ink">Validasi tiket</h2>
          <form onSubmit={handleValidate} className="mt-4 space-y-4">
            <Select
              label="Event"
              value={eventId}
              onChange={(changeEvent) => setEventId(changeEvent.target.value)}
            >
              <option value="">Semua event saya</option>
              {eventsQuery.data?.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title}
                </option>
              ))}
            </Select>
            <Input
              label="Token QR atau kode tiket"
              required
              hint="Contoh kode tiket: TIX-XXXXXXXXXX. Token QR disalin dari tiket pembeli."
              value={token}
              onChange={(changeEvent) => setToken(changeEvent.target.value)}
              icon="ticket"
            />
            <Button type="submit" loading={loading} className="w-full">
              <Icon name="shield" className="h-4 w-4" /> Validasi dan check-in
            </Button>
          </form>

          {eventsQuery.isError ? (
            <Alert variant="error" title="Gagal memuat event" className="mt-4">
              <p>{getErrorMessage(eventsQuery.error)}</p>
            </Alert>
          ) : null}

          {error ? (
            <Alert variant="error" title="Check-in gagal" className="mt-4">
              <p>{error}</p>
            </Alert>
          ) : null}

          {result ? (
            <Alert variant="success" title="Check-in berhasil" className="mt-4">
              <p className="font-semibold text-ink">{result.attendeeName}</p>
              <p className="text-xs">
                {result.ticketTypeName} · {result.code} · {result.orderNumber}
              </p>
              <p className="text-xs">
                {result.event.title} ·{' '}
                {result.checkedInAt ? formatDateTime(result.checkedInAt) : 'baru saja'}
              </p>
            </Alert>
          ) : null}
        </Card>

        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-ink">Check-in terbaru</h2>
          {recentQuery.isLoading ? (
            <Skeleton className="mt-4 h-40 rounded-2xl" />
          ) : recentQuery.isError ? (
            <p className="mt-3 text-sm text-ink-soft">{getErrorMessage(recentQuery.error)}</p>
          ) : recentQuery.data?.length === 0 ? (
            <p className="mt-3 text-sm text-ink-soft">
              Belum ada check-in tercatat untuk filter ini.
            </p>
          ) : (
            <div className="mt-3 divide-y divide-line">
              {recentQuery.data?.map((ticket) => (
                <div key={ticket.ticketId} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-ink">{ticket.attendeeName}</p>
                    <Badge variant={ticketStatusVariant(ticket.status as TicketStatus)}>
                      {ticketStatusLabels[ticket.status as TicketStatus] ?? ticket.status}
                    </Badge>
                  </div>
                  <p className="text-xs text-ink-soft">
                    {ticket.ticketTypeName} · {ticket.code}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {ticket.checkedInAt ? formatDateTime(ticket.checkedInAt) : '-'}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

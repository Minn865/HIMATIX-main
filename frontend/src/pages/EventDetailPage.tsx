import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { LinkButton } from '@/components/ui/LinkButton';
import { EmptyState, Skeleton } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { CategoryIcon, Icon } from '@/components/Icon';
import { fetchEventDetail } from '@/services/events.api';
import { getCategoryVisual } from '@/lib/eventVisuals';
import { formatEventDate, formatEventTime, formatRupiah } from '@/lib/format';
import { getErrorMessage, isApiError } from '@/lib/errors';

export function EventDetailPage() {
  const { slug = '' } = useParams();
  const [shareMessage, setShareMessage] = useState<string | null>(null);
  const [quantities, setQuantities] = useState<Record<string, number>>({});

  const eventQuery = useQuery({
    queryKey: ['event', slug],
    queryFn: () => fetchEventDetail(slug),
    enabled: Boolean(slug),
  });

  async function handleShare() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage('Tautan event disalin.');
    } catch {
      setShareMessage('Salin tautan dari address bar browser kamu.');
    }
    window.setTimeout(() => setShareMessage(null), 4000);
  }

  if (eventQuery.isLoading) {
    return (
      <Container className="py-10">
        <Skeleton className="h-5 w-64" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-5">
            <Skeleton className="h-60 rounded-3xl sm:h-72" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-40 rounded-3xl" />
          </div>
          <Skeleton className="h-72 rounded-3xl" />
        </div>
      </Container>
    );
  }

  if (eventQuery.isError) {
    const notFound = isApiError(eventQuery.error) && eventQuery.error.status === 404;
    return (
      <Container className="py-16">
        {notFound ? (
          <EmptyState
            icon="calendar"
            title="Event tidak ditemukan"
            description="Event ini mungkin belum dipublikasikan atau sudah tidak tersedia."
            action={<LinkButton to="/events">Jelajahi event lain</LinkButton>}
          />
        ) : (
          <Alert variant="error" title="Gagal memuat event">
            <p>{getErrorMessage(eventQuery.error)}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void eventQuery.refetch()}
            >
              <Icon name="refresh" className="h-4 w-4" /> Coba lagi
            </Button>
          </Alert>
        )}
      </Container>
    );
  }

  const event = eventQuery.data;
  if (!event) {
    return null;
  }

  const visual = getCategoryVisual(event.category.slug);
  const ticketTypes = event.ticketTypes ?? [];
  const selectedTickets = ticketTypes
    .map((type) => ({ type, quantity: quantities[type.id] ?? 0 }))
    .filter((entry) => entry.quantity > 0);
  const selectedCount = selectedTickets.reduce((sum, entry) => sum + entry.quantity, 0);
  const checkoutUrl = `/checkout/${encodeURIComponent(event.slug)}?items=${selectedTickets
    .map((entry) => `${entry.type.id}:${entry.quantity}`)
    .join(',')}`;
  const onSaleTypes = ticketTypes.filter((type) => type.isOnSale);
  const cheapestPrice = onSaleTypes.length
    ? Math.min(...onSaleTypes.map((type) => type.price))
    : null;

  return (
    <Container className="py-8 lg:py-12">
      <nav className="flex flex-wrap items-center gap-2 text-xs font-semibold text-ink-soft" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand">
          Beranda
        </Link>
        <Icon name="chevron-right" className="h-3.5 w-3.5" />
        <Link to="/events" className="hover:text-brand">
          Jelajahi Event
        </Link>
        <Icon name="chevron-right" className="h-3.5 w-3.5" />
        <span className="line-clamp-1 text-ink">{event.title}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <div
            className="relative h-56 overflow-hidden rounded-[32px] sm:h-72"
            style={{ backgroundImage: visual.gradient }}
          >
            <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/15" aria-hidden="true" />
            <div className="absolute -bottom-16 left-10 h-52 w-52 rounded-full bg-white/10" aria-hidden="true" />
            <CategoryIcon
              icon={event.category.icon}
              className="absolute right-8 top-1/2 h-28 w-28 -translate-y-1/2 text-white/20"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/50 to-transparent p-6">
              <Badge variant="neutral" className="bg-white/95 text-ink" icon="grid">
                {event.category.name}
              </Badge>
              <h1 className="mt-3 max-w-2xl font-display text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                {event.title}
              </h1>
            </div>
          </div>

          {event.summary ? (
            <p className="mt-6 text-base leading-relaxed text-ink-soft">{event.summary}</p>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon name="calendar" className="h-4.5 w-4.5" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Tanggal
              </p>
              <p className="mt-1 text-sm font-bold text-ink">
                {formatEventDate(event.startsAt, event.timezone)}
              </p>
              <p className="text-xs text-ink-soft">
                {formatEventTime(event.startsAt, event.timezone)} -{' '}
                {formatEventTime(event.endsAt, event.timezone)} WIB
              </p>
            </div>

            <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral-soft text-coral">
                <Icon name="map-pin" className="h-4.5 w-4.5" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Lokasi
              </p>
              <p className="mt-1 text-sm font-bold text-ink">{event.venueName ?? 'Menyusul'}</p>
              <p className="text-xs text-ink-soft">{event.city ?? 'Indonesia'}</p>
            </div>

            <div className="rounded-2xl border border-ink/5 bg-white p-4 shadow-soft">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sunny-soft text-[#a87a00]">
                <Icon name="ticket" className="h-4.5 w-4.5" />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Tiket
              </p>
              <p className="mt-1 text-sm font-bold text-ink">
                {cheapestPrice === null ? 'Belum dijual' : `Mulai ${formatRupiah(cheapestPrice)}`}
              </p>
              <p className="text-xs text-ink-soft">
                {onSaleTypes.length ? `${onSaleTypes.length} tipe tiket tersedia` : 'Segera diumumkan'}
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-3xl border border-ink/5 bg-white p-6 shadow-soft">
            <h2 className="font-display text-lg font-bold text-ink">Tentang Event</h2>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-soft">
              {(event.description ?? event.summary ?? 'Deskripsi event belum tersedia.')
                .split('\n\n')
                .filter(Boolean)
                .map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
            </div>

            {event.venueAddress ? (
              <div className="mt-5 flex items-start gap-2.5 rounded-2xl bg-cream p-4 text-sm text-ink-soft">
                <Icon name="map-pin" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                <div>
                  <p className="font-semibold text-ink">{event.venueName ?? 'Venue'}</p>
                  <p>{event.venueAddress}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl border border-ink/5 bg-white p-6 shadow-lift">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-ink">Tiket</h2>
              <Badge variant={onSaleTypes.length ? 'mint' : 'neutral'} icon="ticket">
                {onSaleTypes.length ? 'Dijual' : 'Belum dijual'}
              </Badge>
            </div>

            {ticketTypes.length === 0 ? (
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Organizer belum menambahkan tipe tiket untuk event ini.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {ticketTypes.map((type) => {
                  const quantity = quantities[type.id] ?? 0;
                  const maxQuantity = Math.min(type.maxPerOrder, type.remaining);
                  return (
                    <div
                      key={type.id}
                      className="rounded-2xl border border-ink/10 bg-cream/60 p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-sm font-bold text-ink">{type.name}</p>
                          {type.description ? (
                            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                              {type.description}
                            </p>
                          ) : null}
                          <p className="mt-1 text-xs text-ink-soft">
                            Sisa {type.remaining} tiket · maks {type.maxPerOrder} per pesanan
                          </p>
                        </div>
                        <p className="shrink-0 text-sm font-extrabold text-brand">
                          {formatRupiah(type.price)}
                        </p>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-3">
                        <span className="text-xs font-semibold text-ink-soft">
                          {type.isOnSale ? 'Jumlah' : 'Tidak sedang dijual'}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            aria-label={`Kurangi tiket ${type.name}`}
                            disabled={quantity === 0}
                            onClick={() =>
                              setQuantities((current) => ({
                                ...current,
                                [type.id]: Math.max(0, (current[type.id] ?? 0) - 1),
                              }))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink/15 bg-white text-lg font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            -
                          </button>
                          <span className="w-6 text-center text-sm font-bold text-ink">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            aria-label={`Tambah tiket ${type.name}`}
                            disabled={!type.isOnSale || quantity >= maxQuantity}
                            onClick={() =>
                              setQuantities((current) => ({
                                ...current,
                                [type.id]: Math.min(maxQuantity, (current[type.id] ?? 0) + 1),
                              }))
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-ink/15 bg-white text-lg font-bold text-ink disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-5 space-y-2 border-t border-line pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-ink-soft">Dipilih</span>
                <span className="font-bold text-ink">{selectedCount} tiket</span>
              </div>
              {selectedCount > 0 ? (
                <LinkButton to={checkoutUrl} className="w-full" size="md">
                  <Icon name="ticket" className="h-4 w-4" /> Lanjut ke pemesanan
                </LinkButton>
              ) : (
                <p className="rounded-xl bg-cream px-3 py-2.5 text-center text-xs font-semibold text-ink-soft">
                  Atur jumlah tiket di atas untuk melanjutkan.
                </p>
              )}
              <Button variant="ghost" className="w-full" onClick={handleShare}>
                <Icon name="external" className="h-4 w-4" /> Bagikan event
              </Button>
              {shareMessage ? (
                <p className="text-center text-xs font-semibold text-[#0f8a52]" role="status">
                  {shareMessage}
                </p>
              ) : null}
            </div>
          </div>

          <div className="mt-4 rounded-3xl border border-ink/5 bg-white p-5 shadow-soft">
            <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">
              Diselenggarakan oleh
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Avatar name={event.organizer.name} />
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold text-ink">
                  {event.organizer.name}
                </p>
                <p className="text-xs text-ink-soft">Organizer di HIMATIX</p>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </Container>
  );
}

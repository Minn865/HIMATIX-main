import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Container } from '@/components/ui/Container';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/Card';
import { EventCard, EventCardSkeleton } from '@/components/EventCard';
import { CategoryIcon, Icon } from '@/components/Icon';
import { fetchCategories, fetchEvents } from '@/services/events.api';
import { getErrorMessage } from '@/lib/errors';
import { cn } from '@/lib/cn';

export function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1);
  const q = searchParams.get('q') ?? '';
  const category = searchParams.get('category') ?? '';
  const sort = searchParams.get('sort') === 'latest' ? 'latest' : 'soonest';

  const [queryInput, setQueryInput] = useState(q);

  useEffect(() => {
    setQueryInput(q);
  }, [q]);

  const categoriesQuery = useQuery({
    queryKey: ['event-categories'],
    queryFn: fetchCategories,
    staleTime: 10 * 60 * 1000,
  });

  const eventsQuery = useQuery({
    queryKey: ['events', { page, q, category, sort }],
    queryFn: () => fetchEvents({ page, q: q || undefined, category: category || undefined, sort, perPage: 12 }),
    placeholderData: keepPreviousData,
  });

  function updateParams(patch: Record<string, string | undefined>) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (!value) {
        next.delete(key);
      } else {
        next.set(key, value);
      }
    });
    setSearchParams(next);
  }

  function handleSearch(event: React.FormEvent) {
    event.preventDefault();
    updateParams({ q: queryInput.trim() || undefined, page: undefined });
  }

  const total = eventsQuery.data?.meta?.total ?? 0;
  const totalPages = eventsQuery.data?.meta?.totalPages ?? 0;

  return (
    <Container className="py-10 lg:py-14">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1.5 text-xs font-bold uppercase tracking-[0.18em] text-brand">
            Discovery
          </p>
          <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl">
            Jelajahi Event
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
            Temukan seminar, konser, workshop, dan festival dari organizer di seluruh Indonesia.
          </p>
        </div>
        <Badge variant="brand" icon="calendar">
          {eventsQuery.isLoading ? 'Memuat event...' : `${total} event ditemukan`}
        </Badge>
      </div>

      <div className="mt-7 rounded-3xl border border-ink/5 bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <form onSubmit={handleSearch} className="flex flex-1 items-center gap-2" role="search">
            <div className="flex h-11 flex-1 items-center rounded-xl border-2 border-ink/10 bg-cream/50 pl-3 focus-within:border-brand">
              <Icon name="search" className="h-4 w-4 text-ink-soft" />
              <input
                type="search"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder="Cari nama event, kota, atau kata kunci"
                aria-label="Cari event"
                className="h-full w-full bg-transparent px-2.5 text-sm text-ink placeholder:text-ink-soft/70 focus:outline-none"
              />
            </div>
            <Button type="submit">Cari</Button>
          </form>

          <label className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
            Urutkan
            <select
              value={sort}
              onChange={(event) =>
                updateParams({
                  sort: event.target.value === 'latest' ? 'latest' : undefined,
                  page: undefined,
                })
              }
              className="h-11 rounded-xl border-2 border-ink/10 bg-white px-3 text-sm font-semibold text-ink focus:border-brand focus:outline-none"
            >
              <option value="soonest">Terdekat</option>
              <option value="latest">Terbaru</option>
            </select>
          </label>
        </div>

        <div id="kategori" className="mt-4 scroll-mt-24">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
            <button
              type="button"
              onClick={() => updateParams({ category: undefined, page: undefined })}
              className={cn(
                'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition',
                category === ''
                  ? 'border-brand bg-brand text-white'
                  : 'border-ink/10 bg-white text-ink-soft hover:border-brand/30 hover:text-brand',
              )}
            >
              Semua
            </button>
            {(categoriesQuery.data ?? []).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => updateParams({ category: item.slug, page: undefined })}
                className={cn(
                  'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-xs font-bold transition',
                  category === item.slug
                    ? 'border-brand bg-brand text-white'
                    : 'border-ink/10 bg-white text-ink-soft hover:border-brand/30 hover:text-brand',
                )}
              >
                <CategoryIcon icon={item.icon} className="h-3.5 w-3.5" />
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {q || category ? (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
          <span className="font-semibold">Filter aktif:</span>
          {q ? (
            <Badge variant="neutral" icon="search">
              &quot;{q}&quot;
            </Badge>
          ) : null}
          {category ? (
            <Badge variant="neutral" icon="grid">
              {categoriesQuery.data?.find((item) => item.slug === category)?.name ?? category}
            </Badge>
          ) : null}
          <button
            type="button"
            onClick={() => updateParams({ q: undefined, category: undefined, page: undefined })}
            className="text-xs font-bold text-coral hover:underline"
          >
            Hapus filter
          </button>
        </div>
      ) : null}

      <div className="mt-7">
        {eventsQuery.isLoading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <EventCardSkeleton key={index} />
            ))}
          </div>
        ) : eventsQuery.isError ? (
          <Alert variant="error" title="Event gagal dimuat">
            <p>{getErrorMessage(eventsQuery.error)}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => void eventsQuery.refetch()}
            >
              <Icon name="refresh" className="h-4 w-4" /> Coba lagi
            </Button>
          </Alert>
        ) : eventsQuery.data && eventsQuery.data.items.length > 0 ? (
          <>
            <div
              className={cn(
                'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
                eventsQuery.isFetching && 'opacity-60 transition-opacity',
              )}
            >
              {eventsQuery.data.items.map((event) => (
                <EventCard key={event.id} event={event} />
              ))}
            </div>

            {totalPages > 1 ? (
              <div className="mt-10 flex flex-col items-center justify-between gap-3 sm:flex-row">
                <p className="text-sm text-ink-soft">
                  Halaman <span className="font-bold text-ink">{page}</span> dari{' '}
                  <span className="font-bold text-ink">{totalPages}</span>
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => updateParams({ page: String(page - 1) })}
                  >
                    <Icon name="chevron-left" className="h-4 w-4" /> Sebelumnya
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => updateParams({ page: String(page + 1) })}
                  >
                    Berikutnya <Icon name="chevron-right" className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        ) : (
          <EmptyState
            icon="search"
            title="Event tidak ditemukan"
            description={
              q || category
                ? 'Coba kata kunci lain atau hapus filter yang aktif.'
                : 'Belum ada event yang dipublikasikan saat ini. Cek kembali nanti.'
            }
            action={
              q || category ? (
                <Button
                  variant="outline"
                  onClick={() => updateParams({ q: undefined, category: undefined, page: undefined })}
                >
                  Hapus filter
                </Button>
              ) : undefined
            }
          />
        )}
      </div>
    </Container>
  );
}

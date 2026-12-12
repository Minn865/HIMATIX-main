import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { LinkButton } from '@/components/ui/LinkButton';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { EmptyState, SectionHeading, Skeleton } from '@/components/ui/Card';
import { EventCard, EventCardSkeleton } from '@/components/EventCard';
import { HeroIllustration } from '@/components/HeroIllustration';
import { BannerCarousel } from '@/components/BannerCarousel';
import { CategoryIcon, Icon } from '@/components/Icon';
import { fetchCategories, fetchEvents } from '@/services/events.api';
import { getCategoryVisual } from '@/lib/eventVisuals';
import { getErrorMessage } from '@/lib/errors';

export function HomePage() {
  const featuredQuery = useQuery({
    queryKey: ['events', 'featured'],
    queryFn: () => fetchEvents({ featured: true, perPage: 4 }),
  });

  const categoriesQuery = useQuery({
    queryKey: ['event-categories'],
    queryFn: fetchCategories,
    staleTime: 10 * 60 * 1000,
  });

  return (
    <>
      <section className="pt-4 sm:pt-6">
        <Container>
          <BannerCarousel />
        </Container>
      </section>

      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute -left-32 top-10 h-80 w-80 rounded-full bg-brand/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-coral/10 blur-3xl"
          aria-hidden="true"
        />
        <Container className="relative grid items-center gap-12 py-12 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/15 bg-white px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-brand">
              <Icon name="sparkles" className="h-3.5 w-3.5" />
              Discover Events. Get Your Ticket.
            </span>

            <h1 className="mt-5 font-display text-[2.6rem] font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">
              Find Your Next{' '}
              <span className="relative inline-block">
                <span className="relative z-10 bg-gradient-to-r from-coral via-brand to-sky bg-clip-text text-transparent">
                  Happy
                </span>
                <svg
                  viewBox="0 0 200 20"
                  className="absolute -bottom-1 left-0 h-3 w-full text-sunny"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 14c40-9 90-11 194-6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                </svg>
              </span>{' '}
              Moment!
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft">
              Dari konser seru sampai workshop inspiratif, temukan event yang bikin hari-harimu
              lebih berkesan dengan HIMATIX.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <LinkButton to="/events" size="lg">
                Jelajahi Event <Icon name="arrow-right" className="h-4 w-4" />
              </LinkButton>
              <LinkButton to="/untuk-organizer" variant="outline" size="lg">
                Untuk Organizer
              </LinkButton>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-ink-soft">
              <span className="inline-flex items-center gap-2">
                <Icon name="music" className="h-4 w-4 text-brand" /> Konser &amp; musik
              </span>
              <span className="inline-flex items-center gap-2">
                <Icon name="mic" className="h-4 w-4 text-sky" /> Seminar
              </span>
              <span className="inline-flex items-center gap-2">
                <Icon name="sparkles" className="h-4 w-4 text-mint" /> Festival
              </span>
            </div>
          </div>

          <HeroIllustration />
        </Container>
      </section>

      <section id="kategori" className="scroll-mt-24">
        <Container>
          <SectionHeading
            eyebrow="Kategori"
            title="Jelajahi Sesuai Minatmu"
            description="Pilih kategori favorit dan temukan event yang paling cocok untukmu."
            action={
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark"
              >
                Lihat semua <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            }
          />

          {categoriesQuery.isLoading ? (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {Array.from({ length: 8 }).map((_, index) => (
                <Skeleton key={index} className="h-28 rounded-2xl" />
              ))}
            </div>
          ) : categoriesQuery.isError ? (
            <Alert variant="error" className="mt-8" title="Kategori gagal dimuat">
              {getErrorMessage(categoriesQuery.error)}
            </Alert>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
              {categoriesQuery.data?.map((category) => {
                const visual = getCategoryVisual(category.slug);
                return (
                  <Link
                    key={category.id}
                    to={`/events?category=${category.slug}`}
                    className="group flex flex-col items-center gap-2.5 rounded-2xl border border-ink/5 bg-white px-3 py-5 text-center shadow-soft transition hover:-translate-y-1 hover:border-brand/20 hover:shadow-lift"
                  >
                    <span
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl ${visual.softClass} ${visual.textClass} transition group-hover:scale-105`}
                    >
                      <CategoryIcon icon={category.icon} className="h-6 w-6" />
                    </span>
                    <span className="text-xs font-bold leading-tight text-ink">{category.name}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </Container>
      </section>

      <section className="mt-16">
        <Container>
          <SectionHeading
            eyebrow="Event Populer"
            title="Event Pilihan Minggu Ini"
            description="Rekomendasi event yang sedang ramai diperbincangkan."
            action={
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:text-brand-dark"
              >
                Lihat semua <Icon name="arrow-right" className="h-4 w-4" />
              </Link>
            }
          />

          <div className="mt-8">
            {featuredQuery.isLoading ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {Array.from({ length: 4 }).map((_, index) => (
                  <EventCardSkeleton key={index} />
                ))}
              </div>
            ) : featuredQuery.isError ? (
              <Alert variant="error" title="Event gagal dimuat">
                <p>{getErrorMessage(featuredQuery.error)}</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => void featuredQuery.refetch()}
                >
                  <Icon name="refresh" className="h-4 w-4" /> Coba lagi
                </Button>
              </Alert>
            ) : featuredQuery.data && featuredQuery.data.items.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {featuredQuery.data.items.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon="calendar"
                title="Belum ada event populer"
                description="Event yang dipublikasikan organizer akan muncul di sini."
                action={<LinkButton to="/events">Jelajahi semua event</LinkButton>}
              />
            )}
          </div>
        </Container>
      </section>

      <section className="mt-20">
        <Container>
          <div className="relative overflow-hidden rounded-[36px] bg-ink px-6 py-12 sm:px-12 lg:px-16">
            <div
              className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full opacity-50 blur-3xl"
              style={{ background: 'radial-gradient(circle,#7656F6,transparent 70%)' }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full opacity-40 blur-3xl"
              style={{ background: 'radial-gradient(circle,#FF6B6B,transparent 70%)' }}
              aria-hidden="true"
            />
            <div className="pointer-events-none absolute right-10 top-10 hidden h-24 w-24 rotate-12 rounded-3xl bg-sunny/90 lg:block" aria-hidden="true" />
            <div className="pointer-events-none absolute bottom-10 right-32 hidden h-10 w-10 rounded-full bg-mint lg:block" aria-hidden="true" />

            <div className="relative max-w-2xl">
              <Badge variant="sunny" icon="star" className="bg-white/10 text-sunny">
                Untuk Organizer
              </Badge>
              <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight text-white sm:text-4xl">
                Siap membuat event yang tak terlupakan?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/70">
                HIMATIX dirancang untuk membantu organizer mengelola event, tiket, peserta, dan
                laporan dalam satu tempat.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <LinkButton to="/untuk-organizer" variant="sunny" size="lg">
                  Pelajari HIMATIX untuk Organizer
                </LinkButton>
                <Link
                  to="/events"
                  className="inline-flex h-13 items-center gap-2 rounded-xl border-2 border-white/30 px-6 text-base font-semibold text-white transition hover:bg-white/10"
                >
                  Jelajahi Event
                </Link>
              </div>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}

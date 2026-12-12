import { Link } from 'react-router-dom';
import type { EventSummary } from '@/types/event';
import { getCategoryVisual } from '@/lib/eventVisuals';
import { formatEventDate } from '@/lib/format';
import { CategoryIcon, Icon } from './Icon';

export function EventCard({ event }: { event: EventSummary }) {
  const visual = getCategoryVisual(event.category.slug);

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift"
    >
      <div className="relative h-44 overflow-hidden" style={{ backgroundImage: visual.gradient }}>
        <div
          className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-white/15"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-10 -left-6 h-32 w-32 rounded-full bg-white/10"
          aria-hidden="true"
        />
        <CategoryIcon
          icon={event.category.icon}
          className="absolute bottom-3 right-4 h-16 w-16 text-white/25"
        />
        <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-ink shadow-sm">
          <CategoryIcon icon={event.category.icon} className="h-3.5 w-3.5" />
          {event.category.name}
        </span>
        <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-ink/45 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
          <Icon name="calendar" className="h-3.5 w-3.5" />
          {formatEventDate(event.startsAt, event.timezone)}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 font-display text-lg font-bold leading-snug text-ink transition group-hover:text-brand">
          {event.title}
        </h3>

        <div className="mt-3 space-y-1.5 text-sm text-ink-soft">
          <p className="flex items-start gap-2">
            <Icon name="map-pin" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span className="line-clamp-1">
              {event.venueName ?? 'Lokasi menyusul'}
              {event.city ? `, ${event.city}` : ''}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <Icon name="users" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
            <span className="line-clamp-1">{event.organizer.name}</span>
          </p>
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-line pt-4">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-ink-soft">
              Tiket
            </p>
            <p className="font-display text-sm font-bold text-ink">
              {event.minPrice === null ? 'Segera diumumkan' : `Mulai Rp ${event.minPrice}`}
            </p>
          </div>
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand-soft text-brand transition group-hover:bg-brand group-hover:text-white">
            <Icon name="arrow-right" className="h-4 w-4" />
          </span>
        </div>
      </div>
    </Link>
  );
}

export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-ink/5 bg-white shadow-soft">
      <div className="h-44 animate-pulse bg-ink/10" />
      <div className="space-y-3 p-5">
        <div className="h-4 w-4/5 animate-pulse rounded-full bg-ink/10" />
        <div className="h-3 w-3/5 animate-pulse rounded-full bg-ink/10" />
        <div className="h-3 w-2/5 animate-pulse rounded-full bg-ink/10" />
        <div className="h-9 w-full animate-pulse rounded-xl bg-ink/5" />
      </div>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/Icon';
import { BannerArt, type BannerArtName } from '@/components/BannerArt';
import { cn } from '@/lib/cn';

export interface BannerSlide {
  id: string;
  /** Gambar spanduk (opsional). Rasio yang disarankan 21:9 (mis. 1600x680). */
  image?: string;
  alt: string;
  /** Konten bawaan bila tidak memakai gambar. */
  eyebrow?: string;
  title?: ReactNode;
  description?: string;
  cta?: { label: string; to: string };
  /** Kelas gradient Tailwind untuk slide tanpa gambar. */
  gradient?: string;
  /** Ilustrasi vektor bawaan untuk slide tanpa gambar. */
  art?: BannerArtName;
  /** Tautan saat slide bergambar diklik. */
  to?: string;
}

export const DEFAULT_BANNERS: BannerSlide[] = [
  {
    id: 'discover',
    alt: 'Temukan event favoritmu di HIMATIX',
    eyebrow: 'Discover Events. Get Your Ticket.',
    title: (
      <>
        Beli Tiket Event <span className="text-brand">Lebih Mudah</span>
        <br />
        Tanpa Ribet!
      </>
    ),
    description: 'Konser, seminar, hingga festival. Semua ada di HIMATIX.',
    cta: { label: 'Jelajahi Event', to: '/events' },
    gradient: 'from-sky-soft via-white to-brand-soft',
    art: 'tickets',
  },
  {
    id: 'organizer',
    alt: 'HIMATIX untuk organizer',
    eyebrow: 'Untuk Organizer',
    title: (
      <>
        Kelola Event &amp; Tiket <span className="text-sky">dalam Satu Tempat</span>
      </>
    ),
    description: 'Dari penjualan tiket sampai check-in peserta, semua terpantau real-time.',
    cta: { label: 'Pelajari Selengkapnya', to: '/untuk-organizer' },
    gradient: 'from-mint-soft via-white to-sky-soft',
    art: 'dashboard',
  },
  {
    id: 'register',
    alt: 'Daftar akun HIMATIX sekarang',
    eyebrow: 'Gabung Sekarang',
    title: (
      <>
        Yuk Daftarkan Akunmu <span className="text-coral">Sekarang Juga!</span>
      </>
    ),
    description: 'Simpan tiket, pantau pesanan, dan dapatkan info event terbaru.',
    cta: { label: 'Daftar Gratis', to: '/daftar' },
    gradient: 'from-bubblegum-soft via-white to-sunny-soft',
    art: 'profile',
  },
];

const AUTOPLAY_MS = 5000;

export function BannerCarousel({
  slides = DEFAULT_BANNERS,
  className,
}: {
  slides?: BannerSlide[];
  className?: string;
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback((next: number) => setIndex(((next % count) + count) % count), [count]);

  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [paused, count]);

  if (count === 0) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Spanduk promo"
      className={cn('relative', className)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchStartX.current;
        const end = e.changedTouches[0]?.clientX;
        touchStartX.current = null;
        if (start == null || end == null) return;
        const delta = end - start;
        if (Math.abs(delta) > 50) go(index + (delta < 0 ? 1 : -1));
      }}
    >
      <div className="overflow-hidden rounded-3xl border border-white/80 shadow-lift">
        <div
          className="flex transition-transform duration-500 ease-out motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} dari ${count}`}
              aria-hidden={i !== index}
              className="relative aspect-[16/10] w-full shrink-0 sm:aspect-[21/9]"
            >
              {slide.image ? (
                <SlideImage slide={slide} active={i === index} />
              ) : (
                <SlideDefault slide={slide} active={i === index} />
              )}
            </div>
          ))}
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            onClick={() => go(index - 1)}
            aria-label="Spanduk sebelumnya"
            className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-soft backdrop-blur transition hover:bg-white sm:left-5 sm:h-12 sm:w-12"
          >
            <Icon name="chevron-left" className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>
          <button
            type="button"
            onClick={() => go(index + 1)}
            aria-label="Spanduk berikutnya"
            className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-ink shadow-soft backdrop-blur transition hover:bg-white sm:right-5 sm:h-12 sm:w-12"
          >
            <Icon name="chevron-right" className="h-5 w-5 sm:h-6 sm:w-6" />
          </button>

          <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Ke spanduk ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  'h-2 rounded-full transition-all',
                  i === index ? 'w-6 bg-brand' : 'w-2 bg-ink/20 hover:bg-ink/40',
                )}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function SlideImage({ slide, active }: { slide: BannerSlide; active: boolean }) {
  const img = (
    <img
      src={slide.image}
      alt={slide.alt}
      className="h-full w-full object-cover"
      draggable={false}
    />
  );
  return slide.to ? (
    <Link to={slide.to} tabIndex={active ? 0 : -1} className="block h-full w-full">
      {img}
    </Link>
  ) : (
    img
  );
}

function SlideDefault({ slide, active }: { slide: BannerSlide; active: boolean }) {
  return (
    <div
      className={cn(
        'relative flex h-full w-full items-center overflow-hidden bg-gradient-to-br px-8 sm:px-14 lg:px-20',
        slide.gradient ?? 'from-sky-soft via-white to-brand-soft',
      )}
    >
      <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-brand/10 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-20 right-10 h-64 w-64 rounded-full bg-coral/10 blur-3xl" aria-hidden="true" />

      {slide.art && (
        <BannerArt
          name={slide.art}
          className="pointer-events-none absolute right-6 top-1/2 hidden h-[82%] w-auto -translate-y-1/2 drop-shadow-xl md:block lg:right-16"
        />
      )}

      <div className="relative max-w-xl text-ink">
        {slide.eyebrow && (
          <span className="inline-flex rounded-full border border-brand/15 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-brand sm:text-xs">
            {slide.eyebrow}
          </span>
        )}
        {slide.title && (
          <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight sm:text-4xl lg:text-5xl">
            {slide.title}
          </h2>
        )}
        {slide.description && (
          <p className="mt-3 hidden max-w-md text-sm leading-relaxed text-ink-soft sm:block">
            {slide.description}
          </p>
        )}
        {slide.cta && (
          <Link
            to={slide.cta.to}
            tabIndex={active ? 0 : -1}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-soft transition hover:bg-brand-dark"
          >
            {slide.cta.label} <Icon name="arrow-right" className="h-4 w-4" />
          </Link>
        )}
      </div>
    </div>
  );
}

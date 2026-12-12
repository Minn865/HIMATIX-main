export function HeroIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-[540px]" aria-hidden="true">
      <div className="absolute inset-x-4 inset-y-8 rotate-3 rounded-[42px] bg-gradient-to-br from-brand via-sky to-bubblegum opacity-90" />
      <div className="absolute inset-x-10 inset-y-14 -rotate-3 rounded-[34px] bg-sunny/80 blur-[2px]" />

      <div className="relative aspect-[4/3.5]">
        <div className="absolute inset-0 bg-dot-grid opacity-40" />

        <div className="absolute left-[4%] top-[9%] w-[66%] -rotate-6 rounded-3xl bg-white p-4 shadow-lift">
          <div className="flex items-center justify-between rounded-2xl bg-gradient-to-r from-brand to-sky px-3.5 py-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">
                Music Festival
              </p>
              <p className="font-display text-sm font-extrabold text-white">Summer Fest</p>
            </div>
            <svg viewBox="0 0 24 24" className="h-7 w-7 text-white/80" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
          </div>

          <div className="my-3 border-t-2 border-dashed border-ink/10" />

          <div className="space-y-2">
            <div className="h-2.5 w-4/5 rounded-full bg-ink/10" />
            <div className="h-2.5 w-3/5 rounded-full bg-ink/10" />
            <div className="flex items-center gap-2 pt-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-coral-soft text-[10px] font-bold text-coral">
                24
              </div>
              <div className="space-y-1">
                <div className="h-2 w-20 rounded-full bg-ink/10" />
                <div className="h-2 w-14 rounded-full bg-ink/10" />
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between">
            <div className="grid grid-cols-5 gap-1">
              {Array.from({ length: 15 }).map((_, index) => (
                <span
                  key={index}
                  className={`h-2.5 w-2.5 rounded-[3px] ${
                    index % 3 === 0 || index % 5 === 0 ? 'bg-ink' : 'bg-ink/15'
                  }`}
                />
              ))}
            </div>
            <span className="rounded-full bg-brand-soft px-2.5 py-1 text-[10px] font-bold text-brand">
              E-Ticket
            </span>
          </div>
        </div>

        <div className="absolute bottom-[5%] right-[1%] w-[50%] rotate-6 rounded-3xl bg-sunny p-4 shadow-lift">
          <div className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/70">
              <svg viewBox="0 0 24 24" className="h-5 w-5 text-ink" fill="currentColor">
                <path d="m12 3 2.6 5.6 6 .8-4.4 4.2 1.1 6L12 16.7 6.7 19.6l1.1-6L3.4 9.4l6-.8L12 3Z" />
              </svg>
            </span>
            <div>
              <p className="font-display text-sm font-extrabold leading-tight text-ink">
                Let&apos;s Enjoy!
              </p>
              <p className="text-[10px] font-semibold text-ink/60">Make it memorable</p>
            </div>
          </div>
          <div className="mt-3 flex items-center gap-1.5">
            <span className="h-1.5 flex-1 rounded-full bg-ink/20" />
            <span className="h-1.5 w-6 rounded-full bg-white/70" />
          </div>
        </div>

        <div className="absolute right-[2%] top-[3%] flex animate-float items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-soft">
          <span className="h-2.5 w-2.5 rounded-full bg-mint" />
          <span className="text-[11px] font-bold text-ink">Event pilihan</span>
        </div>

        <div className="absolute bottom-[18%] left-0 animate-float-slow rounded-2xl bg-white px-3 py-2 shadow-soft">
          <span className="text-[11px] font-bold text-brand">Konser &amp; Musik</span>
        </div>

        <svg
          viewBox="0 0 40 40"
          className="absolute left-[2%] top-[2%] h-8 w-8 animate-spin-slow text-coral"
          fill="currentColor"
        >
          <path d="m20 0 3.3 13.7L37 9.6l-9.1 10.7L38 26.7l-14 1.5L20 40l-4-11.8-14-1.5 10.1-6.4L3 9.6l13.7 4.1L20 0Z" />
        </svg>
        <span className="absolute right-[18%] top-[42%] h-4 w-4 rounded-full bg-mint" />
        <span className="absolute left-[10%] bottom-[4%] h-5 w-5 rounded-full bg-brand" />
        <span className="absolute right-[6%] bottom-[42%] h-3 w-3 rounded-full bg-coral" />
      </div>
    </div>
  );
}

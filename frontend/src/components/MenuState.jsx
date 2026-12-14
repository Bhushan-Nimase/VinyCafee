import { Loader2 } from 'lucide-react';

export function MenuLoading() {
  return (
    <section id="menu" className="mx-auto max-w-[100rem] scroll-mt-24 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex items-center gap-2 border-b border-line/80 pb-6 text-sm text-muted">
        <Loader2 className="h-4 w-4 animate-spin text-accent" />
        <span>Loading today&apos;s menu…</span>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 min-[540px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div
            key={i}
            className="h-72 animate-pulse rounded-2xl border border-line/70 bg-surface/60"
            aria-hidden="true"
          />
        ))}
      </div>
    </section>
  );
}

export function MenuError({ message, onRetry }) {
  return (
    <section id="menu" className="mx-auto max-w-[100rem] scroll-mt-24 px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-col items-center rounded-2xl border border-line bg-surface px-6 py-16 text-center">
        <p className="font-display text-2xl text-ink">We couldn&apos;t load the menu.</p>
        <p className="mt-1 max-w-md text-sm text-muted">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
        >
          Try again
        </button>
      </div>
    </section>
  );
}

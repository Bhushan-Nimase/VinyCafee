import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { STORE } from '../data/store';
import { AmbientBackdrop, Magnetic } from './motion';

export function Footer({ orderCount, user, onOpenOrders, onOpenAuth, onOpenAdmin, onSignOut }) {
  return (
    <footer className="relative overflow-hidden border-t border-line/80 bg-canvas-deep">
      <AmbientBackdrop className="opacity-70" withGrid={false} />

      <div className="relative mx-auto max-w-[100rem] px-5 pt-14 pb-10 sm:px-8 lg:px-12 lg:pt-20">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
              <span className="h-1 w-6 rounded-full bg-accent" />
              Order ahead
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.4rem,5vw,4.4rem)] leading-[0.98] font-medium tracking-[-0.015em] text-ink">
              Skip the line.
              <span className="text-gradient-pink block italic">Stay for the ritual.</span>
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
              Build your bag, choose counter pickup or home delivery, and we&apos;ll have it waiting at the
              bar. No app, no queue, no compromise.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Magnetic strength={0.18}>
              <a
                href="#menu"
                className="shadow-glow group inline-flex items-center gap-2.5 rounded-full bg-accent py-3.5 pr-4 pl-6 text-sm font-semibold text-canvas-deep transition-colors duration-200 hover:bg-accent-hover"
              >
                Start an order
                <span className="grid h-7 w-7 place-items-center rounded-full bg-canvas-deep/15 transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                </span>
              </a>
            </Magnetic>
            <Magnetic strength={0.12}>
              <button
                type="button"
                onClick={onOpenOrders}
                className="inline-flex items-center gap-2 rounded-full border border-ink/18 bg-surface/60 px-5 py-3.5 text-sm font-medium text-ink backdrop-blur-sm transition-colors hover:border-accent/50 hover:bg-surface cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4 text-accent" strokeWidth={1.9} />
                {orderCount > 0 ? `Your orders (${orderCount})` : 'Your orders'}
              </button>
            </Magnetic>
          </div>
        </div>

        <div className="hairline my-10" />

        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs space-y-3">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-accent/35 bg-accent/10">
                <span className="h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_18px_5px_rgba(255, 93, 126,0.4)]" />
              </span>
              <div className="leading-none">
                <p className="font-display text-xl font-semibold text-ink">{STORE.name}</p>
                <p className="mt-1 font-mono text-[8px] tracking-[0.3em] text-muted uppercase">Coffee House · Thane</p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-muted">
              {STORE.addressLine1}
              <br />
              {STORE.addressLine2}
              <br />
              {STORE.hours}
            </p>
            <p className="text-xs leading-relaxed text-muted">
              <a href={STORE.phoneHref} className="transition-colors hover:text-ink">
                {STORE.phone}
              </a>
              <br />
              <a href={`mailto:${STORE.email}`} className="transition-colors hover:text-ink">
                {STORE.email}
              </a>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-xs sm:grid-cols-3">
            <div className="space-y-2">
              <p className="font-mono text-[9px] tracking-[0.22em] text-muted/60 uppercase">Shop</p>
              <a href="#menu" className="block text-muted transition-colors hover:text-ink">Menu</a>
              <a href="#craft" className="block text-muted transition-colors hover:text-ink">Roastery</a>
              <a href="#visit" className="block text-muted transition-colors hover:text-ink">Hours &amp; delivery</a>
            </div>
            <div className="space-y-2">
              <p className="font-mono text-[9px] tracking-[0.22em] text-muted/60 uppercase">Account</p>
              <button
                type="button"
                onClick={onOpenOrders}
                className="block text-left text-accent transition-colors hover:text-accent-hover cursor-pointer"
              >
                {orderCount > 0 ? `Orders (${orderCount})` : 'Orders'}
              </button>
              {user?.role === 'Admin' && (
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="block text-left text-muted transition-colors hover:text-ink cursor-pointer"
                >
                  Admin console
                </button>
              )}
              <button
                type="button"
                onClick={user ? onSignOut : onOpenAuth}
                className="block text-left text-muted transition-colors hover:text-ink cursor-pointer"
              >
                {user ? 'Sign out' : 'Sign in'}
              </button>
            </div>
            <div className="space-y-2">
              <p className="font-mono text-[9px] tracking-[0.22em] text-muted/60 uppercase">Notes</p>
              <p className="text-muted">Small-batch roasts</p>
              <p className="text-muted">Direct trade</p>
              <p className="text-muted">Baked in house</p>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line/60 pt-5 font-mono text-[10px] tracking-[0.12em] text-muted/60 uppercase sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {STORE.name} · Thane</p>
          <p className="inline-flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-rind/80" />
            Roasted in {STORE.roastedIn}
          </p>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none relative -mb-[2vw] overflow-hidden text-center font-display text-[15vw] leading-[0.7] font-semibold tracking-[-0.05em] whitespace-nowrap text-ink/[0.035] select-none"
      >
        VELVET VINYL
      </div>
    </footer>
  );
}

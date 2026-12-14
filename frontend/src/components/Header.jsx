import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, ShoppingBag, X } from 'lucide-react';
import { Magnetic } from './motion';

const NAV_LINK =
  'relative whitespace-nowrap text-[13px] font-medium text-muted transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:text-ink hover:after:w-full';

export function Header({
  bagCount,
  orderCount,
  user,
  onOpenBag,
  onOpenOrders,
  onOpenAuth,
  onOpenAdmin,
  onSignOut,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const closeMobile = () => setMobileOpen(false);
  const run = (action) => () => {
    closeMobile();
    action?.();
  };

  return (
    <header className="sticky top-0 z-40">
      <div className="border-b border-line/70 bg-canvas/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[4.5rem] max-w-[100rem] items-center justify-between gap-3 px-4 sm:gap-6 sm:px-8 lg:px-12">
          <a href="#top" className="group flex shrink-0 items-center gap-3" aria-label="Velvet Vinyl home">
            <span className="relative grid h-10 w-10 place-items-center rounded-full border border-accent/35 bg-accent/10 transition-colors duration-300 group-hover:border-accent/70">
              <span className="h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_22px_6px_rgba(255, 93, 126,0.45)] transition-transform duration-300 group-hover:scale-110" />
              <span className="absolute inset-[5px] rounded-full border border-ink/10" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[1.4rem] font-semibold tracking-tight whitespace-nowrap text-ink sm:text-[1.55rem]">
                Velvet Vinyl
              </span>
              <span className="mt-0.5 font-mono text-[8px] tracking-[0.34em] text-muted uppercase">
                Coffee House · Thane
              </span>
            </span>
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-5 lg:flex xl:gap-7">
            <a href="#menu" className={NAV_LINK}>
              Menu
            </a>
            <a href="#craft" className={NAV_LINK}>
              Roastery
            </a>
            <a href="#visit" className={NAV_LINK}>
              Visit
            </a>
            <button type="button" onClick={onOpenOrders} className={`${NAV_LINK} cursor-pointer`}>
              {orderCount > 0 ? `Orders (${orderCount})` : 'Orders'}
            </button>
            {user?.role === 'Admin' && (
              <button type="button" onClick={onOpenAdmin} className={`${NAV_LINK} text-accent cursor-pointer`}>
                Console
              </button>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center gap-3 lg:flex">
              {user ? (
                <>
                  <span className="hidden max-w-[9rem] truncate text-[13px] font-medium text-ink/85 xl:inline" title={user.email}>
                    {user.fullName?.split(' ')[0] || 'Account'}
                  </span>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="text-[13px] font-medium text-muted transition-colors hover:text-ink cursor-pointer"
                  >
                    Sign out
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onOpenAuth}
                  className="text-[13px] font-medium text-muted transition-colors hover:text-ink cursor-pointer"
                >
                  Sign in
                </button>
              )}
            </div>

            <Magnetic strength={0.18}>
              <motion.button
                type="button"
                key={bagCount}
                initial={{ scale: bagCount > 0 ? 0.94 : 1 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 480, damping: 22 }}
                onClick={onOpenBag}
                aria-label={`Open order bag with ${bagCount} items`}
                className="shadow-glow inline-flex items-center gap-2 rounded-full bg-accent p-2 text-sm font-semibold text-canvas-deep transition-colors duration-200 hover:bg-accent-hover sm:py-2 sm:pr-4 sm:pl-2 cursor-pointer"
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-canvas-deep/15">
                  <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                <span className="hidden tabular-nums sm:inline">Bag</span>
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-canvas-deep px-1 font-mono text-[10px] tabular-nums text-ink">
                  {bagCount}
                </span>
              </motion.button>
            </Magnetic>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink transition-colors hover:border-accent/50 hover:bg-elevated lg:hidden cursor-pointer"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden border-t border-line/70 lg:hidden"
            >
              <nav aria-label="Mobile navigation" className="space-y-1 px-4 py-4 sm:px-8">
                {[
                  ['Menu', '#menu'],
                  ['Roastery', '#craft'],
                  ['Visit', '#visit'],
                ].map(([label, href]) => (
                  <a
                    key={href}
                    href={href}
                    onClick={closeMobile}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 font-display text-2xl text-ink transition-colors hover:bg-surface"
                  >
                    {label}
                    <span aria-hidden="true" className="text-accent">
                      ↗
                    </span>
                  </a>
                ))}
                <div className="hairline my-2" />
                <button
                  type="button"
                  onClick={run(onOpenOrders)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-ink transition-colors hover:bg-surface cursor-pointer"
                >
                  Orders {orderCount > 0 ? `(${orderCount})` : ''}
                </button>
                {user?.role === 'Admin' && (
                  <button
                    type="button"
                    onClick={run(onOpenAdmin)}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-accent transition-colors hover:bg-surface cursor-pointer"
                  >
                    Admin console
                  </button>
                )}
                <button
                  type="button"
                  onClick={run(user ? onSignOut : onOpenAuth)}
                  className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-ink cursor-pointer"
                >
                  {user ? `Sign out (${user.fullName?.split(' ')[0] || user.email})` : 'Sign in'}
                </button>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

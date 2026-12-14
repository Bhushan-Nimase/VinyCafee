import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Coffee,
  Loader2,
  LogOut,
  ReceiptText,
  RefreshCw,
  Store,
  Tags,
  TrendingUp,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { fetchAllOrders, fetchCategories, fetchProducts } from '../../api/admin';
import { formatCurrency } from '../../utils/cart';
import { AdminCategoriesPanel } from './AdminCategoriesPanel';
import { AdminMenuPanel } from './AdminMenuPanel';
import { AdminOrdersPanel } from './AdminOrdersPanel';
import { isToday } from './adminUtils';

const TABS = [
  { id: 'orders', label: 'Live orders', icon: ReceiptText, hint: 'Queue & fulfillment' },
  { id: 'menu', label: 'Menu items', icon: Coffee, hint: 'Products & photos' },
  { id: 'categories', label: 'Categories', icon: Tags, hint: 'Menu structure' },
];

const EASE = [0.16, 1, 0.3, 1];

export default function AdminPanel({ user, onClose, onSignOut, notify }) {
  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadAll = useCallback(async ({ silent = false } = {}) => {
    if (silent) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [nextOrders, nextProducts, nextCategories] = await Promise.all([
        fetchAllOrders(),
        fetchProducts(),
        fetchCategories(),
      ]);
      setOrders(nextOrders);
      setProducts(nextProducts);
      setCategories(nextCategories);
    } catch (err) {
      setError(err.message || 'Could not load the console data.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Keep the live order queue fresh while the console is open.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      fetchAllOrders()
        .then(setOrders)
        .catch(() => {
          // A silent poll failure is not worth interrupting the operator.
        });
    }, 20000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKey = (event) => {
      // Let a nested editor handle Escape first.
      if (event.key === 'Escape' && !document.querySelector('[data-admin-nested-modal="true"]')) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const stats = useMemo(() => {
    const todays = orders.filter((order) => isToday(order.orderDate));
    const revenue = todays
      .filter((order) => order.status !== 'Cancelled')
      .reduce((sum, order) => sum + Number(order.total || 0), 0);
    const openQueue = orders.filter(
      (order) => order.status === 'Pending' || order.status === 'Preparing',
    ).length;

    const counts = new Map();
    orders
      .filter((order) => order.status !== 'Cancelled')
      .forEach((order) => {
        (order.items ?? []).forEach((item) => {
          counts.set(item.productName, (counts.get(item.productName) ?? 0) + item.quantity);
        });
      });
    const topSellers = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4);

    return { ordersToday: todays.length, revenue, openQueue, topSellers };
  }, [orders]);

  if (user?.role !== 'Admin') {
    return (
      <div className="fixed inset-0 z-[80] grid place-items-center bg-canvas p-6">
        <div className="relative max-w-sm overflow-hidden rounded-[1.75rem] border border-line bg-surface p-8 text-center">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(80%_60%_at_50%_0%,rgba(255, 93, 126,0.18),transparent_70%)]"
          />
          <p className="relative font-display text-3xl text-ink">Admin access only</p>
          <p className="relative mt-2 text-sm text-muted">
            Sign in with an administrator account to open the console.
          </p>
          <button
            type="button"
            onClick={onClose}
            className="shadow-glow relative mt-6 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
          >
            Back to the shop
          </button>
        </div>
      </div>
    );
  }

  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[80] overflow-hidden bg-canvas"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-title"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_50%_at_20%_0%,rgba(255, 93, 126,0.1),transparent_70%),radial-gradient(40%_50%_at_100%_100%,rgba(201,242,109,0.1),transparent_70%)]"
      />

      <div className="relative flex h-full flex-col lg:grid lg:grid-cols-[17rem_1fr]">
        <aside className="hidden min-h-0 flex-col border-r border-line/70 bg-canvas-deep/60 lg:flex">
          <div className="flex h-[4.75rem] items-center gap-3 border-b border-line/60 px-5">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-accent/35 bg-accent/10">
              <span className="h-2.5 w-2.5 rounded-full bg-accent shadow-[0_0_20px_6px_rgba(255, 93, 126,0.4)]" />
            </span>
            <div className="leading-none">
              <p className="font-display text-xl font-semibold text-ink">Velvet Vinyl</p>
              <p className="mt-1 font-mono text-[8px] tracking-[0.3em] text-muted uppercase">Roastery console</p>
            </div>
          </div>

          <nav aria-label="Admin sections" className="flex-1 space-y-1 overflow-y-auto p-3">
            <p className="px-3 pt-2 pb-2 font-mono text-[9px] tracking-[0.22em] text-muted/50 uppercase">
              Workspace
            </p>
            {TABS.map(({ id, label, icon: Icon, hint }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setTab(id)}
                  className={`relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors cursor-pointer ${
                    active ? 'text-canvas-deep' : 'text-muted hover:bg-surface/70 hover:text-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-nav-active"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                      className="absolute inset-0 rounded-xl bg-accent"
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" strokeWidth={1.9} />
                  <span className="relative z-10 min-w-0">
                    <span className="block truncate text-sm font-medium">{label}</span>
                    <span className={`block truncate text-[10px] ${active ? 'text-canvas-deep/70' : 'text-muted/60'}`}>
                      {hint}
                    </span>
                  </span>
                </button>
              );
            })}

            <div className="hairline my-3" />

            <div className="rounded-2xl border border-line/70 bg-surface/50 p-3">
              <p className="flex items-center gap-2 font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rind" />
                Live queue
              </p>
              <p className="mt-2 font-display text-3xl font-semibold text-ink">{stats.openQueue}</p>
              <p className="text-[11px] text-muted">tickets in progress</p>
            </div>
          </nav>

          <div className="border-t border-line/60 p-3">
            <div className="rounded-2xl border border-line/70 bg-surface/50 p-3">
              <p className="truncate text-sm font-medium text-ink">{user.fullName || 'Administrator'}</p>
              <p className="truncate font-mono text-[10px] text-muted">{user.email}</p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-line bg-canvas/60 px-2 py-1.5 text-[11px] font-medium text-ink transition-colors hover:bg-elevated cursor-pointer"
                >
                  <Store className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Shop
                </button>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-line px-2 py-1.5 text-[11px] font-medium text-muted transition-colors hover:text-ink cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" strokeWidth={1.8} />
                  Sign out
                </button>
              </div>
            </div>
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col">
          <header className="flex h-[4.75rem] shrink-0 items-center justify-between gap-3 border-b border-line/70 bg-canvas/70 px-4 backdrop-blur-md sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/30 bg-accent/10 text-accent lg:hidden">
                <Coffee className="h-4 w-4" strokeWidth={2} />
              </span>
              <div className="min-w-0">
                <p className="flex items-center gap-2 font-mono text-[9px] tracking-[0.22em] text-muted uppercase">
                  Console <span className="text-accent/70">/</span> {activeTab.label}
                </p>
                <h1 id="admin-title" className="truncate font-display text-xl leading-tight text-ink sm:text-2xl">
                  {activeTab.label}
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => loadAll({ silent: true })}
                disabled={refreshing}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 text-[11px] font-medium text-ink transition-colors hover:bg-elevated disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} strokeWidth={1.9} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="hidden h-9 items-center gap-1.5 rounded-full border border-line bg-surface/70 px-3 text-[11px] font-medium text-ink transition-colors hover:bg-elevated lg:inline-flex cursor-pointer"
              >
                <Store className="h-3.5 w-3.5" strokeWidth={1.8} />
                View shop
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="hidden h-9 items-center rounded-full border border-line px-3 text-[11px] font-medium text-muted transition-colors hover:text-ink lg:inline-flex cursor-pointer"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close the admin console"
                className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface/70 text-ink transition-colors hover:bg-elevated cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </header>

          <div className="shrink-0 border-b border-line/60 px-4 py-2.5 lg:hidden">
            <div role="tablist" aria-label="Admin sections" className="scrollbar-none flex gap-1.5 overflow-x-auto">
              {TABS.map(({ id, label, icon: Icon }) => {
                const active = tab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setTab(id)}
                    className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-2 text-[11px] transition-colors cursor-pointer ${
                      active ? 'font-semibold text-canvas-deep' : 'bg-surface/60 font-medium text-muted'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="admin-tabs-mobile"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute inset-0 rounded-full bg-accent"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" strokeWidth={1.9} />
                    <span className="relative z-10">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <main className="min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
            <section aria-label="Today's numbers" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <Kpi label="Orders today" value={stats.ordersToday} icon={ReceiptText} delay={0} />
              <Kpi label="Revenue today" value={formatCurrency(stats.revenue)} accent icon={TrendingUp} delay={0.05} />
              <Kpi label="Open queue" value={stats.openQueue} icon={RefreshCw} delay={0.1} />
              <Kpi label="Menu items" value={products.length} icon={Coffee} delay={0.15} />
            </section>

            {stats.topSellers.length > 0 && (
              <motion.section
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.18, ease: EASE }}
                className="mt-3 rounded-2xl border border-line/80 bg-surface/50 px-5 py-4"
              >
                <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                  <span className="flex items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-accent uppercase">
                    <TrendingUp className="h-3.5 w-3.5" strokeWidth={1.9} />
                    Most ordered pours
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {stats.topSellers.map(([name, quantity]) => (
                      <span
                        key={name}
                        className="inline-flex items-center gap-2 rounded-full border border-line/70 bg-canvas/50 px-2.5 py-1 text-xs"
                      >
                        <strong className="font-medium text-ink">{name}</strong>
                        <span className="font-mono text-[10px] text-accent">×{quantity}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </motion.section>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-elevated px-4 py-3 text-sm text-accent"
              >
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => loadAll()}
                  className="text-xs font-semibold underline underline-offset-4 cursor-pointer"
                >
                  Try again
                </button>
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-24 text-sm text-muted">
                <Loader2 className="h-4 w-4 animate-spin text-accent" />
                <span>Loading the console…</span>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={tab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: EASE }}
                  className="mt-4"
                >
                  {tab === 'orders' && (
                    <AdminOrdersPanel
                      orders={orders}
                      onOrdersChange={setOrders}
                      onReload={() => loadAll({ silent: true })}
                      notify={notify}
                    />
                  )}
                  {tab === 'menu' && (
                    <AdminMenuPanel
                      products={products}
                      categories={categories}
                      onReload={loadAll}
                      notify={notify}
                    />
                  )}
                  {tab === 'categories' && (
                    <AdminCategoriesPanel categories={categories} onReload={loadAll} notify={notify} />
                  )}
                </motion.div>
              </AnimatePresence>
            )}
          </main>
        </div>
      </div>
    </motion.div>
  );
}

function Kpi({ label, value, accent = false, icon: Icon, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: EASE }}
      className="relative overflow-hidden rounded-2xl border border-line/80 bg-surface/60 p-4 sm:p-5"
    >
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-12 -right-10 h-32 w-32 rounded-full blur-2xl ${
          accent ? 'bg-accent/20' : 'bg-[#C9F26D]/10'
        }`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">{label}</p>
        {Icon && (
          <span className={`grid h-7 w-7 place-items-center rounded-full border ${accent ? 'border-accent/35 bg-accent/10 text-accent' : 'border-line bg-canvas/50 text-muted'}`}>
            <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
          </span>
        )}
      </div>
      <p
        className={`relative mt-3 font-display text-2xl leading-none font-semibold tabular-nums sm:text-3xl ${
          accent ? 'text-accent' : 'text-ink'
        }`}
      >
        {value}
      </p>
    </motion.div>
  );
}

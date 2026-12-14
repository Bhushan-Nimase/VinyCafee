import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { AuthModal } from './components/AuthModal';
import { CartDrawer } from './components/CartDrawer';
import { CraftSection } from './components/CraftSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ItemModal } from './components/ItemModal';
import { MenuCatalog } from './components/menu';
import { MenuError, MenuLoading } from './components/MenuState';
import { OrdersModal } from './components/OrdersModal';
import { fetchMenu } from './api/menu';
import { cancelOrder, fetchMyOrders, placeOrder } from './api/orders';
import { useAuth } from './hooks/useAuth';
import {
  addOrMergeCartItem,
  defaultSelection,
  normalizeSelection,
  updateCartQuantity,
} from './utils/cart';

const STORAGE_CART = 'velvet_vinyl_cart_v2';
const ORDER_POLL_MS = 15000;

// The admin console is only downloaded when an administrator opens it.
const AdminPanel = lazy(() => import('./components/admin/AdminPanel.jsx'));

function readCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_CART) ?? '[]');
    // Only keep lines that refer to real menu items (numeric ids from the API).
    return Array.isArray(parsed) ? parsed.filter((l) => Number.isInteger(l?.itemId) && l.selection) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const { user, signIn, signUp, signOut } = useAuth();

  const [menu, setMenu] = useState({ status: 'loading', items: [], error: '' });
  const [cart, setCart] = useState(readCart);
  const [orders, setOrders] = useState([]);
  const [ordersState, setOrdersState] = useState({ loading: false, error: '' });
  const [activeItem, setActiveItem] = useState(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text, { bag = false } = {}) => setToast({ text, bag }), []);

  /* ---------- menu (from the API) ---------- */
  const loadMenu = useCallback(() => {
    const controller = new AbortController();
    setMenu((m) => ({ ...m, status: 'loading', error: '' }));
    fetchMenu(controller.signal)
      .then((items) => setMenu({ status: 'ready', items, error: '' }))
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setMenu({ status: 'error', items: [], error: err.message });
      });
    return () => controller.abort();
  }, []);

  useEffect(() => loadMenu(), [loadMenu]);

  // Drop bag lines for items that are no longer on the menu.
  useEffect(() => {
    if (menu.status !== 'ready') return;
    const ids = new Set(menu.items.map((item) => item.id));
    setCart((prev) => {
      const kept = prev.filter((line) => ids.has(line.itemId));
      return kept.length === prev.length ? prev : kept;
    });
  }, [menu]);

  /* ---------- bag ---------- */
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const bagCount = useMemo(() => cart.reduce((sum, line) => sum + line.quantity, 0), [cart]);
  const bagSubtotal = useMemo(
    () => cart.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0),
    [cart],
  );
  const featuredItems = useMemo(() => menu.items.filter((item) => Boolean(item.image)).slice(0, 4), [menu.items]);

  const handleAdd = useCallback(
    (item, selection, quantity) => {
      setCart((prev) => addOrMergeCartItem(prev, item, selection, quantity));
      showToast(`Added ${quantity}x ${item.name} to bag`, { bag: true });
    },
    [showToast],
  );

  const handleQuickAdd = useCallback((item) => handleAdd(item, defaultSelection(item), 1), [handleAdd]);

  /* ---------- orders (from the API) ---------- */
  const refreshOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      setOrdersState({ loading: false, error: '' });
      return;
    }
    setOrdersState((s) => ({ ...s, loading: true }));
    try {
      setOrders(await fetchMyOrders());
      setOrdersState({ loading: false, error: '' });
    } catch (err) {
      setOrdersState({ loading: false, error: err.message });
    }
  }, [user]);

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  // Keep order statuses fresh while the orders window is open.
  useEffect(() => {
    if (!ordersOpen || !user) return;
    const timer = window.setInterval(refreshOrders, ORDER_POLL_MS);
    return () => window.clearInterval(timer);
  }, [ordersOpen, user, refreshOrders]);

  const handlePlaceOrder = useCallback(async (payload) => {
    const order = await placeOrder(payload); // throws a readable error if the API refuses it
    setCart([]);
    setOrders((prev) => [order, ...prev.filter((o) => o.orderId !== order.orderId)]);
    return order;
  }, []);

  const handleCancelOrder = useCallback(
    async (order) => {
      try {
        await cancelOrder(order.orderId);
        await refreshOrders();
        showToast(`Order #${order.id} cancelled`);
      } catch (err) {
        showToast(err.message);
      }
    },
    [refreshOrders, showToast],
  );

  const handleReorder = useCallback(
    (order) => {
      const byId = new Map(menu.items.map((item) => [item.id, item]));
      const missing = order.lines.filter((line) => !byId.has(line.itemId)).length;

      setCart((prev) => {
        let next = prev;
        for (const line of order.lines) {
          const item = byId.get(line.itemId);
          if (!item) continue;
          next = addOrMergeCartItem(next, item, normalizeSelection(item, line.selection), line.quantity);
        }
        return next;
      });
      if (missing > 0) {
        showToast(`${missing} item${missing > 1 ? 's' : ''} from that order are no longer on the menu`);
      }
      setBagOpen(true);
    },
    [menu.items, showToast],
  );

  /* ---------- sign in ---------- */
  const handleSignIn = useCallback(
    async (email, password) => {
      const next = await signIn(email, password);
      setAuthOpen(false);
      showToast(`Signed in as ${next.fullName || next.email}`);
    },
    [signIn, showToast],
  );

  const handleSignUp = useCallback(
    async (fullName, email, password) => {
      const next = await signUp(fullName, email, password);
      setAuthOpen(false);
      showToast(`Welcome, ${next.fullName || next.email}`);
    },
    [signUp, showToast],
  );

  const handleSignOut = useCallback(() => {
    signOut();
    setOrdersOpen(false);
    setAdminOpen(false);
    showToast('Signed out');
  }, [signOut, showToast]);

  const openAuth = useCallback(() => setAuthOpen(true), []);
  const openOrders = useCallback(() => setOrdersOpen(true), []);
  const openAdmin = useCallback(() => {
    setBagOpen(false);
    setOrdersOpen(false);
    setAuthOpen(false);
    setAdminOpen(true);
  }, []);

  // Losing the admin role (sign out or an expired token) closes the console.
  useEffect(() => {
    if (user?.role !== 'Admin') setAdminOpen(false);
  }, [user]);

  // Keep the shop behind the console from scrolling.
  useEffect(() => {
    if (!adminOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [adminOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-canvas text-ink">
        <Header
          bagCount={bagCount}
          orderCount={orders.length}
          user={user}
          onOpenBag={() => setBagOpen(true)}
          onOpenOrders={openOrders}
          onOpenAuth={openAuth}
          onOpenAdmin={openAdmin}
          onSignOut={handleSignOut}
        />

        <main>
          <Hero featuredItems={featuredItems} onSelectItem={setActiveItem} />
          {menu.status === 'loading' && <MenuLoading />}
          {menu.status === 'error' && <MenuError message={menu.error} onRetry={loadMenu} />}
          {menu.status === 'ready' && (
            <MenuCatalog
              items={menu.items}
              bagCount={bagCount}
              bagSubtotal={bagSubtotal}
              onOpenBag={() => setBagOpen(true)}
              onCustomize={setActiveItem}
              onQuickAdd={handleQuickAdd}
            />
          )}
          <CraftSection />
        </main>

        <Footer
          orderCount={orders.length}
          user={user}
          onOpenOrders={openOrders}
          onOpenAuth={openAuth}
          onOpenAdmin={openAdmin}
          onSignOut={handleSignOut}
        />

        <AnimatePresence>
          {activeItem && (
            <ItemModal
              key={activeItem.id}
              item={activeItem}
              onClose={() => setActiveItem(null)}
              onAdd={handleAdd}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {bagOpen && (
            <CartDrawer
              key="cart-drawer"
              open={bagOpen}
              cart={cart}
              orderCount={orders.length}
              user={user}
              onClose={() => setBagOpen(false)}
              onUpdateQty={(key, delta) => setCart((prev) => updateCartQuantity(prev, key, delta))}
              onPlaceOrder={handlePlaceOrder}
              onRequestSignIn={openAuth}
              onOpenOrders={openOrders}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {ordersOpen && (
            <OrdersModal
              key="orders-modal"
              open={ordersOpen}
              user={user}
              orders={orders}
              loading={ordersState.loading}
              error={ordersState.error}
              onClose={() => setOrdersOpen(false)}
              onReorder={handleReorder}
              onCancel={handleCancelOrder}
              onRefresh={refreshOrders}
              onSignIn={() => {
                setOrdersOpen(false);
                setAuthOpen(true);
              }}
            />
          )}
        </AnimatePresence>

        <AnimatePresence>
          {authOpen && (
            <AuthModal
              key="auth-modal"
              open={authOpen}
              onClose={() => setAuthOpen(false)}
              onSignIn={handleSignIn}
              onSignUp={handleSignUp}
            />
          )}
        </AnimatePresence>

        {adminOpen && (
          <Suspense
            fallback={
              <div className="fixed inset-0 z-[80] grid place-items-center bg-canvas text-sm text-muted">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-accent" />
                  Loading console…
                </span>
              </div>
            }
          >
            <AdminPanel
              user={user}
              onClose={() => setAdminOpen(false)}
              onSignOut={handleSignOut}
              notify={showToast}
            />
          </Suspense>
        )}

        <AnimatePresence>
          {toast && (
            <motion.div
              key="toast"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="fixed right-5 bottom-5 z-[95] flex items-center gap-3 rounded-full border border-paper-ink/10 bg-paper px-5 py-3 text-sm font-medium text-paper-ink shadow-[0_24px_60px_-20px_rgba(0,0,0,0.8)]"
            >
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#C23B55]" />
              <span>{toast.text}</span>
              {toast.bag && (
                <button
                  type="button"
                  onClick={() => {
                    setToast(null);
                    setBagOpen(true);
                  }}
                  className="font-semibold underline underline-offset-4 hover:text-paper-ink/70 cursor-pointer"
                >
                  View Bag
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}

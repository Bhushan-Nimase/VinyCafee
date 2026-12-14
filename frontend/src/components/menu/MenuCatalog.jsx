'use client';

import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ShoppingBag } from 'lucide-react';
import { filterMenu, formatCurrency } from '../../utils/cart';
import { MenuCategoryTabs, MenuSearchControls } from './MenuFilterBar';
import { MenuGrid } from './MenuGrid';
import { MenuSectionHeader } from './MenuSectionHeader';
import { ProductCardActions } from './ProductCardActions';

export function MenuCatalog({
  items,
  bagCount,
  bagSubtotal,
  onOpenBag,
  onCustomize,
  onQuickAdd,
}) {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [dairyFreeOnly, setDairyFreeOnly] = useState(false);

  // Categories come from the menu itself, in the order the items arrive.
  const categories = useMemo(() => ['All', ...new Set(items.map((item) => item.category))], [items]);

  const categoryCounts = useMemo(() => {
    const counts = { All: filterMenu(items, 'All', query, dairyFreeOnly).length };
    for (const cat of categories) {
      if (cat !== 'All') {
        counts[cat] = filterMenu(items, cat, query, dairyFreeOnly).length;
      }
    }
    return counts;
  }, [items, categories, query, dairyFreeOnly]);

  const filteredItems = useMemo(
    () => filterMenu(items, category, query, dairyFreeOnly),
    [items, category, query, dairyFreeOnly],
  );

  const handleReset = useCallback(() => {
    setCategory('All');
    setQuery('');
    setDairyFreeOnly(false);
  }, []);

  const renderActions = useCallback(
    (item) => (
      <ProductCardActions item={item} onCustomize={onCustomize} onQuickAdd={onQuickAdd} />
    ),
    [onCustomize, onQuickAdd],
  );

  const wrapCard = useCallback(
    (card, item, idx) => (
      <motion.div
        key={item.id}
        layout
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        transition={{
          duration: 0.35,
          delay: Math.min(idx * 0.03, 0.2),
          ease: [0.16, 1, 0.3, 1],
        }}
        className="h-full"
      >
        {card}
      </motion.div>
    ),
    [],
  );

  const hasActiveFilters = category !== 'All' || query.trim() !== '' || dairyFreeOnly;

  return (
    <section
      id="menu"
      className="relative scroll-mt-24 overflow-hidden border-b border-line/70 bg-canvas px-5 py-12 sm:px-8 lg:px-12 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_100%_at_50%_0%,rgba(255, 93, 126,0.1),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-[100rem]">
        <MenuSectionHeader
          title="Daily bar & roastery menu"
          subtitle="Select any item to adjust milk, size, or roast grind, or quick-add our house build."
          controls={
            <MenuSearchControls
              query={query}
              dairyFreeOnly={dairyFreeOnly}
              onQueryChange={setQuery}
              onToggleDairyFree={() => setDairyFreeOnly((v) => !v)}
            />
          }
        />

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <MenuCategoryTabs
            category={category}
            categories={categories}
            counts={categoryCounts}
            onCategoryChange={setCategory}
          />

          <div className="flex items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-accent underline underline-offset-4 transition-colors hover:text-accent-hover cursor-pointer"
              >
                Reset
              </button>
            )}
            <span className="rounded-full border border-line/70 bg-surface/50 px-2.5 py-1 font-mono text-[10px] text-muted tabular-nums">
              {filteredItems.length}/{items.length} items
            </span>
            {bagCount > 0 && (
              <motion.button
                type="button"
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={onOpenBag}
                className="shadow-glow inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1.5 text-[11px] font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2.2} />
                <span className="tabular-nums">
                  {bagCount} · {formatCurrency(bagSubtotal)}
                </span>
              </motion.button>
            )}
          </div>
        </div>

        <div className="mt-6">
          <AnimatePresence mode="popLayout">
            <MenuGrid
              items={filteredItems}
              renderActions={renderActions}
              wrapCard={wrapCard}
              emptyState={
                <motion.div
                  key="empty-menu"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center rounded-2xl border border-line bg-surface/70 px-6 py-16 text-center"
                >
                  <p className="font-display text-2xl text-ink">No pours match that search.</p>
                  <p className="mt-1 max-w-sm text-sm text-muted">
                    Try clearing your search term or switching back to all categories.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-5 rounded-full bg-accent px-5 py-2.5 text-xs font-semibold text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
                  >
                    Reset filters
                  </button>
                </motion.div>
              }
            />
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

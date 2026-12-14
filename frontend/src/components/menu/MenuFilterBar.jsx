'use client';

import { Search, SlidersHorizontal } from 'lucide-react';
import { motion } from 'motion/react';

export function MenuSearchControls({
  query,
  dairyFreeOnly,
  onQueryChange,
  onToggleDairyFree,
}) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <div className="group relative flex-1 sm:flex-initial">
        <label htmlFor="menu-search" className="sr-only">
          Search menu items
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-muted transition-colors group-focus-within:text-accent"
          strokeWidth={1.9}
        />
        <input
          id="menu-search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search the bar…"
          className="h-10 w-full rounded-full border border-line bg-surface/70 pr-4 pl-9 text-xs text-ink placeholder:text-muted/80 focus:border-accent/70 focus:bg-surface focus:outline-none sm:w-52"
        />
      </div>

      <button
        type="button"
        onClick={onToggleDairyFree}
        aria-pressed={dairyFreeOnly}
        className={`inline-flex h-10 items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
          dairyFreeOnly
            ? 'border-accent bg-accent text-canvas-deep font-semibold shadow-glow'
            : 'border-line bg-surface/70 text-ink hover:border-accent/45 hover:bg-elevated'
        }`}
      >
        <SlidersHorizontal className="h-3.5 w-3.5" strokeWidth={1.9} />
        <span>Plant milk</span>
      </button>
    </div>
  );
}

export function MenuCategoryTabs({ category, categories, counts, onCategoryChange }) {
  return (
    <div
      role="tablist"
      aria-label="Menu categories"
      className="scrollbar-none -mx-1 flex snap-x items-center gap-1.5 overflow-x-auto px-1 pb-1"
    >
      {categories.map((cat) => {
        const active = category === cat;
        const count = counts[cat] ?? 0;
        return (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onCategoryChange(cat)}
            className={`relative inline-flex snap-start items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              active ? 'font-semibold text-canvas-deep' : 'bg-surface/60 text-muted hover:bg-elevated hover:text-ink'
            }`}
          >
            {active && (
              <motion.span
                layoutId="active-cat-rail"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-full bg-accent"
              />
            )}
            <span className="relative z-10">{cat}</span>
            <span
              className={`relative z-10 font-mono text-[10px] tabular-nums ${
                active ? 'text-canvas-deep/80' : 'text-muted/75'
              }`}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

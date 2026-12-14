'use client';

import { memo } from 'react';
import { Plus } from 'lucide-react';

export const ProductCardActions = memo(function ProductCardActions({
  item,
  onCustomize,
  onQuickAdd,
}) {
  return (
    <div className="flex items-center gap-1.5 px-3 pb-2">
      <button
        type="button"
        onClick={() => onCustomize(item)}
        aria-label={`Customize ${item.name}`}
        className="flex-1 rounded-full border border-line bg-canvas/50 px-2.5 py-2 text-[11px] font-medium text-ink transition-colors duration-200 hover:border-accent/45 hover:bg-elevated whitespace-nowrap cursor-pointer"
      >
        Customize
      </button>
      <button
        type="button"
        onClick={() => onQuickAdd(item)}
        aria-label={`Quick add ${item.name} to bag`}
        className="inline-flex shrink-0 items-center justify-center gap-1 rounded-full bg-accent px-3 py-2 text-[11px] font-semibold text-canvas-deep transition-colors duration-200 hover:bg-accent-hover whitespace-nowrap cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" strokeWidth={2.4} />
        <span>Add</span>
      </button>
    </div>
  );
});

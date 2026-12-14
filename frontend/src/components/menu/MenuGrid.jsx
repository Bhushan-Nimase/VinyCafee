import { ProductCard } from './ProductCard';

export function MenuGrid({ items, renderActions, wrapCard, emptyState }) {
  if (items.length === 0) {
    return (
      emptyState ?? (
        <div className="rounded-2xl border border-line bg-surface px-6 py-16 text-center">
          <p className="font-display text-xl text-ink">No menu items available.</p>
        </div>
      )
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 min-[540px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {items.map((item, idx) => {
        const card = (
          <ProductCard
            key={item.id}
            item={item}
            index={idx}
            priority={idx < 4}
            actions={renderActions?.(item)}
          />
        );
        return wrapCard ? wrapCard(card, item, idx) : card;
      })}
    </div>
  );
}

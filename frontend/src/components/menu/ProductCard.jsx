import { ArrowUpRight } from 'lucide-react';
import { formatCurrency } from '../../utils/cart';
import { SpotlightCard } from '../motion';
import { ProductMedia } from './ProductMedia';

export function ProductCard({ item, priority = false, actions, index = 0 }) {
  return (
    <SpotlightCard
      className="flex h-full flex-col justify-between rounded-2xl border border-line/80 bg-surface/60 transition-all duration-300 hover:-translate-y-1 hover:border-accent/45 hover:bg-surface"
      glow="rgba(255, 93, 126, 0.15)"
    >
      <div>
        <div className="relative p-1.5 pb-0">
          <ProductMedia
            item={item}
            priority={priority}
            aspectRatio="16/10"
            className="rounded-[0.9rem] border border-line/60"
          />
          <span className="absolute top-3 right-3 z-10 rounded-full border border-ink/10 bg-canvas-deep/65 px-2 py-0.5 font-mono text-[9px] tracking-widest text-ink/70 backdrop-blur-md">
            {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <div className="space-y-1.5 p-3.5 pb-3">
          <p className="truncate font-mono text-[9px] tracking-[0.2em] text-muted uppercase">
            {item.originNote ? `${item.category} · ${item.originNote}` : item.category}
          </p>

          <div className="flex items-baseline justify-between gap-2">
            <h3 className="font-display text-[1.15rem] leading-tight font-semibold text-ink">{item.name}</h3>
            <span className="font-mono text-xs font-semibold tabular-nums text-accent shrink-0">
              {formatCurrency(item.price)}
            </span>
          </div>

          <p className="line-clamp-2 text-xs leading-relaxed text-muted">{item.description}</p>
        </div>
      </div>

      <div>
        {actions}
        <div className="flex items-center justify-between px-3.5 pb-3 font-mono text-[9px] tracking-[0.16em] text-muted/70 uppercase">
          <span>{item.tag ?? 'Available daily'}</span>
          <ArrowUpRight className="h-3 w-3 text-accent/70" strokeWidth={2} />
        </div>
      </div>
    </SpotlightCard>
  );
}

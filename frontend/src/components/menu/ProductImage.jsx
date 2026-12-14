'use client';

import { memo, useState } from 'react';
import { Coffee } from 'lucide-react';

export const ProductImage = memo(function ProductImage({
  src,
  alt,
  priority = false,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-elevated p-4 text-muted">
        <Coffee className="h-6 w-6 text-accent" strokeWidth={1.5} />
        <span className="text-xs font-medium text-ink">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
    />
  );
});

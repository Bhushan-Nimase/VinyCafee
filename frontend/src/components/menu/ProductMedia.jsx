import { ProductImage } from './ProductImage';

function StudioArtwork({ kind }) {
  if (kind === 'coldbrew') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="240" fill="#15211D" />
        <ellipse cx="160" cy="204" rx="52" ry="9" fill="#0A120F" />
        <rect x="136" y="42" width="48" height="16" rx="2" fill="#FF5D7E" />
        <path d="M142 58h36l6 26v108a12 12 0 0 1-12 12h-24a12 12 0 0 1-12-12V84l6-26Z" fill="#4A2B18" />
        <rect x="136" y="102" width="48" height="62" rx="2" fill="#F6EFE2" />
        <line x1="145" y1="118" x2="175" y2="118" stroke="#0E1714" strokeWidth="2.5" />
        <line x1="145" y1="128" x2="169" y2="128" stroke="#5C6B85" strokeWidth="1.5" />
        <circle cx="160" cy="146" r="7" fill="none" stroke="#FF5D7E" strokeWidth="1.75" />
      </svg>
    );
  }
  if (kind === 'hojicha') {
    return (
      <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
        <rect width="320" height="240" fill="#15211D" />
        <ellipse cx="160" cy="186" rx="68" ry="11" fill="#0A120F" />
        <path d="M96 112c0 42 26 70 64 70s64-28 64-70H96Z" fill="#2D332D" />
        <ellipse cx="160" cy="112" rx="64" ry="15" fill="#B68352" stroke="#F6EFE2" strokeOpacity="0.25" strokeWidth="1.5" />
        <ellipse cx="160" cy="112" rx="44" ry="9" fill="#FF5D7E" fillOpacity="0.7" />
        <path d="M214 70l28-14" stroke="#FF5D7E" strokeWidth="3" strokeLinecap="round" />
      </svg>
    );
  }
  const isEthiopia = kind === 'beans-ethiopia';
  return (
    <svg viewBox="0 0 320 240" className="h-full w-full" aria-hidden="true">
      <rect width="320" height="240" fill="#15211D" />
      <ellipse cx="160" cy="202" rx="62" ry="9" fill="#0A120F" />
      <rect x="110" y="54" width="100" height="142" rx="6" fill={isEthiopia ? '#173B30' : '#2C221E'} />
      <rect x="108" y="46" width="104" height="14" rx="3" fill="#FF5D7E" />
      <rect x="122" y="84" width="76" height="86" rx="2" fill="#F6EFE2" />
      <circle cx="160" cy="114" r="14" fill="none" stroke={isEthiopia ? '#173B30' : '#8C4B12'} strokeWidth="2" />
      <path d="M160 100c5 8 5 20 0 28" fill="none" stroke={isEthiopia ? '#173B30' : '#8C4B12'} strokeWidth="1.5" />
      <line x1="134" y1="142" x2="186" y2="142" stroke="#0E1714" strokeWidth="2" />
      <line x1="142" y1="152" x2="178" y2="152" stroke="#5C6B85" strokeWidth="1.5" />
    </svg>
  );
}

export function ProductMedia({
  item,
  priority = false,
  showTag = true,
  aspectRatio = '4/3',
  className = '',
}) {
  const aspectClass =
    aspectRatio === '16/9'
      ? 'aspect-[16/9]'
      : aspectRatio === '16/10'
        ? 'aspect-[16/10]'
        : 'aspect-[4/3]';
  return (
    <div className={`relative ${aspectClass} w-full overflow-hidden bg-elevated ${className}`}>
      {item.svgKind ? (
        <StudioArtwork kind={item.svgKind} />
      ) : (
        <ProductImage src={item.image} alt={item.name} priority={priority} />
      )}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas-deep/35 via-transparent to-transparent"
      />
      {showTag && item.tag && (
        <span className="absolute top-3 left-3 rounded-full border border-ink/10 bg-canvas-deep/65 px-2.5 py-0.5 text-[10px] font-medium tracking-wide text-ink backdrop-blur-md">
          {item.tag}
        </span>
      )}
    </div>
  );
}

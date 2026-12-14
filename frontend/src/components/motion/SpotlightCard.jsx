import { useRef } from 'react';

/**
 * Pointer-following spotlight card. The highlight is painted with a CSS
 * radial gradient driven by two custom properties, so React never re-renders
 * on pointer move.
 */
export function SpotlightCard({
  children,
  className = '',
  glow = 'rgba(255, 93, 126, 0.16)',
  radius = 420,
  ...rest
}) {
  const ref = useRef(null);

  const onPointerMove = (event) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  };

  return (
    <div
      ref={ref}
      onPointerMove={onPointerMove}
      className={`group/spot relative isolate overflow-hidden ${className}`}
      style={{ '--spot-radius': `${radius}px` }}
      {...rest}
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background: `radial-gradient(var(--spot-radius) circle at var(--spot-x, 50%) var(--spot-y, 50%), ${glow}, transparent 68%)`,
        }}
      />
    </div>
  );
}

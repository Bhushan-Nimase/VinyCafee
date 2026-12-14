/** Layered navy + pink atmosphere, reused by the hero, craft section and console. */
export function AmbientBackdrop({ className = '', withGrid = true }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {withGrid && <div className="absolute inset-0 bg-grid opacity-60" />}
      <div className="animate-pulse-soft absolute -top-40 -left-32 h-[34rem] w-[34rem] rounded-full bg-accent/20 blur-[140px]" />
      <div className="absolute top-1/4 -right-40 h-[30rem] w-[30rem] rounded-full bg-[#C9F26D]/15 blur-[150px]" />
      <div className="animate-pulse-soft absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-accent/12 blur-[120px] [animation-delay:1.4s]" />
    </div>
  );
}

/** Slow-rotating circular type badge, a small piece of motion jewellery. */
export function OrbitBadge({ text = 'VELVET VINYL · ROASTED WEEKLY · ', className = '', children }) {
  const pathId = `orbit-${String(text).replace(/[^a-z0-9]/gi, '').slice(0, 16)}`;

  return (
    <div className={`relative ${className}`}>
      <svg viewBox="0 0 120 120" className="animate-spin-slow h-full w-full" aria-hidden="true">
        <defs>
          <path id={pathId} d="M60,60 m-45,0 a45,45 0 1,1 90,0 a45,45 0 1,1 -90,0" />
        </defs>
        <text className="fill-ink/70 font-mono text-[8px] uppercase tracking-[0.32em]">
          <textPath href={`#${pathId}`}>{text}</textPath>
        </text>
        <circle cx="60" cy="60" r="29" fill="none" stroke="currentColor" strokeOpacity="0.18" />
      </svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}

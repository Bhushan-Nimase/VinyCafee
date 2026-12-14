/**
 * Infinite ticker. Children are rendered twice; the track translates -50% so
 * the loop is seamless. Hover pauses via the `marquee-pause` utility.
 */
export function Marquee({ children, speed = 42, reverse = false, fade = true, className = '' }) {
  return (
    <div className={`marquee-pause relative overflow-hidden ${fade ? 'mask-fade-x' : ''} ${className}`}>
      <div
        className={`marquee-track flex w-max items-center ${reverse ? 'animate-marquee-reverse' : 'animate-marquee'}`}
        style={{ animationDuration: `${speed}s` }}
      >
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden="true">
          {children}
        </div>
      </div>
    </div>
  );
}

export function TickerDivider() {
  return <span aria-hidden="true" className="mx-6 inline-block h-1 w-1 rounded-full bg-rind/70 sm:mx-8" />;
}

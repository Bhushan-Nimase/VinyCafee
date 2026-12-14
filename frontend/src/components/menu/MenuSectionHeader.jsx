import { AnimatedText } from '../motion';

export function MenuSectionHeader({ title, subtitle, controls }) {
  return (
    <div className="flex flex-col gap-6 border-b border-line/80 pb-6 md:flex-row md:items-end md:justify-between">
      <div className="max-w-xl space-y-2">
        <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
          <span className="h-1 w-6 rounded-full bg-accent" />
          The bar, today
        </p>
        <AnimatedText
          as="h2"
          text={title}
          highlight="roastery"
          className="font-display text-[clamp(2rem,3.6vw,3rem)] leading-[1.02] font-medium tracking-tight text-ink"
        />
        <p className="max-w-md text-sm leading-relaxed text-muted">{subtitle}</p>
      </div>
      {controls}
    </div>
  );
}

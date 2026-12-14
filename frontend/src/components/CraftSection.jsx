import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Clock3, MapPin, Truck } from 'lucide-react';
import { STORE } from '../data/store';
import { FREE_DELIVERY_THRESHOLD, formatCurrency } from '../utils/cart';
import { AnimatedText, Marquee, TickerDivider } from './motion';

const BREW_SPECS = [
  {
    id: 'espresso',
    index: '01',
    label: '9-Bar Espresso',
    ratio: '19g in · 38g out · 29s',
    detail:
      'Pulled on our dual-boiler bar at 93.2°C with softened mineral water for syrupy cacao sweetness and a clean finish.',
    stats: [
      ['Dose', '19 g'],
      ['Yield', '38 g'],
      ['Time', '29 s'],
    ],
  },
  {
    id: 'v60',
    index: '02',
    label: 'V60 Filter',
    ratio: '16g coffee · 256g water · 2m 45s',
    detail:
      'Three-pour pulse extraction highlighting white peach, bergamot zest, and floral jasmine clarity in our washed lots.',
    stats: [
      ['Coffee', '16 g'],
      ['Water', '256 g'],
      ['Time', '2:45'],
    ],
  },
  {
    id: 'matcha',
    index: '03',
    label: 'Uji Matcha',
    ratio: '2.4g tencha · 65ml at 78°C',
    detail:
      'First-harvest shade-grown leaves stone-milled in Kyoto and bamboo-whisked per order to preserve vibrant umami.',
    stats: [
      ['Tencha', '2.4 g'],
      ['Water', '65 ml'],
      ['Temp', '78 °C'],
    ],
  },
];

const CRAFT_WORDS = [
  'Traceable micro-lots',
  'Twelve-kilo batches',
  'Direct trade',
  'Bar calibration',
  'Stone-milled matcha',
  'Baked at dawn',
];

export function CraftSection() {
  const [activeSpec, setActiveSpec] = useState(BREW_SPECS[0].id);
  const current = BREW_SPECS.find((spec) => spec.id === activeSpec) ?? BREW_SPECS[0];

  return (
    <section id="craft" className="grain relative scroll-mt-24 overflow-hidden bg-paper text-paper-ink">
      <div aria-hidden="true" className="bg-grid-paper absolute inset-0 opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 -right-32 h-[30rem] w-[30rem] rounded-full bg-accent/20 blur-[130px]"
      />

      <div className="relative mx-auto max-w-[100rem] px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
            <p className="flex items-center gap-2 font-mono text-[10px] tracking-[0.24em] text-paper-ink/60 uppercase">
              <span className="h-1 w-6 rounded-full bg-paper-ink/50" />
              Sourcing &amp; calibration
            </p>

            <AnimatedText
              as="h2"
              text={'Traceable lots,\nroasted in\nsmall batches.'}
              highlight="small"
              highlightClassName="italic text-[#C23B55]"
              className="mt-4 font-display text-[clamp(2.4rem,4.4vw,3.9rem)] leading-[0.96] font-medium tracking-[-0.015em] text-paper-ink"
            />

            <p className="mt-5 max-w-md text-sm leading-relaxed text-paper-ink/75">
              We source from family estates in Chikmagalur and Coorg, plus washing stations in
              Gedeb and Huila, and whisk first-harvest tencha from Uji. Select a station to inspect
              today&apos;s bar calibration.
            </p>

            <div className="mt-8 flex items-end gap-4 border-t border-paper-ink/15 pt-6">
              <span className="font-display text-5xl leading-none font-semibold text-paper-ink">14</span>
              <div className="pb-1">
                <p className="font-mono text-[9px] tracking-[0.2em] text-paper-ink/55 uppercase">Current roast lot</p>
                <p className="text-sm font-medium text-paper-ink">Ethiopia Worka Sakaro · Gedeb</p>
              </div>
            </div>

            <a
              href="#menu"
              className="group mt-7 inline-flex items-center gap-2.5 rounded-full bg-paper-ink py-3 pr-4 pl-5 text-sm font-semibold text-paper transition-colors duration-200 hover:bg-[#1F2F29]"
            >
              Browse the beans
              <span className="grid h-6 w-6 place-items-center rounded-full bg-paper/15 transition-transform duration-300 group-hover:translate-x-0.5">
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            </a>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-paper-ink/10 bg-paper-ink p-5 text-ink shadow-[0_40px_90px_-50px_rgba(20,33,61,0.9)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="font-mono text-[9px] tracking-[0.24em] text-accent uppercase">Bar calibration</p>
                <span className="inline-flex items-center gap-2 rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[9px] tracking-[0.16em] text-ink/70 uppercase">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rind" />
                  Live station
                </span>
              </div>

              <div className="mt-5 grid grid-cols-3 gap-2">
                {BREW_SPECS.map((spec) => {
                  const selected = spec.id === activeSpec;
                  return (
                    <button
                      key={spec.id}
                      type="button"
                      onClick={() => setActiveSpec(spec.id)}
                      className={`relative rounded-xl px-3 py-2.5 text-left transition-colors whitespace-nowrap cursor-pointer ${
                        selected ? 'text-canvas-deep' : 'border border-ink/12 text-ink/70 hover:border-ink/30 hover:text-ink'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="craft-tab-indicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-accent"
                        />
                      )}
                      <span className="relative z-10 block font-mono text-[9px] tracking-[0.15em] opacity-70">
                        {spec.index}
                      </span>
                      <span className="relative z-10 mt-0.5 block truncate text-xs font-semibold">
                        {spec.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22 }}
                  className="mt-6"
                >
                  <p className="font-mono text-[10px] tracking-[0.18em] text-accent uppercase">Recipe</p>
                  <p className="mt-1.5 font-display text-2xl leading-tight font-medium text-ink sm:text-3xl">
                    {current.ratio}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-ink/75">{current.detail}</p>

                  <div className="mt-5 grid grid-cols-3 gap-2 border-t border-ink/12 pt-4">
                    {current.stats.map(([label, value]) => (
                      <div key={label}>
                        <p className="font-mono text-[9px] tracking-[0.18em] text-ink/45 uppercase">{label}</p>
                        <p className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">{value}</p>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div id="visit" className="grid scroll-mt-24 gap-3 sm:grid-cols-2">
              <article className="rounded-2xl border border-paper-ink/12 bg-paper/70 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-paper-ink/60">
                  <MapPin className="h-4 w-4" strokeWidth={1.7} />
                  <p className="font-mono text-[9px] tracking-[0.2em] uppercase">Counter pickup</p>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold text-paper-ink">Flagship café · Thane</h3>
                <p className="mt-1 text-sm font-medium text-paper-ink">{STORE.addressLine1}</p>
                <p className="text-sm font-medium text-paper-ink">{STORE.addressLine2}</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-paper-ink/70">
                  <Clock3 className="h-3.5 w-3.5" strokeWidth={1.7} />
                  {STORE.hours}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-paper-ink/60">
                  Express pickup shelf by the vinyl wall. Zero wait during the morning rush.
                </p>
              </article>

              <article className="rounded-2xl border border-paper-ink/12 bg-paper/70 p-5 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-paper-ink/60">
                  <Truck className="h-4 w-4" strokeWidth={1.7} />
                  <p className="font-mono text-[9px] tracking-[0.2em] uppercase">Insulated dispatch</p>
                </div>
                <h3 className="mt-3 font-display text-2xl font-semibold text-paper-ink">Bike courier</h3>
                <p className="mt-1 text-sm font-medium text-paper-ink">
                  Complimentary over {formatCurrency(FREE_DELIVERY_THRESHOLD)}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-paper-ink/70">
                  <Clock3 className="h-3.5 w-3.5" strokeWidth={1.7} />
                  {STORE.dispatch}
                </p>
                <p className="mt-3 text-xs leading-relaxed text-paper-ink/60">
                  Insulated carriers keep hot pours and iced matcha sealed and crisp across Thane.
                </p>
              </article>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-paper-ink/15 pt-5">
          <Marquee speed={38} fade={false}>
            {CRAFT_WORDS.map((word) => (
              <span
                key={word}
                className="flex items-center font-display text-xl font-medium whitespace-nowrap text-paper-ink/45"
              >
                {word}
                <TickerDivider />
              </span>
            ))}
          </Marquee>
        </div>
      </div>
    </section>
  );
}

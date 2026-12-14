import { useState } from 'react';
import { ArrowRight, ArrowUpRight, Coffee, Croissant, Leaf, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE } from '../data/menu';
import { STORE } from '../data/store';
import { formatCurrency } from '../utils/cart';
import { AmbientBackdrop, AnimatedText, Magnetic, OrbitBadge, SpotlightCard } from './motion';

const HIGHLIGHTS = [
  { label: 'Roast schedule', value: 'Small lots every Tuesday' },
  { label: 'Bar pickup', value: 'Prepared in 8–12 mins' },
  { label: 'Matcha source', value: 'First-harvest Uji tencha' },
  { label: 'Morning bake', value: 'Cardamom & butter 6:30 AM' },
];

const FALLBACK_POURS = [
  { name: 'Forest Cortado', note: 'House blend · 4oz', price: 240, icon: Coffee },
  { name: 'Uji Matcha Oat', note: 'Kyoto first harvest', price: 320, icon: Leaf },
  { name: 'Cardamom Knot', note: 'Baked at dawn', price: 180, icon: Croissant },
  { name: 'Worka Sakaro', note: 'Gedeb · light roast', price: 1450, icon: Sparkles },
];

const EASE = [0.16, 1, 0.3, 1];

export function Hero({ featuredItems, onSelectItem }) {
  const [imgError, setImgError] = useState(false);
  const lead = featuredItems[0] ?? null;
  const heroSrc = lead?.image || HERO_IMAGE;

  const openFirst = () => {
    if (lead) onSelectItem(lead);
    else document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="top" className="grain relative overflow-hidden border-b border-line bg-canvas">
      <AmbientBackdrop />

      <div className="relative mx-auto max-w-[100rem] px-5 pt-10 pb-12 sm:px-8 lg:px-12 lg:pt-16 lg:pb-16">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="flex flex-wrap items-center gap-3"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent/8 px-3 py-1.5 font-mono text-[10px] tracking-[0.24em] text-accent uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rind shadow-[0_0_10px_2px_rgba(201,242,109,0.5)]" />
                Thane roastery · est. 2019
              </span>
              <span className="font-mono text-[10px] tracking-[0.22em] text-muted uppercase">
                Batch 14 / 26
              </span>
            </motion.div>

            <AnimatedText
              as="h1"
              text={'A slow ritual,\npoured with intent.'}
              highlight="ritual"
              className="mt-6 font-display text-[clamp(2.9rem,6vw,5.4rem)] leading-[0.94] font-medium tracking-[-0.02em] text-ink"
            />

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
              className="mt-6 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base"
            >
              Single-origin coffee roasted in twelve-kilo batches here in Thane, ceremonial
              matcha whisked to order, and laminated pastry baked at dawn. Customize any pour and
              skip the line.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45, ease: EASE }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Magnetic strength={0.2}>
                <a
                  href="#menu"
                  className="shadow-glow group inline-flex items-center gap-2.5 rounded-full bg-accent py-3.5 pr-4 pl-6 text-sm font-semibold text-canvas-deep transition-colors duration-200 hover:bg-accent-hover"
                >
                  <span>Explore the menu</span>
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-canvas-deep/15 transition-transform duration-300 group-hover:translate-x-0.5">
                    <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                </a>
              </Magnetic>

              <Magnetic strength={0.14}>
                <button
                  type="button"
                  onClick={openFirst}
                  className="inline-flex items-center gap-2 rounded-full border border-ink/20 bg-surface/60 px-5 py-3.5 text-sm font-medium text-ink backdrop-blur-sm transition-colors duration-200 hover:border-accent/60 hover:bg-surface cursor-pointer"
                >
                  {lead ? `Customize ${lead.name.split(' ').slice(-1)[0]}` : 'See the tasting bar'}
                  <ArrowUpRight className="h-4 w-4 text-accent" strokeWidth={2} />
                </button>
              </Magnetic>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.6 }}
              className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-line/80 pt-5"
            >
              {[
                ['12 kg', 'Roast batch size'],
                ['93.2°C', 'Bar temperature'],
                ['6:30 AM', 'Pastry bake'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="font-mono text-[9px] tracking-[0.2em] text-muted uppercase">{label}</dt>
                  <dd className="mt-1 font-display text-2xl font-semibold text-ink">{value}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE }}
            className="relative mx-auto w-full max-w-sm lg:col-span-5 lg:mx-0 lg:max-w-[34rem] lg:justify-self-end"
          >
            <OrbitBadge
              text="VELVET VINYL · ROASTED IN THANE · POURED DAILY · "
              className="absolute -top-7 -right-4 z-20 h-24 w-24 text-ink sm:-top-9 sm:-right-7 sm:h-28 sm:w-28"
            >
              <span className="font-display text-lg font-semibold text-accent">14</span>
            </OrbitBadge>

            <SpotlightCard
              className="rounded-[1.75rem] border border-ink/10 bg-surface shadow-[0_40px_90px_-40px_rgba(0,0,0,0.9)]"
              glow="rgba(255, 93, 126, 0.2)"
              radius={520}
            >
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.75rem]">
                {!imgError ? (
                  <motion.img
                    initial={{ scale: 1.08 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 1.4, ease: EASE }}
                    src={heroSrc}
                    alt={`${STORE.name} espresso bar in Thane with ceramic cup and pour-over carafe`}
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-elevated">
                    <Coffee className="h-12 w-12 text-accent" strokeWidth={1.4} />
                  </div>
                )}

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-canvas-deep via-canvas-deep/25 to-transparent" />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/10 via-transparent to-transparent" />

                <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-full border border-ink/15 bg-canvas-deep/55 px-3 py-1.5 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 rounded-full bg-rind" />
                  <span className="font-mono text-[9px] tracking-[0.22em] text-ink/85 uppercase">
                    Today at the bar
                  </span>
                </div>

                <div className="absolute right-4 bottom-4 left-4 flex items-end justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-mono text-[10px] tracking-[0.22em] text-accent uppercase">
                      {lead?.category ?? 'House signature'}
                    </p>
                    <p className="mt-1 truncate font-display text-2xl leading-tight font-semibold text-ink">
                      {lead?.name ?? 'Forest Cortado'}
                    </p>
                    <p className="mt-1 font-mono text-[11px] text-ink/65">
                      {lead?.originNote ?? 'House blend · 4oz / 8oz'}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-lg font-semibold tabular-nums text-ink">
                      {formatCurrency(lead?.price ?? 240)}
                    </p>
                    <button
                      type="button"
                      onClick={openFirst}
                      aria-label="Customize today's featured pour"
                      className="mt-2 grid h-10 w-10 place-items-center rounded-full bg-accent text-canvas-deep transition-colors hover:bg-accent-hover cursor-pointer"
                    >
                      <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
                    </button>
                  </div>
                </div>
              </div>
            </SpotlightCard>

            <motion.div
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.75, ease: EASE }}
              className="absolute -bottom-6 -left-3 hidden items-center gap-3 rounded-2xl border border-paper-ink/10 bg-paper px-4 py-3 text-paper-ink shadow-2xl sm:flex"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-paper-ink text-paper">
                <Coffee className="h-4 w-4" strokeWidth={2} />
              </span>
              <div>
                <p className="font-mono text-[9px] tracking-[0.18em] uppercase opacity-60">Next roast</p>
                <p className="text-sm font-semibold">Tuesday · 7 AM</p>
              </div>
            </motion.div>
          </motion.div>
        </div>

        <div className="mt-14">
          <div className="flex flex-col gap-1 border-b border-line/80 pb-3 sm:flex-row sm:items-end sm:justify-between">
            <p className="font-mono text-[10px] tracking-[0.24em] text-accent uppercase">Featured tasting bar</p>
            <p className="text-xs text-muted">Select any pour to adjust milk, size, or roast grind</p>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            {(featuredItems.length > 0 ? featuredItems.slice(0, 4) : FALLBACK_POURS).map((item, idx) => {
              const Icon = item.icon ?? Coffee;
              const selectable = featuredItems.length > 0;
              return (
                <motion.button
                  key={item.id ?? item.name}
                  type="button"
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.1 + idx * 0.06, ease: EASE }}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => (selectable ? onSelectItem(item) : document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' }))}
                  className="group flex items-center gap-3 rounded-2xl border border-line/80 bg-surface/60 p-3 text-left backdrop-blur-sm transition-colors duration-200 hover:border-accent/55 hover:bg-elevated/80 cursor-pointer"
                >
                  <span className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl border border-line/70 bg-canvas">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt=""
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                      />
                    ) : (
                      <Icon className="h-5 w-5 text-accent" strokeWidth={1.6} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[0.18em] text-muted uppercase">
                      <span>0{idx + 1}</span>
                      <span className="h-0.5 w-0.5 rounded-full bg-muted" />
                      <span className="truncate">{item.note ?? item.category ?? 'House'}</span>
                    </span>
                    <span className="mt-1 flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-medium text-ink">{item.name}</span>
                      <span className="shrink-0 font-mono text-[11px] font-semibold tabular-nums text-accent">
                        {formatCurrency(item.price)}
                      </span>
                    </span>
                  </span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative border-t border-line/70 bg-canvas-deep/50">
        <div className="mx-auto grid max-w-[100rem] grid-cols-2 gap-x-6 gap-y-4 px-5 py-5 sm:px-8 lg:grid-cols-4 lg:px-12">
          {HIGHLIGHTS.map((item) => (
            <div key={item.label} className="group space-y-1">
              <p className="font-mono text-[9px] tracking-[0.22em] text-muted uppercase">{item.label}</p>
              <p className="text-[13px] font-medium text-ink transition-colors group-hover:text-accent">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
